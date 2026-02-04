/*
  # Create Mood Tracking System

  1. New Tables
    - `mood_entries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `entry_date` (date, the day this entry is for)
      - `mood_rating` (integer 1-5, overall mood)
      - `sleep_quality` (integer 1-5, how restful sleep was)
      - `appetite_level` (integer 1-5, appetite rating)
      - `energy_level` (integer 1-5, energy throughout day)
      - `notes` (text, optional personal notes)
      - `shared_with_facilitator` (boolean, default false)
      - `shared_with_clinic` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `mood_entries` table
    - Clients can view and manage only their own entries
    - Facilitators can view entries that are shared_with_facilitator = true
    - Clinic admins can view entries that are shared_with_clinic = true
    - Admins can view all entries

  3. Constraints
    - One entry per user per day (unique constraint)
    - Ratings must be between 1 and 5
*/

CREATE TABLE IF NOT EXISTS mood_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  entry_date date NOT NULL,
  mood_rating integer CHECK (mood_rating >= 1 AND mood_rating <= 5),
  sleep_quality integer CHECK (sleep_quality >= 1 AND sleep_quality <= 5),
  appetite_level integer CHECK (appetite_level >= 1 AND appetite_level <= 5),
  energy_level integer CHECK (energy_level >= 1 AND energy_level <= 5),
  notes text DEFAULT '',
  shared_with_facilitator boolean DEFAULT false,
  shared_with_clinic boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, entry_date)
);

ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Facilitators can view shared mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
    )
  );

CREATE POLICY "Clinic admins can view clinic-shared mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (
    shared_with_clinic = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'clinic'
    )
  );

CREATE POLICY "Admins can view all mood entries"
  ON mood_entries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can insert own mood entries"
  ON mood_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mood entries"
  ON mood_entries
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own mood entries"
  ON mood_entries
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_mood_entries_user_date ON mood_entries(user_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_mood_entries_shared_facilitator ON mood_entries(shared_with_facilitator) WHERE shared_with_facilitator = true;
CREATE INDEX IF NOT EXISTS idx_mood_entries_shared_clinic ON mood_entries(shared_with_clinic) WHERE shared_with_clinic = true;
