/*
  # Create Integration Journal Entries Table

  1. New Tables
    - `integration_journal_entries`
      - `id` (uuid, primary key) - Unique identifier for each entry
      - `user_id` (uuid, foreign key) - References auth.users
      - `framework` (text) - Which framework: ACE, ACT, IFS, Somatic, Multi-Framework
      - `prompt_text` (text) - The prompt question
      - `response` (text) - User's response to the prompt
      - `prompt_number` (integer, nullable) - Optional prompt number within the framework
      - `created_at` (timestamptz) - When entry was created
      - `updated_at` (timestamptz) - When entry was last updated

  2. Security
    - Enable RLS on `integration_journal_entries` table
    - Add policy for users to read their own entries
    - Add policy for users to create their own entries
    - Add policy for users to update their own entries
    - Add policy for users to delete their own entries

  3. Indexes
    - Add index on user_id for faster queries
    - Add index on framework for filtering
    - Add composite index on (user_id, framework, created_at) for efficient hub queries
*/

CREATE TABLE IF NOT EXISTS integration_journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  framework text NOT NULL CHECK (framework IN ('ACE', 'ACT', 'IFS', 'Somatic', 'Multi-Framework')),
  prompt_text text NOT NULL,
  response text NOT NULL DEFAULT '',
  prompt_number integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE integration_journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own integration entries"
  ON integration_journal_entries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own integration entries"
  ON integration_journal_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own integration entries"
  ON integration_journal_entries
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own integration entries"
  ON integration_journal_entries
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_integration_entries_user_id 
  ON integration_journal_entries(user_id);

CREATE INDEX IF NOT EXISTS idx_integration_entries_framework 
  ON integration_journal_entries(framework);

CREATE INDEX IF NOT EXISTS idx_integration_entries_user_framework_created 
  ON integration_journal_entries(user_id, framework, created_at DESC);

CREATE OR REPLACE FUNCTION update_integration_entry_timestamp()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_integration_entry_timestamp_trigger ON integration_journal_entries;
CREATE TRIGGER update_integration_entry_timestamp_trigger
  BEFORE UPDATE ON integration_journal_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_integration_entry_timestamp();