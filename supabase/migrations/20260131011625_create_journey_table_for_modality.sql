/*
  # Create Journey Table for Modality Matcher

  1. New Tables
    - `journey`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `modality_result` (text, stores the therapeutic modality match result)
      - `created_at` (timestamptz, when the record was created)
      - `updated_at` (timestamptz, when the record was last updated)

  2. Security
    - Enable RLS on `journey` table
    - Add policy for authenticated users to read their own journey data
    - Add policy for authenticated users to insert their own journey data
    - Add policy for authenticated users to update their own journey data

  3. Notes
    - Uses UPSERT pattern to allow users to retake the modality matcher
    - Only one journey record per user (enforced by unique constraint on user_id)
*/

-- Create journey table
CREATE TABLE IF NOT EXISTS journey (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  modality_result text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_journey_user_id ON journey(user_id);

-- Enable RLS
ALTER TABLE journey ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own journey data
CREATE POLICY "Users can read own journey data"
  ON journey
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own journey data
CREATE POLICY "Users can insert own journey data"
  ON journey
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own journey data
CREATE POLICY "Users can update own journey data"
  ON journey
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_journey_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- Create trigger to automatically update updated_at
CREATE TRIGGER journey_updated_at
  BEFORE UPDATE ON journey
  FOR EACH ROW
  EXECUTE FUNCTION update_journey_updated_at();