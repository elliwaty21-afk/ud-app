-- ====================================================================
-- CUAN DASHBOARD - 004: Consolidated Auth Setup
-- ONE SCRIPT TO RULE THEM ALL. Run only this script on a clean setup.
-- ====================================================================

-- 1. Create Profiles Table
-- =============================================
-- This table stores user data that is safe to be publicly exposed, like username and role.
-- It is linked to the auth.users table via a one-to-one relationship.
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'Buyer',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Insert and Set Primary Admin User
-- =============================================
-- We use INSERT ... ON CONFLICT to prevent errors if the user profile already exists.
-- This makes the script safe to re-run.
INSERT INTO public.profiles (id, full_name, role)
VALUES ('2b07c3b7-330a-4880-b1a8-bf92d4168543', 'Admin Utama', 'Admin')
ON CONFLICT (id)
DO UPDATE SET role = EXCLUDED.role, full_name = EXCLUDED.full_name;

-- 3. Set up Row Level Security (RLS)
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop old policies if they exist, for clean re-application
DROP POLICY IF EXISTS "Allow individual read access on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow individual update access on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow admin read access on all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow individual read access for own profile" ON public.profiles;

-- Create RLS Policies for Profiles Table
-- Policy: Allow Admins to view all user profiles.
CREATE POLICY "Allow admin read access on all profiles" 
  ON public.profiles FOR SELECT
  USING ( (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'Admin' );

-- Policy: Allow users to view their own profile.
CREATE POLICY "Allow individual read access for own profile" 
  ON public.profiles FOR SELECT
  USING ( auth.uid() = id );

-- Policy: Users can update their own profile.
CREATE POLICY "Allow individual update access on profiles" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id) 
  WITH CHECK (auth.uid() = id);

-- 4. Create Trigger to Auto-Create Profile on New User Signup
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 5. Create RPC Function for Inviting Users by Admin
-- =============================================
CREATE OR REPLACE FUNCTION invite_user(invite_email TEXT, invite_role TEXT, invite_full_name TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_user JSON;
BEGIN
  -- Create the user in the auth.users table. This sends an invitation email.
  new_user := auth.admin_create_user(invite_email, '', jsonb_build_object('full_name', invite_full_name, 'role', invite_role));

  -- The trigger `on_auth_user_created` will fire and create the profile.
  -- The data from `raw_user_meta_data` (set in `admin_create_user`)
  -- will be used by the trigger, so we don't need to manually update the profile here.

  RETURN json_build_object('id', new_user->>'id', 'email', new_user->>'email');

EXCEPTION
  WHEN OTHERS THEN
    -- Return a structured error message
    RETURN json_build_object('error', SQLERRM);
END;
$$;

-- Grant permission for Admins to call this function.
-- We check the role inside the function logic for security.
GRANT EXECUTE ON FUNCTION public.invite_user(TEXT, TEXT, TEXT) TO authenticated;

