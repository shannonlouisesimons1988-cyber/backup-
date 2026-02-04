/*
  # Fix Profile Signup Trigger

  ## Overview
  Fixes the create_profile_on_signup trigger to remove references to non-existent
  columns and tables.

  ## Changes
  - Removes payment_status column reference (doesn't exist)
  - Removes onboarding_progress table reference (doesn't exist)
  - Removes user_preferences table reference (doesn't exist)
  - Keeps only the essential profile creation
*/

CREATE OR REPLACE FUNCTION public.create_profile_on_signup()
RETURNS trigger AS $$
BEGIN
  -- Create profile with default values
  INSERT INTO profiles (
    id,
    email,
    full_name,
    role,
    account_status,
    created_at
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'client',
    'pending',
    now()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public';
