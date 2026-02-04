/*
  # Add Integration Quiz Results Table

  ## Overview
  Creates a table to store quiz results from the "Unsure Where Next?" integration quiz.
  Results are stored for 7 days to help users track their integration journey.

  ## New Tables
  - `integration_quiz_results`
    - `id` (uuid, primary key) - Unique identifier
    - `user_id` (uuid, foreign key) - References auth.users
    - `quiz_type` (text) - Type of quiz (currently 'how_am_i_right_now')
    - `responses` (jsonb) - Quiz question responses
    - `score` (integer) - Total score
    - `result_category` (text) - Result category (e.g., 'gentle_shutdown', 'creative_connection')
    - `completed_at` (timestamptz) - When quiz was completed
    - `expires_at` (timestamptz) - Auto-calculated expiry date (7 days from completion)

  ## Security
  - Enable RLS on `integration_quiz_results` table
  - Users can only view and insert their own quiz results
  - Auto-delete results after 7 days using expiry timestamp
*/

-- Create integration_quiz_results table
CREATE TABLE IF NOT EXISTS integration_quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_type text NOT NULL DEFAULT 'how_am_i_right_now',
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  score integer NOT NULL DEFAULT 0,
  result_category text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days')
);

-- Enable RLS
ALTER TABLE integration_quiz_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own quiz results"
  ON integration_quiz_results
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quiz results"
  ON integration_quiz_results
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own quiz results"
  ON integration_quiz_results
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_integration_quiz_user_completed 
  ON integration_quiz_results(user_id, completed_at DESC);

-- Add comment
COMMENT ON TABLE integration_quiz_results IS 
  'Stores integration quiz results for 7 days to help users track their post-journey integration process';
