/*
  # Create Complaints Table

  1. New Tables
    - `complaints`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users, nullable for anonymous)
      - `name` (text, nullable - for anonymous submissions)
      - `email` (text, nullable - for contact)
      - `complaint_type` (text, not null)
      - `description` (text, not null)
      - `follow_up_preference` (text, not null - 'email', 'phone', 'none')
      - `phone` (text, nullable)
      - `is_anonymous` (boolean, default false)
      - `is_reviewed` (boolean, default false)
      - `is_escalated` (boolean, default false)
      - `has_risk_flag` (boolean, default false)
      - `reviewed_by` (uuid, foreign key to profiles, nullable)
      - `reviewed_at` (timestamptz, nullable)
      - `escalated_by` (uuid, foreign key to profiles, nullable)
      - `escalated_at` (timestamptz, nullable)
      - `admin_notes` (text, nullable)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `complaints` table
    - Allow authenticated users to insert their own complaints
    - Allow anonymous users to insert complaints (is_anonymous = true)
    - Allow only admins to read all complaints
    - Allow only admins to update complaint review status

  3. Purpose
    - Track user complaints and feedback
    - Enable admin review and response
    - Support risk escalation workflow
    - Maintain audit trail of reviews
*/

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text,
  email text,
  complaint_type text NOT NULL,
  description text NOT NULL,
  follow_up_preference text NOT NULL DEFAULT 'none',
  phone text,
  is_anonymous boolean DEFAULT false NOT NULL,
  is_reviewed boolean DEFAULT false NOT NULL,
  is_escalated boolean DEFAULT false NOT NULL,
  has_risk_flag boolean DEFAULT false NOT NULL,
  reviewed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  escalated_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  escalated_at timestamptz,
  admin_notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can insert own complaints"
  ON complaints FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Anonymous users can insert complaints"
  ON complaints FOR INSERT
  TO anon
  WITH CHECK (is_anonymous = true AND user_id IS NULL);

CREATE POLICY "Admins can view all complaints"
  ON complaints FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update complaints"
  ON complaints FOR UPDATE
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

CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_is_reviewed ON complaints(is_reviewed);
CREATE INDEX IF NOT EXISTS idx_complaints_has_risk_flag ON complaints(has_risk_flag);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_complaint_type ON complaints(complaint_type);

COMMENT ON TABLE complaints IS 'User complaints and feedback with admin review workflow';
COMMENT ON COLUMN complaints.is_anonymous IS 'Whether the complaint was submitted anonymously';
COMMENT ON COLUMN complaints.has_risk_flag IS 'Whether the complaint indicates potential risk concerns';
COMMENT ON COLUMN complaints.is_reviewed IS 'Whether an admin has reviewed this complaint';
COMMENT ON COLUMN complaints.is_escalated IS 'Whether the complaint was escalated to risk workflow';
