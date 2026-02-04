/*
  # Risk Flagging System for Facilitators

  1. New Tables
    - `risk_flags`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users) - The client being flagged
      - `flagged_by` (uuid, foreign key to profiles) - The facilitator who created the flag
      - `severity_level` (text) - low, medium, high, critical
      - `concern_type` (text) - Type of concern (self-harm, crisis, wellbeing-decline, etc.)
      - `notes` (text) - Detailed notes (encrypted at rest by Supabase)
      - `status` (text) - active, resolved, escalated
      - `resolved_at` (timestamptz, nullable) - When flag was resolved
      - `resolved_by` (uuid, nullable) - Who resolved it
      - `resolution_notes` (text, nullable) - Notes about resolution
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `risk_flag_notifications`
      - `id` (uuid, primary key)
      - `risk_flag_id` (uuid, foreign key to risk_flags)
      - `recipient_id` (uuid, foreign key to profiles) - Admin being notified
      - `sent_at` (timestamptz)
      - `read_at` (timestamptz, nullable)
      - `acknowledged_at` (timestamptz, nullable)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Facilitators can create and view risk flags
    - Admins can view and manage all risk flags
    - Clients CANNOT view any risk flags
    - Policies check user role from profiles table

  3. Important Notes
    - Risk flags are NEVER visible to the flagged user
    - All notes are stored securely
    - Automatic timestamp tracking
    - Audit trail maintained
    - Auto-notification to all admins when flag is created
*/

-- Create risk_flags table
CREATE TABLE IF NOT EXISTS risk_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  flagged_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  severity_level text NOT NULL CHECK (severity_level IN ('low', 'medium', 'high', 'critical')),
  concern_type text NOT NULL,
  notes text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'escalated')),
  resolved_at timestamptz,
  resolved_by uuid REFERENCES profiles(id),
  resolution_notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create risk_flag_notifications table
CREATE TABLE IF NOT EXISTS risk_flag_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_flag_id uuid NOT NULL REFERENCES risk_flags(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sent_at timestamptz DEFAULT now() NOT NULL,
  read_at timestamptz,
  acknowledged_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_risk_flags_user_id ON risk_flags(user_id);
CREATE INDEX IF NOT EXISTS idx_risk_flags_flagged_by ON risk_flags(flagged_by);
CREATE INDEX IF NOT EXISTS idx_risk_flags_severity ON risk_flags(severity_level);
CREATE INDEX IF NOT EXISTS idx_risk_flags_status ON risk_flags(status);
CREATE INDEX IF NOT EXISTS idx_risk_flags_created_at ON risk_flags(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_risk_flag_notifications_recipient ON risk_flag_notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_risk_flag_notifications_read ON risk_flag_notifications(read_at);

-- Enable Row Level Security
ALTER TABLE risk_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_flag_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for risk_flags

-- Facilitators can create risk flags
CREATE POLICY "Facilitators can create risk flags"
  ON risk_flags FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
    )
  );

-- Facilitators can view risk flags they created
CREATE POLICY "Facilitators can view their own risk flags"
  ON risk_flags FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
      AND risk_flags.flagged_by = auth.uid()
    )
  );

-- Admins can view all risk flags
CREATE POLICY "Admins can view all risk flags"
  ON risk_flags FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can update risk flags (resolve, escalate)
CREATE POLICY "Admins can update risk flags"
  ON risk_flags FOR UPDATE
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

-- Facilitators can update their own risk flags
CREATE POLICY "Facilitators can update their own risk flags"
  ON risk_flags FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
      AND risk_flags.flagged_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
      AND risk_flags.flagged_by = auth.uid()
    )
  );

-- CRITICAL: Clients can NEVER access risk flags
-- (No policy created for clients, so they have zero access)

-- RLS Policies for risk_flag_notifications

-- Admins can view their notifications
CREATE POLICY "Admins can view their notifications"
  ON risk_flag_notifications FOR SELECT
  TO authenticated
  USING (
    recipient_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- System can create notifications (for admin users)
CREATE POLICY "System can create notifications"
  ON risk_flag_notifications FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator')
    )
  );

-- Admins can update their notifications (mark as read/acknowledged)
CREATE POLICY "Admins can update their notifications"
  ON risk_flag_notifications FOR UPDATE
  TO authenticated
  USING (
    recipient_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    recipient_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_risk_flags_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS set_risk_flags_updated_at ON risk_flags;
CREATE TRIGGER set_risk_flags_updated_at
  BEFORE UPDATE ON risk_flags
  FOR EACH ROW
  EXECUTE FUNCTION update_risk_flags_updated_at();

-- Create function to automatically notify admins when risk flag is created
CREATE OR REPLACE FUNCTION notify_admins_of_risk_flag()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert notification for all admin users
  INSERT INTO risk_flag_notifications (risk_flag_id, recipient_id)
  SELECT NEW.id, profiles.id
  FROM profiles
  WHERE profiles.role = 'admin';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-notify admins
DROP TRIGGER IF EXISTS auto_notify_admins_on_risk_flag ON risk_flags;
CREATE TRIGGER auto_notify_admins_on_risk_flag
  AFTER INSERT ON risk_flags
  FOR EACH ROW
  EXECUTE FUNCTION notify_admins_of_risk_flag();