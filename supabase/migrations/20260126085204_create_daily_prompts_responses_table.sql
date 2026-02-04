/*
  # Create Daily Prompts Responses Table

  ## Summary
  Creates a table to persist user responses to daily prompts, allowing users to reflect
  on their integration journey throughout the week. Responses are saved and viewable
  in the Integration Hub.

  ## 1. New Tables

  ### `daily_prompt_responses`
  - `id` (uuid, primary key) - Unique identifier for each response
  - `user_id` (uuid, foreign key) - References auth.users
  - `day_of_week` (text) - Which day: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday
  - `category` (text) - The category: Mind, Body, Spirit, Relationships, Nature, Lifestyle, Community
  - `prompt_text` (text) - The actual prompt question
  - `response` (text) - User's response to the prompt
  - `created_at` (timestamptz) - When entry was created
  - `updated_at` (timestamptz) - When entry was last updated

  ## 2. Security
  - Enable RLS on `daily_prompt_responses` table
  - Users can only view/modify their own responses
  - Admins have read-only access for support

  ## 3. Indexes
  - Add index on user_id for faster queries
  - Add index on day_of_week for filtering
  - Add composite index on (user_id, day_of_week, created_at) for efficient hub queries

  ## 4. Important Notes
  - Users can have multiple responses per prompt (one per day they visit)
  - Responses are private and only visible to the user and admins
  - Data integrates with Integration Hub for unified view
*/

-- ============================================================================
-- CREATE DAILY_PROMPT_RESPONSES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS daily_prompt_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day_of_week text NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  category text NOT NULL CHECK (category IN ('Mind', 'Body', 'Spirit', 'Relationships', 'Nature', 'Lifestyle', 'Community')),
  prompt_text text NOT NULL,
  response text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_daily_prompts_user_id 
  ON daily_prompt_responses(user_id);

CREATE INDEX IF NOT EXISTS idx_daily_prompts_day 
  ON daily_prompt_responses(day_of_week);

CREATE INDEX IF NOT EXISTS idx_daily_prompts_user_day_created 
  ON daily_prompt_responses(user_id, day_of_week, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_daily_prompts_user_created 
  ON daily_prompt_responses(user_id, created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE daily_prompt_responses ENABLE ROW LEVEL SECURITY;

-- Users can read their own responses
CREATE POLICY "Users can read own daily prompt responses"
  ON daily_prompt_responses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can create their own responses
CREATE POLICY "Users can create own daily prompt responses"
  ON daily_prompt_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own responses
CREATE POLICY "Users can update own daily prompt responses"
  ON daily_prompt_responses
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own responses
CREATE POLICY "Users can delete own daily prompt responses"
  ON daily_prompt_responses
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can view all responses (read-only for support)
CREATE POLICY "Admins can view all daily prompt responses"
  ON daily_prompt_responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role = 'admin'
    )
  );

-- ============================================================================
-- TRIGGER FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_daily_prompt_timestamp()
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

DROP TRIGGER IF EXISTS update_daily_prompt_responses_timestamp ON daily_prompt_responses;
CREATE TRIGGER update_daily_prompt_responses_timestamp
  BEFORE UPDATE ON daily_prompt_responses
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_prompt_timestamp();

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE daily_prompt_responses IS 
  'Stores user responses to daily integration prompts organized by day of week and category';

COMMENT ON COLUMN daily_prompt_responses.day_of_week IS 
  'The day of the week this prompt is associated with (Monday-Sunday)';

COMMENT ON COLUMN daily_prompt_responses.category IS 
  'The focus area category: Mind, Body, Spirit, Relationships, Nature, Lifestyle, or Community';

COMMENT ON COLUMN daily_prompt_responses.prompt_text IS 
  'The full text of the prompt question the user responded to';

COMMENT ON COLUMN daily_prompt_responses.response IS 
  'The user''s written response to the prompt';
