/*
  # Create Demo Accounts System

  ## Overview
  Adds demo account support for marketing and demonstration purposes.
  Demo accounts are isolated from production data and cannot modify real users.

  ## Changes
  1. Add is_demo flag to profiles table
  2. Modify notification trigger to skip demo accounts
  3. Update approve_user_account to prevent demo accounts from modifying users
  4. Update RLS policies to isolate demo and real data

  ## Security
  - Demo accounts cannot access real user data
  - Demo accounts cannot modify system configuration
  - Demo accounts cannot trigger admin notifications
  - Demo accounts are clearly flagged in the database
*/

-- Add is_demo column to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;

-- Create index for faster demo account filtering
CREATE INDEX IF NOT EXISTS idx_profiles_is_demo ON profiles(is_demo);

-- Update notification trigger to skip demo accounts
CREATE OR REPLACE FUNCTION public.notify_admins_of_new_signup()
RETURNS trigger AS $$
BEGIN
  -- Skip notification if this is a demo account
  IF NEW.is_demo = true THEN
    RETURN NEW;
  END IF;

  -- Create a notification for admins about the new user
  INSERT INTO admin_notifications (
    notification_type,
    user_id,
    title,
    message,
    metadata
  ) VALUES (
    'new_signup',
    NEW.id,
    'New User Sign-Up',
    'A new user ' || COALESCE(NEW.full_name, NEW.email) || ' has signed up and needs role assignment.',
    jsonb_build_object(
      'email', NEW.email,
      'full_name', NEW.full_name,
      'signed_up_at', NEW.created_at
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update approve_user_account to prevent demo accounts from approving users
CREATE OR REPLACE FUNCTION public.approve_user_account(
  target_user_id uuid,
  new_role text,
  assigned_clinic_id uuid DEFAULT NULL
)
RETURNS void AS $$
DECLARE
  admin_id uuid;
  is_demo_admin boolean;
BEGIN
  -- Get the calling admin's ID
  admin_id := auth.uid();

  -- Check if caller is a demo account
  SELECT is_demo INTO is_demo_admin
  FROM profiles
  WHERE id = admin_id;

  -- Prevent demo admins from approving accounts
  IF is_demo_admin = true THEN
    RAISE EXCEPTION 'Demo accounts cannot approve user accounts';
  END IF;

  -- Verify caller is admin
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = admin_id AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only admins can approve user accounts';
  END IF;

  -- Validate role
  IF new_role NOT IN ('admin', 'clinic', 'senior_facilitator', 'facilitator', 'client') THEN
    RAISE EXCEPTION 'Invalid role specified';
  END IF;

  -- Prevent modifying demo accounts
  IF EXISTS (
    SELECT 1 FROM profiles
    WHERE id = target_user_id AND is_demo = true
  ) THEN
    RAISE EXCEPTION 'Cannot modify demo accounts';
  END IF;

  -- Update the user's profile
  UPDATE profiles
  SET
    account_status = 'active',
    role = new_role,
    clinic_id = assigned_clinic_id,
    approved_at = now(),
    approved_by = admin_id
  WHERE id = target_user_id;

  -- Mark related notifications as read
  UPDATE admin_notifications
  SET is_read = true
  WHERE user_id = target_user_id
    AND notification_type = 'new_signup'
    AND is_read = false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update RLS policies to isolate demo and real data

-- Risk flags: demo facilitators only see demo client flags
DROP POLICY IF EXISTS "Facilitators can view risk flags they created" ON risk_flags;
CREATE POLICY "Facilitators can view risk flags they created"
  ON risk_flags
  FOR SELECT
  TO authenticated
  USING (
    flagged_by = (SELECT auth.uid())
    AND (
      (SELECT is_demo FROM profiles WHERE id = (SELECT auth.uid())) =
      (SELECT is_demo FROM profiles WHERE id = user_id)
    )
  );

DROP POLICY IF EXISTS "Admins can view all risk flags" ON risk_flags;
CREATE POLICY "Admins can view all risk flags"
  ON risk_flags
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
      AND role = 'admin'
      AND (
        is_demo = (SELECT is_demo FROM profiles WHERE id = user_id)
        OR (is_demo = false AND (SELECT is_demo FROM profiles WHERE id = user_id) = false)
      )
    )
  );

-- Mood entries: keep user's own entries, update shared policies
DROP POLICY IF EXISTS "Users can view own mood entries" ON mood_entries;
CREATE POLICY "Users can view own mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Facilitators can view shared mood entries" ON mood_entries;
CREATE POLICY "Facilitators can view shared mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role = 'facilitator'
      AND profiles.is_demo = (SELECT is_demo FROM profiles WHERE id = user_id)
    )
  );

DROP POLICY IF EXISTS "Clinic admins can view clinic-shared mood entries" ON mood_entries;
CREATE POLICY "Clinic admins can view clinic-shared mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (
    shared_with_clinic = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role = 'clinic'
      AND profiles.is_demo = (SELECT is_demo FROM profiles WHERE id = user_id)
    )
  );

DROP POLICY IF EXISTS "Admins can view all mood entries" ON mood_entries;
CREATE POLICY "Admins can view all mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role = 'admin'
      AND (
        profiles.is_demo = (SELECT is_demo FROM profiles WHERE id = user_id)
        OR (profiles.is_demo = false AND (SELECT is_demo FROM profiles WHERE id = user_id) = false)
      )
    )
  );

-- Facilitator notes: demo facilitators only see demo client notes
DROP POLICY IF EXISTS "Facilitators can view notes they created" ON facilitator_notes;
CREATE POLICY "Facilitators can view notes they created"
  ON facilitator_notes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND (
        profiles.role = 'admin'
        OR (profiles.role = 'facilitator' AND (SELECT auth.uid()) = facilitator_notes.created_by)
      )
      AND (
        profiles.is_demo = (SELECT is_demo FROM profiles WHERE id = client_id)
      )
    )
  );

-- Profiles: demo admins only see demo profiles, real admins only see real profiles
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
CREATE POLICY "Admins can view all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.role = 'admin'
      AND (
        (p.is_demo = true AND profiles.is_demo = true)
        OR (p.is_demo = false AND profiles.is_demo = false)
      )
    )
  );

DROP POLICY IF EXISTS "Clinic staff can view profiles in their clinic" ON profiles;
CREATE POLICY "Clinic staff can view profiles in their clinic"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.role IN ('clinic', 'facilitator', 'senior_facilitator')
      AND p.clinic_id = profiles.clinic_id
      AND p.is_demo = profiles.is_demo
    )
  );