/*
  # Create Goal Responses Table

  1. New Tables
    - `goal_responses`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `timeframe` (text: 'daily', 'weekly', 'monthly', 'yearly')
      - `prompt_text` (text)
      - `response` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `goal_responses` table
    - Add policy for users to read their own goal responses
    - Add policy for users to insert their own goal responses
    - Add policy for users to update their own goal responses
    - Add policy for users to delete their own goal responses

  3. Indexes
    - Add index on user_id for faster lookups
    - Add composite index on (user_id, timeframe) for filtered queries
*/

CREATE TABLE IF NOT EXISTS goal_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  timeframe text NOT NULL CHECK (timeframe IN ('daily', 'weekly', 'monthly', 'yearly')),
  prompt_text text NOT NULL,
  response text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE goal_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own goal responses"
  ON goal_responses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goal responses"
  ON goal_responses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goal responses"
  ON goal_responses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own goal responses"
  ON goal_responses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_goal_responses_user_id ON goal_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_goal_responses_user_timeframe ON goal_responses(user_id, timeframe);