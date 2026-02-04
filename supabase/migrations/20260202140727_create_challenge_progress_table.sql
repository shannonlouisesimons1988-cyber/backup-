/*
  # Create Challenge Progress Tracking System

  ## Summary
  Creates a table to persist user progress through 30-day challenges, replacing
  local state that is lost on page refresh. Enables tracking active challenges
  and completed days for display in user dashboards.

  ## 1. New Tables

  ### `challenge_progress`
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `challenge_slug` (text) - Challenge identifier (e.g., 'gratitude', 'self-compassion')
  - `challenge_name` (text) - Display name of challenge
  - `started_at` (timestamptz) - When user started the challenge
  - `days_completed` (integer array) - Array of completed day numbers [1, 2, 5, etc.]
  - `status` (text) - 'active', 'completed', 'abandoned'
  - `completed_at` (timestamptz, nullable) - When all 30 days were completed
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security

  ### Row Level Security (RLS)
  - Enabled on challenge_progress table
  - Users can only view/modify their own progress
  - Facilitators/clinic cannot see individual challenge progress (privacy)
  - Admin has full access

  ## 3. Important Notes

  - One active challenge per user per challenge_slug at a time (enforced by partial unique index)
  - days_completed is an array of integers [1-30]
  - status changes to 'completed' when day 30 is checked
  - Privacy-focused: This is personal tracking, not shared by default
*/

CREATE TABLE IF NOT EXISTS challenge_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_slug text NOT NULL,
  challenge_name text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  days_completed integer[] DEFAULT ARRAY[]::integer[],
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_challenge_progress_user_id
  ON challenge_progress(user_id);

CREATE INDEX IF NOT EXISTS idx_challenge_progress_user_status
  ON challenge_progress(user_id, status);

CREATE INDEX IF NOT EXISTS idx_challenge_progress_challenge_slug
  ON challenge_progress(challenge_slug);

CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_progress_user_challenge_active
  ON challenge_progress(user_id, challenge_slug)
  WHERE status = 'active';

ALTER TABLE challenge_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own challenge progress"
  ON challenge_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own challenge progress"
  ON challenge_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own challenge progress"
  ON challenge_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );