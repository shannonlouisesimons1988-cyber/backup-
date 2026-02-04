/*
  # Enhance Mood Tracking System for Mindful Pulse

  1. Changes to `mood_entries` table
    - Add `emotion_tags` (text array) - Track multiple emotions
    - Modify `energy_level` constraint to allow 1-10 scale (from 1-5)
    - Add `window_of_tolerance` (text) - Track nervous system state: 'hyperaroused', 'calm', 'hypoaroused'
    - Add `grounding_practice_done` (boolean) - Track if grounding was practiced
    - Rename `notes` to be more clear about its purpose (keep as is but document it's for grounding notes)

  2. Notes
    - Maintains backward compatibility with existing mood_entries
    - Existing entries will have NULL values for new fields
    - RLS policies remain unchanged from original migration
*/

-- Add new columns to mood_entries table
DO $$
BEGIN
  -- Add emotion_tags array column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mood_entries' AND column_name = 'emotion_tags'
  ) THEN
    ALTER TABLE mood_entries ADD COLUMN emotion_tags text[] DEFAULT '{}';
  END IF;

  -- Add window_of_tolerance column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mood_entries' AND column_name = 'window_of_tolerance'
  ) THEN
    ALTER TABLE mood_entries ADD COLUMN window_of_tolerance text DEFAULT 'calm' CHECK (window_of_tolerance IN ('hyperaroused', 'calm', 'hypoaroused'));
  END IF;

  -- Add grounding_practice_done column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mood_entries' AND column_name = 'grounding_practice_done'
  ) THEN
    ALTER TABLE mood_entries ADD COLUMN grounding_practice_done boolean DEFAULT false;
  END IF;
END $$;

-- Modify energy_level constraint to allow 1-10 scale
ALTER TABLE mood_entries DROP CONSTRAINT IF EXISTS mood_entries_energy_level_check;
ALTER TABLE mood_entries ADD CONSTRAINT mood_entries_energy_level_check CHECK (energy_level >= 1 AND energy_level <= 10);

-- Create index on emotion_tags for better query performance
CREATE INDEX IF NOT EXISTS idx_mood_entries_emotion_tags ON mood_entries USING GIN(emotion_tags);

-- Create index on window_of_tolerance for analytics
CREATE INDEX IF NOT EXISTS idx_mood_entries_window_tolerance ON mood_entries(window_of_tolerance);
