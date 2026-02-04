/*
  # Add Account Status and Notification System

  ## Overview
  Adds account status tracking to profiles for admin approval workflow.

  ## Changes
  - Add account_status, approved_at, approved_by columns to profiles
  - Create trigger for new signup notifications
  - Create function for approving users and assigning roles

  ## Security
  - Admin-only access to approval functions
*/

-- Add account status columns to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'pending'
  CHECK (account_status IN ('pending', 'active', 'suspended'));

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS approved_at timestamptz;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES profiles(id) ON DELETE SET NULL;

-- Create index for faster filtering
CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON profiles(account_status);

-- Function to create admin notification on new user sign-up
CREATE OR REPLACE FUNCTION public.notify_admins_of_new_signup()
RETURNS trigger AS $$
BEGIN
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

-- Trigger to create notification when new profile is created with pending status
DROP TRIGGER IF EXISTS on_profile_created_notify_admins ON profiles;
CREATE TRIGGER on_profile_created_notify_admins
  AFTER INSERT ON profiles
  FOR EACH ROW
  WHEN (NEW.account_status = 'pending')
  EXECUTE FUNCTION public.notify_admins_of_new_signup();

-- Function to approve user and assign role
CREATE OR REPLACE FUNCTION public.approve_user_account(
  target_user_id uuid,
  new_role text,
  assigned_clinic_id uuid DEFAULT NULL
)
RETURNS void AS $$
DECLARE
  admin_id uuid;
BEGIN
  -- Get the calling admin's ID
  admin_id := auth.uid();

  -- Verify caller is admin
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = admin_id AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only admins can approve user accounts';
  END IF;

  -- Validate role
  IF new_role NOT IN ('admin', 'clinic', 'facilitator', 'client') THEN
    RAISE EXCEPTION 'Invalid role specified';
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

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.approve_user_account TO authenticated;
