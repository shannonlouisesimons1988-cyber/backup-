/*
  # Create Complete Mood Tracking System
  
  ## Overview
  Creates a comprehensive mood tracking system for users to log daily check-ins
  with nervous system state, emotions, energy, and grounding practices.
  
  ## New Tables
  
  ### `mood_entries`
  - `id` (uuid, primary key) - Unique entry identifier
  - `user_id` (uuid, references auth.users) - User who created the entry
  - `entry_date` (date) - Date of the mood entry (for daily tracking)
  - `mood_rating` (integer) - Overall mood score (1-5 scale)
  - `energy_level` (integer) - Energy level (1-10 scale)
  - `window_of_tolerance` (text) - Nervous system state: hyperaroused, calm, hypoaroused
  - `emotion_tags` (text array) - Selected emotion tags
  - `grounding_practice_done` (boolean) - Whether user did grounding practice
  - `notes` (text) - Optional grounding notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - RLS enabled
  - Users can only view and manage their own mood entries
  - Unique constraint on user_id + entry_date (one entry per day)
  
  ## Notes
  - Supports daily mood tracking with atomic updates
  - Tracks nervous system regulation (Window of Tolerance)
  - Stores multiple emotion tags as array
  - Indexes for fast queries by user and date
*/

-- Create mood_entries table
CREATE TABLE IF NOT EXISTS mood_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  mood_rating integer NOT NULL CHECK (mood_rating BETWEEN 1 AND 5),
  energy_level integer NOT NULL CHECK (energy_level BETWEEN 1 AND 10),
  window_of_tolerance text NOT NULL CHECK (window_of_tolerance IN ('hyperaroused', 'calm', 'hypoaroused')),
  emotion_tags text[] DEFAULT '{}',
  grounding_practice_done boolean DEFAULT false,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT unique_user_date UNIQUE (user_id, entry_date)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_id ON mood_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_mood_entries_entry_date ON mood_entries(entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_date ON mood_entries(user_id, entry_date DESC);

-- Enable RLS
ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own mood entries"
  ON mood_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mood entries"
  ON mood_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mood entries"
  ON mood_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own mood entries"
  ON mood_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_mood_entries_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to update timestamp
DROP TRIGGER IF EXISTS update_mood_entries_timestamp ON mood_entries;
CREATE TRIGGER update_mood_entries_timestamp
  BEFORE UPDATE ON mood_entries
  FOR EACH ROW EXECUTE FUNCTION update_mood_entries_updated_at();

-- Add helpful comments
COMMENT ON TABLE mood_entries IS 'Daily mood tracking with nervous system state and emotional landscape';
COMMENT ON COLUMN mood_entries.window_of_tolerance IS 'Tracks nervous system regulation: hyperaroused (anxious/activated), calm (regulated), hypoaroused (shutdown/numb)';
COMMENT ON COLUMN mood_entries.emotion_tags IS 'Array of emotion words selected by user (e.g., Peaceful, Anxious, Grateful)';
COMMENT ON COLUMN mood_entries.grounding_practice_done IS 'Whether user completed a grounding practice for this entry';