/*
  # Create Concerns Reporting System

  1. New Tables
    - `concerns`
      - `id` (uuid, primary key)
      - `reporter_id` (uuid, foreign key to auth.users, nullable for anonymous)
      - `reporter_name` (text, nullable - for anonymous or identification)
      - `reporter_email` (text, nullable - for contact if they opt in)
      - `concern_type` (text, not null) - safety, peer_behavior, facilitator_concern, content, other
      - `concern_about` (text) - context: who or what the concern is about
      - `description` (text, not null)
      - `ok_to_contact` (boolean, default false) - whether reporter is ok being contacted
      - `is_anonymous` (boolean, default false)
      - `is_reviewed` (boolean, default false)
      - `is_resolved` (boolean, default false)
      - `priority` (text, default 'medium') - low, medium, high, urgent
      - `reviewed_by` (uuid, foreign key to profiles, nullable)
      - `reviewed_at` (timestamptz, nullable)
      - `admin_notes` (text, nullable)
      - `resolution_notes` (text, nullable)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `concerns` table
    - Allow authenticated users to submit concerns
    - Allow anonymous users to submit concerns (with is_anonymous = true)
    - Allow only admins and facilitators to view all concerns
    - Allow only admins to update concerns

  3. Purpose
    - Enable community members to report safety concerns
    - Track concerns about peer behavior, facilitator conduct, or content
    - Support admin review and response workflow
    - Maintain privacy for reporters who wish to remain anonymous
    - Create a supportive, non-punitive reporting environment
*/

CREATE TABLE IF NOT EXISTS concerns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reporter_name text,
  reporter_email text,
  concern_type text NOT NULL CHECK (concern_type IN ('safety', 'peer_behavior', 'facilitator_concern', 'content', 'other')),
  concern_about text,
  description text NOT NULL,
  ok_to_contact boolean DEFAULT false NOT NULL,
  is_anonymous boolean DEFAULT false NOT NULL,
  is_reviewed boolean DEFAULT false NOT NULL,
  is_resolved boolean DEFAULT false NOT NULL,
  priority text DEFAULT 'medium' NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  reviewed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  admin_notes text,
  resolution_notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE concerns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can submit concerns"
  ON concerns FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reporter_id OR reporter_id IS NULL);

CREATE POLICY "Anonymous users can submit concerns"
  ON concerns FOR INSERT
  TO anon
  WITH CHECK (is_anonymous = true AND reporter_id IS NULL);

CREATE POLICY "Admins can view all concerns"
  ON concerns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Facilitators can view all concerns"
  ON concerns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
    )
  );

CREATE POLICY "Admins can update concerns"
  ON concerns FOR UPDATE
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

CREATE INDEX IF NOT EXISTS idx_concerns_reporter_id ON concerns(reporter_id);
CREATE INDEX IF NOT EXISTS idx_concerns_is_reviewed ON concerns(is_reviewed);
CREATE INDEX IF NOT EXISTS idx_concerns_is_resolved ON concerns(is_resolved);
CREATE INDEX IF NOT EXISTS idx_concerns_priority ON concerns(priority);
CREATE INDEX IF NOT EXISTS idx_concerns_concern_type ON concerns(concern_type);
CREATE INDEX IF NOT EXISTS idx_concerns_created_at ON concerns(created_at DESC);

COMMENT ON TABLE concerns IS 'Community safety and behavioral concerns with supportive review workflow';
COMMENT ON COLUMN concerns.ok_to_contact IS 'Whether the reporter consents to being contacted about their concern';
COMMENT ON COLUMN concerns.is_anonymous IS 'Whether the concern was submitted anonymously';
COMMENT ON COLUMN concerns.priority IS 'Admin-assigned priority level for addressing the concern';
COMMENT ON COLUMN concerns.concern_type IS 'Category of concern: safety, peer_behavior, facilitator_concern, content, or other';
