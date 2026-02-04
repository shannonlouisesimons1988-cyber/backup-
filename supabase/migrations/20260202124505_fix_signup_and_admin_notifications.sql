/*
  # Fix Signup Flow and Admin Notifications

  ## Overview
  Fixes the user signup flow to automatically create profiles and notify admins of new registrations.

  ## Changes

  1. **Admin Notifications Table**
     - Creates table for system-wide admin notifications
     - Tracks notification type, user reference, message, and read status

  2. **Profile Creation Trigger**
     - Creates a reliable trigger function to automatically create user profiles on signup
     - Sets default role to 'client' and account_status to 'active'
     - Extracts full_name from user metadata
     - Handles conflicts gracefully

  3. **Admin Notification Trigger**
     - Automatically notifies admins when new users sign up
     - Creates notification with user details
     - Excludes QA test accounts from notifications

  4. **Security**
     - Functions use SECURITY DEFINER with explicit search_path
     - Only system can trigger these functions (on auth.users insert)
     - Admin notifications follow RLS policies (admins only)

  ## Notes
  - This replaces any existing signup triggers
  - New signups will create profiles automatically
  - Admins will see new user notifications in their dashboard
*/

-- Create admin_notifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS admin_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_type text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  title text NOT NULL,
  message text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  is_read boolean DEFAULT false,
  read_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on admin_notifications
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can view all notifications" ON admin_notifications;
DROP POLICY IF EXISTS "Admins can update notifications" ON admin_notifications;
DROP POLICY IF EXISTS "System can insert notifications" ON admin_notifications;

-- RLS Policies for admin_notifications
CREATE POLICY "Admins can view all notifications"
  ON admin_notifications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update notifications"
  ON admin_notifications
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "System can insert notifications"
  ON admin_notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_admin_notifications_type ON admin_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_user_id ON admin_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_is_read ON admin_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_created_at ON admin_notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_unread 
  ON admin_notifications(is_read, created_at DESC) 
  WHERE is_read = false;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_new_user_notify_admin ON auth.users;

-- Create or replace the profile creation function
CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  -- Create profile with default values
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    has_premium_access,
    account_status,
    created_at,
    updated_at
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'client',
    false,
    'active',
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
    updated_at = now();

  RETURN NEW;
END;
$$;

-- Create function to notify admins of new user signups
CREATE OR REPLACE FUNCTION public.notify_admin_new_user()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
DECLARE
  v_full_name text;
  v_is_qa boolean;
BEGIN
  -- Get the full name and QA status from the newly created profile
  SELECT full_name, COALESCE(is_qa_test, false) INTO v_full_name, v_is_qa
  FROM public.profiles
  WHERE id = NEW.id;

  -- Only notify for non-QA accounts
  IF NOT v_is_qa THEN
    -- Insert notification for admins
    INSERT INTO public.admin_notifications (
      notification_type,
      user_id,
      title,
      message,
      metadata,
      is_read,
      created_at
    ) VALUES (
      'new_user_signup',
      NEW.id,
      'New User Registration',
      'A new user has signed up: ' || COALESCE(v_full_name, NEW.email),
      jsonb_build_object(
        'user_id', NEW.id,
        'email', NEW.email,
        'full_name', v_full_name,
        'signup_timestamp', now()
      ),
      false,
      now()
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger for profile creation (runs first)
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_signup();

-- Create trigger for admin notification (runs after profile is created)
CREATE TRIGGER on_new_user_notify_admin
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admin_new_user();
