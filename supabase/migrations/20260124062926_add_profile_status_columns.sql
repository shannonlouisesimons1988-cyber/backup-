/*
  # Add Profile Status Columns
  
  ## Overview
  Adds denormalized status columns to profiles table for faster access checks.
  
  ## Changes to Existing Tables
  
  ### `profiles` (adding columns)
  - `has_consented` (boolean) - Quick check if user has completed all consent requirements
  - `onboarding_complete` (boolean) - Quick check if user has completed onboarding
  
  ## Purpose
  These columns provide faster access to user status without joining to consent_records
  and onboarding_progress tables. They are updated automatically via triggers.
  
  ## Security
  - Maintains existing RLS policies
  - Triggers ensure data consistency with related tables
*/

-- Add has_consented column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'has_consented'
  ) THEN
    ALTER TABLE profiles ADD COLUMN has_consented boolean DEFAULT false;
  END IF;
END $$;

-- Add onboarding_complete column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'onboarding_complete'
  ) THEN
    ALTER TABLE profiles ADD COLUMN onboarding_complete boolean DEFAULT false;
  END IF;
END $$;

-- Create function to sync has_consented status
CREATE OR REPLACE FUNCTION sync_profile_consent_status()
RETURNS trigger AS $$
BEGIN
  -- Update profile when consent record is added
  IF NEW.consented = true THEN
    UPDATE profiles
    SET has_consented = (
      SELECT COUNT(DISTINCT consent_type) >= 3
      FROM consent_records
      WHERE user_id = NEW.user_id
        AND consented = true
        AND consent_type IN ('terms', 'privacy', 'data_usage')
    )
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create function to sync onboarding_complete status
CREATE OR REPLACE FUNCTION sync_profile_onboarding_status()
RETURNS trigger AS $$
BEGIN
  -- Update profile when onboarding progress changes
  UPDATE profiles
  SET onboarding_complete = NEW.is_completed
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop triggers if they exist
DROP TRIGGER IF EXISTS on_consent_record_changed ON consent_records;
DROP TRIGGER IF EXISTS on_onboarding_progress_changed ON onboarding_progress;

-- Create triggers to keep profile status in sync
CREATE TRIGGER on_consent_record_changed
  AFTER INSERT OR UPDATE ON consent_records
  FOR EACH ROW
  EXECUTE FUNCTION sync_profile_consent_status();

CREATE TRIGGER on_onboarding_progress_changed
  AFTER INSERT OR UPDATE ON onboarding_progress
  FOR EACH ROW
  EXECUTE FUNCTION sync_profile_onboarding_status();

-- Update existing profiles with current status
UPDATE profiles p
SET has_consented = (
  SELECT COUNT(DISTINCT consent_type) >= 3
  FROM consent_records cr
  WHERE cr.user_id = p.id
    AND cr.consented = true
    AND cr.consent_type IN ('terms', 'privacy', 'data_usage')
);

UPDATE profiles p
SET onboarding_complete = COALESCE(
  (SELECT is_completed FROM onboarding_progress op WHERE op.user_id = p.id),
  false
);
