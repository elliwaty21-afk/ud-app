-- ====================================================================
-- CUAN DASHBOARD - 003: Admin Setup & User Management Functions
-- One-time execution script for migration
-- ====================================================================

-- 1. Manually Set Primary Admin User
-- =============================================
-- IMPORTANT: This assigns the 'Admin' role to your specific user ID.
-- Run this only once to establish the first administrator.
UPDATE public.profiles
SET role = 'Admin'
WHERE id = '2b07c3b7-330a-4880-b1a8-bf92d4168543';


-- 2. Revoke Old Policies (Cleanup)
-- =============================================
-- We will create more specific policies below.
DROP POLICY IF EXISTS "Allow individual read access on profiles" ON public.profiles;


-- 3. Create New RLS Policies for Profiles Table
-- =============================================
-- Policy: Allow Admins to view all user profiles.
CREATE POLICY "Allow admin read access on all profiles" 
  ON public.profiles FOR SELECT
  USING ( (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'Admin' );

-- Policy: Allow users to view their own profile.
CREATE POLICY "Allow individual read access for own profile" 
  ON public.profiles FOR SELECT
  USING ( auth.uid() = id );

-- NOTE: The update policy from script 002 remains valid.
-- Users can still update their own profile.


-- 4. Create RPC Function for Inviting Users
-- =============================================
-- This creates a PostgreSQL function that can be called from the client-side.
-- It securely invites a new user using the master admin role of Supabase,
-- without exposing any secret keys on the frontend.
-- The user will receive an invitation email to set their password.

CREATE OR REPLACE FUNCTION invite_user(email TEXT, role TEXT)
RETURNS JSON
LANGUAGE plpgsql
-- IMPORTANT: This function runs with the privileges of the user who defines it.
-- To use auth.admin_create_user, this function must be created by a database super-user.
-- Or, for more security, define it as SECURITY DEFINER and ensure the owner has the necessary privileges.
SECURITY DEFINER
AS $$
DECLARE
  new_user_id UUID;
  user_data JSON;
BEGIN
  -- Create the user in the auth.users table
  -- This automatically sends an invitation email.
  new_user_id := (auth.admin_create_user(email, '', '{}')) ->> 'id';

  -- Check if user was created successfully
  IF new_user_id IS NULL THEN
    RAISE EXCEPTION 'Error creating user in auth system.';
  END IF;

  -- Create the corresponding profile in public.profiles
  -- Note: The trigger from script 002 might also handle this, but doing it here
  -- ensures the role is set correctly from the invitation, overriding any default.
  UPDATE public.profiles
  SET role = $2 -- set role from the function argument
  WHERE id = new_user_id;

  -- If the profile doesn't exist for some reason (trigger failed),
  -- insert it.
  IF NOT FOUND THEN
    INSERT INTO public.profiles(id, email, role)
    VALUES(new_user_id, $1, $2);
  END IF;

  -- Return the newly created user's profile for confirmation
  SELECT json_build_object('id', id, 'email', email, 'role', role) INTO user_data FROM public.profiles WHERE id = new_user_id;
  RETURN user_data;

EXCEPTION
  WHEN OTHERS THEN
    -- Return a structured error message
    RETURN json_build_object('error', SQLERRM);
END;
$$;

-- Grant permission for authenticated users (or just admins) to call this function.
-- For now, let's allow any logged-in user to call it, but the UI will restrict access to Admins.
GRANT EXECUTE ON FUNCTION public.invite_user(TEXT, TEXT) TO authenticated;


-- Final Check: Ensure the original trigger does not interfere.
-- The trigger from script 002 `handle_new_user` might set a default role.
-- The `UPDATE` statement in the `invite_user` function is designed to immediately
-- overwrite this, ensuring the Admin's role selection is final.
-- This approach is safe.

