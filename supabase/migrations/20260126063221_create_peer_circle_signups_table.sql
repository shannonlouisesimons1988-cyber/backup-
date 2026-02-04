/*
  # Create Peer Circle Sign-ups Table

  1. New Tables
    - `peer_circle_signups`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users, nullable for non-authenticated users)
      - `full_name` (text, not null)
      - `email` (text, not null)
      - `phone` (text, nullable)
      - `preferred_day` (text, nullable - Thursday, Friday, either)
      - `message` (text, nullable)
      - `status` (text, not null - pending, contacted, confirmed, declined)
      - `admin_notes` (text, nullable)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `peer_circle_signups` table
    - Allow authenticated and anonymous users to insert sign-ups
    - Allow users to read their own sign-ups
    - Allow admins and facilitators to read all sign-ups
    - Allow admins to update sign-ups

  3. Purpose
    - Track peer circle interest and sign-ups
    - Enable admin follow-up and coordination
    - Maintain audit trail of circle registrations
*/

CREATE TABLE IF NOT EXISTS peer_circle_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  preferred_day text,
  message text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'confirmed', 'declined')),
  admin_notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE peer_circle_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert peer circle signups"
  ON peer_circle_signups FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can read own signups"
  ON peer_circle_signups FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins and facilitators can view all signups"
  ON peer_circle_signups FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator', 'senior_facilitator')
    )
  );

CREATE POLICY "Admins can update signups"
  ON peer_circle_signups FOR UPDATE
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

CREATE INDEX IF NOT EXISTS idx_peer_circle_signups_user_id ON peer_circle_signups(user_id);
CREATE INDEX IF NOT EXISTS idx_peer_circle_signups_status ON peer_circle_signups(status);
CREATE INDEX IF NOT EXISTS idx_peer_circle_signups_created_at ON peer_circle_signups(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_peer_circle_signups_email ON peer_circle_signups(email);

COMMENT ON TABLE peer_circle_signups IS 'Peer circle interest and sign-up tracking';
COMMENT ON COLUMN peer_circle_signups.status IS 'Current status of the sign-up: pending, contacted, confirmed, declined';
COMMENT ON COLUMN peer_circle_signups.preferred_day IS 'User preference for Thursday, Friday, or either day';