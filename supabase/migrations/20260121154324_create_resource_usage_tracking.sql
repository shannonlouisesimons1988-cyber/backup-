/*
  # Create Resource Usage Tracking System

  1. New Tables
    - `resource_usage`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `resource_name` (text) - name of the resource/page visited
      - `last_accessed` (timestamptz) - most recent access timestamp
      - `total_visits` (integer) - cumulative visit count
      - `created_at` (timestamptz) - first access timestamp
      - `updated_at` (timestamptz) - last update timestamp

  2. Security
    - Enable RLS on `resource_usage` table
    - Users can insert/update their own usage records (for tracking)
    - Only admins can read all usage data (for analytics)

  3. Indexes
    - Index on user_id for fast user lookups
    - Index on resource_name for aggregation queries
    - Unique constraint on (user_id, resource_name) to prevent duplicates

  4. Notes
    - No sensitive content stored, only visit counts and timestamps
    - Privacy-safe design for analytics
    - Automatically updates on each visit
*/

-- Create resource_usage table
CREATE TABLE IF NOT EXISTS resource_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resource_name text NOT NULL,
  last_accessed timestamptz DEFAULT now() NOT NULL,
  total_visits integer DEFAULT 1 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT unique_user_resource UNIQUE (user_id, resource_name)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_resource_usage_user_id ON resource_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_resource_usage_resource_name ON resource_usage(resource_name);
CREATE INDEX IF NOT EXISTS idx_resource_usage_last_accessed ON resource_usage(last_accessed DESC);

-- Enable RLS
ALTER TABLE resource_usage ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert/update their own usage records
CREATE POLICY "Users can track their own resource usage"
  ON resource_usage
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own resource usage"
  ON resource_usage
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Only admins can read all usage data
CREATE POLICY "Admins can view all resource usage"
  ON resource_usage
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Function to upsert resource usage (increment or create)
CREATE OR REPLACE FUNCTION track_resource_usage(
  p_user_id uuid,
  p_resource_name text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO resource_usage (user_id, resource_name, last_accessed, total_visits)
  VALUES (p_user_id, p_resource_name, now(), 1)
  ON CONFLICT (user_id, resource_name)
  DO UPDATE SET
    last_accessed = now(),
    total_visits = resource_usage.total_visits + 1,
    updated_at = now();
END;
$$;
