/*
  # Create Challenge Progress Tracking System

  ## Summary
  Creates a table to persist user progress through 30-day challenges, replacing
  local state that is lost on page refresh. Enables tracking active challenges
  and completed days for display in user dashboards.

  ## 1. New Tables

  ### `challenge_progress`
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - References profiles(id)
  - `challenge_id` (text) - Challenge identifier (e.g., 'gratitude', 'self-compassion')
  - `challenge_name` (text) - Display name of challenge
  - `started_at` (timestamptz) - When user started the challenge
  - `completed_days` (integer array) - Array of completed day numbers [1, 2, 5, etc.]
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

  - One active challenge per user per challenge_id at a time (enforced by partial unique index)
  - completed_days is an array of integers [1-30]
  - status changes to 'completed' when day 30 is checked
  - Privacy-focused: This is personal tracking, not shared by default
*/

-- ============================================================================
-- CREATE CHALLENGE_PROGRESS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS challenge_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id text NOT NULL,
  challenge_name text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_days integer[] DEFAULT ARRAY[]::integer[],
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_challenge_progress_user_id
  ON challenge_progress(user_id);

CREATE INDEX IF NOT EXISTS idx_challenge_progress_user_status
  ON challenge_progress(user_id, status);

CREATE INDEX IF NOT EXISTS idx_challenge_progress_challenge_id
  ON challenge_progress(challenge_id);

-- Create partial unique index to ensure only one active challenge per user per challenge_id
CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_progress_user_challenge_active
  ON challenge_progress(user_id, challenge_id)
  WHERE status = 'active';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE challenge_progress ENABLE ROW LEVEL SECURITY;

-- Users can view their own challenge progress
CREATE POLICY "Users can view own challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own challenge progress
CREATE POLICY "Users can insert own challenge progress"
  ON challenge_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own challenge progress
CREATE POLICY "Users can update own challenge progress"
  ON challenge_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own challenge progress
CREATE POLICY "Users can delete own challenge progress"
  ON challenge_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can view all challenge progress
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

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to toggle a day's completion status
CREATE OR REPLACE FUNCTION toggle_challenge_day(
  p_challenge_id text,
  p_day integer
)
RETURNS void AS $$
DECLARE
  v_current_days integer[];
  v_new_days integer[];
  v_progress_id uuid;
BEGIN
  -- Get current progress
  SELECT id, completed_days INTO v_progress_id, v_current_days
  FROM challenge_progress
  WHERE user_id = auth.uid()
  AND challenge_id = p_challenge_id
  AND status = 'active'
  LIMIT 1;

  -- If no active challenge exists, create one
  IF v_progress_id IS NULL THEN
    INSERT INTO challenge_progress (user_id, challenge_id, challenge_name, completed_days)
    VALUES (
      auth.uid(),
      p_challenge_id,
      p_challenge_id,
      ARRAY[p_day]
    );
    RETURN;
  END IF;

  -- Toggle the day
  IF p_day = ANY(v_current_days) THEN
    -- Remove day
    v_new_days := array_remove(v_current_days, p_day);
  ELSE
    -- Add day
    v_new_days := array_append(v_current_days, p_day);
  END IF;

  -- Update progress
  UPDATE challenge_progress
  SET 
    completed_days = v_new_days,
    updated_at = now(),
    status = CASE 
      WHEN 30 = ANY(v_new_days) AND array_length(v_new_days, 1) >= 30 THEN 'completed'
      ELSE 'active'
    END,
    completed_at = CASE
      WHEN 30 = ANY(v_new_days) AND array_length(v_new_days, 1) >= 30 THEN now()
      ELSE NULL
    END
  WHERE id = v_progress_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION toggle_challenge_day(text, integer) TO authenticated;

-- Function to get user's active challenges
CREATE OR REPLACE FUNCTION get_active_challenges()
RETURNS TABLE (
  challenge_id text,
  challenge_name text,
  days_completed integer,
  started_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cp.challenge_id,
    cp.challenge_name,
    COALESCE(array_length(cp.completed_days, 1), 0) as days_completed,
    cp.started_at
  FROM challenge_progress cp
  WHERE cp.user_id = auth.uid()
  AND cp.status = 'active'
  ORDER BY cp.started_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_active_challenges() TO authenticated;

-- ============================================================================
-- TRIGGER FOR UPDATED_AT
-- ============================================================================

DROP TRIGGER IF EXISTS on_challenge_progress_updated ON challenge_progress;
CREATE TRIGGER on_challenge_progress_updated
  BEFORE UPDATE ON challenge_progress
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE challenge_progress IS 
  'Tracks user progress through 30-day challenges, storing completed days and status';

COMMENT ON COLUMN challenge_progress.completed_days IS 
  'Array of completed day numbers (1-30). Example: {1, 3, 5, 7} means days 1, 3, 5, and 7 are complete';

COMMENT ON COLUMN challenge_progress.status IS 
  'active: currently working on challenge, completed: finished all 30 days, abandoned: user stopped';

COMMENT ON FUNCTION toggle_challenge_day(text, integer) IS 
  'Toggles a challenge day as complete/incomplete. Creates new challenge record if none exists.';

COMMENT ON FUNCTION get_active_challenges() IS 
  'Returns all active challenges for the current user with completion counts';
