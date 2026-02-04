/*
  # Create Admin Notifications Table

  1. New Tables
    - `admin_notifications`
      - `id` (uuid, primary key)
      - `notification_type` (text) - Type of notification: 'consent_given', 'complaint_submitted', 'risk_acknowledged', etc.
      - `user_id` (uuid, nullable) - User who triggered the notification
      - `title` (text) - Notification title
      - `message` (text) - Notification message
      - `metadata` (jsonb) - Additional data related to the notification
      - `is_read` (boolean) - Whether notification has been read by any admin
      - `read_by` (uuid, nullable) - Admin who read the notification
      - `read_at` (timestamptz, nullable) - When notification was read
      - `created_at` (timestamptz) - When notification was created

  2. Security
    - Enable RLS on `admin_notifications` table
    - Only admins can view notifications
    - System can insert notifications (for automated events)
*/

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

ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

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

CREATE INDEX IF NOT EXISTS idx_admin_notifications_type ON admin_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_user_id ON admin_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_is_read ON admin_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_created_at ON admin_notifications(created_at DESC);
