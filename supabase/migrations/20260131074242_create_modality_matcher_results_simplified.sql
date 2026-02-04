/*
  # Create Modality Matcher Results Storage System
  
  ## Overview
  Creates tables to store user modality matcher assessment results with history tracking.
  
  ## New Tables
  
  ### `modality_matcher_results`
  - `id` (uuid, primary key) - Unique result identifier
  - `user_id` (uuid, references auth.users) - User who took the assessment
  - `top_match` (text) - Primary recommended modality
  - `scores` (jsonb) - Detailed scores for each modality
  - `completed_at` (timestamptz) - When assessment was completed
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `journey`
  - `user_id` (uuid, primary key, references auth.users) - User identifier
  - `modality_result` (text) - Current modality match result
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - RLS enabled on both tables
  - Users can only view and update their own records
  
  ## Notes
  - Journey table provides backward compatibility for existing code
  - Modality matcher results table tracks complete history
  - Scores stored as JSON for flexibility in analysis
*/

-- Create modality_matcher_results table for detailed history
CREATE TABLE IF NOT EXISTS modality_matcher_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  top_match text NOT NULL CHECK (top_match IN ('Somatic', 'ACT', 'IFS', 'Flow', 'Integrative/Eclectic')),
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create journey table for current/latest result
CREATE TABLE IF NOT EXISTS journey (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  modality_result text NOT NULL CHECK (modality_result IN ('Somatic', 'ACT', 'IFS', 'Flow', 'Integrative/Eclectic')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_modality_matcher_results_user_id ON modality_matcher_results(user_id);
CREATE INDEX IF NOT EXISTS idx_modality_matcher_results_completed_at ON modality_matcher_results(completed_at DESC);

-- Enable RLS
ALTER TABLE modality_matcher_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE journey ENABLE ROW LEVEL SECURITY;

-- Modality Matcher Results RLS Policies
CREATE POLICY "Users can view own modality results"
  ON modality_matcher_results FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own modality results"
  ON modality_matcher_results FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Journey Table RLS Policies
CREATE POLICY "Users can view own journey"
  ON journey FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own journey"
  ON journey FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own journey"
  ON journey FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function to automatically update journey table when result is saved
CREATE OR REPLACE FUNCTION update_journey_on_modality_result()
RETURNS trigger AS $$
BEGIN
  INSERT INTO journey (user_id, modality_result, updated_at)
  VALUES (NEW.user_id, NEW.top_match, NEW.completed_at)
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    modality_result = NEW.top_match,
    updated_at = NEW.completed_at;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to keep journey table in sync
DROP TRIGGER IF EXISTS on_modality_result_saved ON modality_matcher_results;
CREATE TRIGGER on_modality_result_saved
  AFTER INSERT ON modality_matcher_results
  FOR EACH ROW EXECUTE FUNCTION update_journey_on_modality_result();

-- Add helpful comments
COMMENT ON TABLE modality_matcher_results IS 'Complete history of user modality matcher assessments with scores';
COMMENT ON TABLE journey IS 'Current/latest modality result for each user';
COMMENT ON FUNCTION update_journey_on_modality_result IS 'Automatically updates journey table when new modality result is saved';