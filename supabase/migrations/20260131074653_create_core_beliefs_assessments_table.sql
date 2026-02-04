/*
  # Create Core Beliefs Assessment System
  
  ## Overview
  Creates a table to store user core beliefs assessment results with protective
  and adaptive belief scores based on the I.D. Core Beliefs framework.
  
  ## New Tables
  
  ### `core_beliefs_assessments`
  - `id` (uuid, primary key) - Unique assessment identifier
  - `user_id` (uuid, references auth.users) - User who completed the assessment
  - `assessment_type` (text) - Type of assessment (e.g., 'ID_CORE_BELIEFS')
  - `raw_responses` (jsonb) - Complete raw responses to all questions
  - `protective_scores` (jsonb) - Scores for protective beliefs (clinging, hiding, achieving, pleasing, perfecting)
  - `adaptive_scores` (jsonb) - Scores for adaptive beliefs (valuable, safe, capable, author, human)
  - `completed_at` (timestamptz) - When assessment was completed
  - `created_at` (timestamptz) - Record creation timestamp
  
  ## Security
  - RLS enabled
  - Users can only view and insert their own assessments
  - Assessments are permanent records (no updates/deletes)
  
  ## Notes
  - Stores complete assessment history for tracking belief evolution
  - Protective scores represent survival strategies learned in response to early experiences
  - Adaptive scores represent inner truths and resilience capacities
  - Used to create visual dual-map (Protection vs. Resilience)
*/

-- Create core_beliefs_assessments table
CREATE TABLE IF NOT EXISTS core_beliefs_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  assessment_type text NOT NULL DEFAULT 'ID_CORE_BELIEFS',
  raw_responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  protective_scores jsonb NOT NULL CHECK (
    protective_scores ? 'clinging' AND
    protective_scores ? 'hiding' AND
    protective_scores ? 'achieving' AND
    protective_scores ? 'pleasing' AND
    protective_scores ? 'perfecting'
  ),
  adaptive_scores jsonb NOT NULL CHECK (
    adaptive_scores ? 'valuable' AND
    adaptive_scores ? 'safe' AND
    adaptive_scores ? 'capable' AND
    adaptive_scores ? 'author' AND
    adaptive_scores ? 'human'
  ),
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_core_beliefs_user_id ON core_beliefs_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_core_beliefs_completed_at ON core_beliefs_assessments(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_core_beliefs_user_completed ON core_beliefs_assessments(user_id, completed_at DESC);

-- Enable RLS
ALTER TABLE core_beliefs_assessments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own assessments"
  ON core_beliefs_assessments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON core_beliefs_assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add helpful comments
COMMENT ON TABLE core_beliefs_assessments IS 'I.D. Core Beliefs assessment results tracking protective and adaptive belief systems';
COMMENT ON COLUMN core_beliefs_assessments.protective_scores IS 'Survival strategies: clinging (abandonment), hiding (defectiveness), achieving (failure), pleasing (subjugation), perfecting (unrelenting standards)';
COMMENT ON COLUMN core_beliefs_assessments.adaptive_scores IS 'Inner truths: valuable (self-worth), safe (secure attachment), capable (self-efficacy), author (self-directedness), human (self-compassion)';
COMMENT ON COLUMN core_beliefs_assessments.raw_responses IS 'Complete raw response data from all 40 questions for future analysis';