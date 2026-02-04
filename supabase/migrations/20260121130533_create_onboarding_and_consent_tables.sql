/*
  # Onboarding and Consent Management System
  
  ## Overview
  Creates tables to track user onboarding progress, preferences, and consent records
  with trauma-informed data collection approach.
  
  ## New Tables
  
  ### `onboarding_progress`
  - `id` (uuid, primary key) - Unique record identifier
  - `user_id` (uuid) - Links to profiles.id
  - `current_step` (integer) - Current onboarding step (1-6)
  - `completed_steps` (jsonb) - Array of completed step numbers
  - `is_completed` (boolean) - Whether full onboarding is done
  - `started_at` (timestamptz) - When onboarding began
  - `completed_at` (timestamptz, nullable) - When onboarding finished
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `user_preferences`
  - `id` (uuid, primary key) - Unique record identifier
  - `user_id` (uuid) - Links to profiles.id
  - `wellbeing_goals` (jsonb) - Array of selected goals
  - `modality_preferences` (jsonb) - Array of preferred therapeutic approaches
  - `accessibility_needs` (jsonb) - Array of accessibility requirements
  - `communication_preferences` (jsonb) - How user prefers to be contacted
  - `trigger_warnings` (text, nullable) - Any specific content to avoid
  - `additional_notes` (text, nullable) - Free-form notes
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `consent_records`
  - `id` (uuid, primary key) - Unique record identifier
  - `user_id` (uuid) - Links to profiles.id
  - `consent_type` (text) - Type of consent (e.g., 'terms', 'privacy', 'data_usage')
  - `version` (text) - Version of terms/policy consented to
  - `consented` (boolean) - Whether consent was given
  - `consented_at` (timestamptz) - When consent was given
  - `ip_address` (text, nullable) - IP address for audit trail
  - `user_agent` (text, nullable) - Browser/device info for audit trail
  
  ## Security
  
  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Users can only access their own records
  - Admins can view all records for support purposes
  - Consent records are immutable once created
  
  ## Indexes
  - Fast lookups by user_id for all tables
  - Consent lookup by user_id and consent_type
*/

-- Create onboarding_progress table
CREATE TABLE IF NOT EXISTS onboarding_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  current_step integer NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 6),
  completed_steps jsonb DEFAULT '[]'::jsonb,
  is_completed boolean DEFAULT false,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  wellbeing_goals jsonb DEFAULT '[]'::jsonb,
  modality_preferences jsonb DEFAULT '[]'::jsonb,
  accessibility_needs jsonb DEFAULT '[]'::jsonb,
  communication_preferences jsonb DEFAULT '{}'::jsonb,
  trigger_warnings text,
  additional_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create consent_records table
CREATE TABLE IF NOT EXISTS consent_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  consent_type text NOT NULL CHECK (consent_type IN ('terms', 'privacy', 'data_usage', 'marketing')),
  version text NOT NULL DEFAULT '1.0',
  consented boolean NOT NULL DEFAULT true,
  consented_at timestamptz DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_onboarding_progress_user_id ON onboarding_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_consent_records_user_id ON consent_records(user_id);
CREATE INDEX IF NOT EXISTS idx_consent_records_lookup ON consent_records(user_id, consent_type);

-- Enable RLS
ALTER TABLE onboarding_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;

-- Onboarding progress policies
CREATE POLICY "Users can view own onboarding progress"
  ON onboarding_progress FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own onboarding progress"
  ON onboarding_progress FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own onboarding progress"
  ON onboarding_progress FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all onboarding progress"
  ON onboarding_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );

-- User preferences policies
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );

-- Consent records policies
CREATE POLICY "Users can view own consent records"
  ON consent_records FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own consent records"
  ON consent_records FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all consent records"
  ON consent_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );

-- Trigger for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_onboarding_timestamp()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  IF NEW.is_completed = true AND OLD.is_completed = false THEN
    NEW.completed_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_onboarding_progress_updated ON onboarding_progress;
CREATE TRIGGER on_onboarding_progress_updated
  BEFORE UPDATE ON onboarding_progress
  FOR EACH ROW EXECUTE FUNCTION update_onboarding_timestamp();

DROP TRIGGER IF EXISTS on_user_preferences_updated ON user_preferences;
CREATE TRIGGER on_user_preferences_updated
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
