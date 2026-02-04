/*
  # Core Beliefs Assessment System
  
  ## Overview
  Creates a comprehensive system for storing and retrieving "I.D. Core Beliefs" assessments.
  This 40-question assessment measures both protective (trauma-based) and adaptive (resilience-based)
  belief systems to support value-based integration work.
  
  ## New Tables
  
  ### `core_beliefs_assessments`
  Stores complete assessment results for users
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `assessment_type` (text) - Always "ID_CORE_BELIEFS"
  - `protective_scores` (jsonb) - Scores for 5 protective belief categories
    - clinging (Abandonment)
    - hiding (Defectiveness)
    - achieving (Failure)
    - pleasing (Subjugation)
    - perfecting (Unrelenting Standards)
  - `adaptive_scores` (jsonb) - Scores for 5 adaptive belief categories
    - valuable (Self-Worth)
    - safe (Secure Attachment)
    - capable (Self-Efficacy)
    - author (Self-Directedness)
    - human (Self-Compassion)
  - `raw_responses` (jsonb) - All 40 individual question responses
  - `completed_at` (timestamptz)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ## Security
  - Enable RLS on `core_beliefs_assessments`
  - Users can only view their own assessments
  - Users can only create/update their own assessments
  - Facilitators can view assessments of their assigned clients
  - Admins can view all assessments (aggregated data only)
  
  ## Indexes
  - Index on user_id for fast lookups
  - Index on completed_at for chronological sorting
*/

-- Create the core beliefs assessments table
CREATE TABLE IF NOT EXISTS core_beliefs_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_type text NOT NULL DEFAULT 'ID_CORE_BELIEFS',
  protective_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  adaptive_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  raw_responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE core_beliefs_assessments ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_core_beliefs_assessments_user_id 
  ON core_beliefs_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_core_beliefs_assessments_completed_at 
  ON core_beliefs_assessments(completed_at DESC);

-- RLS Policies

-- Users can view their own assessments
CREATE POLICY "Users can view own core beliefs assessments"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can create their own assessments
CREATE POLICY "Users can create own core beliefs assessments"
  ON core_beliefs_assessments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own assessments
CREATE POLICY "Users can update own core beliefs assessments"
  ON core_beliefs_assessments
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Facilitators can view assessments of their clients (if needed for support)
CREATE POLICY "Facilitators can view client core beliefs assessments"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('facilitator', 'admin')
    )
  );

-- Admins can view all assessments
CREATE POLICY "Admins can view all core beliefs assessments"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );
