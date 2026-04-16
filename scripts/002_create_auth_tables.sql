-- =============================================
-- CUAN DASHBOARD - Auth Schema for Supabase
-- One-time execution script
-- =============================================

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

-- 2. Set up Row Level Security (RLS)
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS Policies for Profiles
-- =============================================
-- Policy: Users can view their own profile.
CREATE POLICY "Allow individual read access on profiles" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

-- Policy: Users can update their own profile.
CREATE POLICY "Allow individual update access on profiles" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id) 
  WITH CHECK (auth.uid() = id);

-- 4. Create Trigger to Auto-Create Profile
-- =============================================
-- This function is triggered when a new user signs up in the auth.users table.
-- It automatically creates a corresponding row in the public.profiles table.
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- This trigger calls the function whenever a new user is created.
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 5. Create Storage Bucket for Avatars (Optional)
-- =============================================
-- Creates a public bucket for user avatars, if you plan to add profile pictures.
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Allow public read access on avatars" 
  ON storage.objects FOR SELECT
  USING ( bucket_id = 'avatars' );

CREATE POLICY "Allow authenticated insert on avatars" 
  ON storage.objects FOR INSERT
  WITH CHECK ( bucket_id = 'avatars' AND auth.role() = 'authenticated' );

