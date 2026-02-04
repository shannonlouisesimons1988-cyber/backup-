/*
  # Add Data Retention Tracking for My Hub

  1. Changes Made
    - Adds `account_status` column to profiles (active, deactivated)
    - Adds `last_active_date` column to profiles
    - Adds `deactivated_at` column to profiles
    - Adds `data_retention_until` column to profiles (calculated field)
    - Creates function to update data retention dates automatically
    - Creates function to check if user data should be retained

  2. Retention Rules
    - Active accounts: Data retained for 12 months from last active signup
    - Deactivated accounts: Data retained for 3 months from deactivation date
    - Last active date updates when user has active membership

  3. Important Notes
    - Existing accounts will have account_status set to 'active'
    - Data retention is calculated based on memberships and deactivation status
    - This migration does NOT delete any data - only tracks when it should be deleted
*/

-- Add data retention columns to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'account_status'
  ) THEN
    ALTER TABLE profiles ADD COLUMN account_status text DEFAULT 'active' CHECK (account_status IN ('active', 'deactivated'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'last_active_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN last_active_date timestamptz DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'deactivated_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN deactivated_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'data_retention_until'
  ) THEN
    ALTER TABLE profiles ADD COLUMN data_retention_until timestamptz;
  END IF;
END $$;

COMMENT ON COLUMN profiles.account_status IS 
'Account status: active or deactivated. Affects data retention period.';

COMMENT ON COLUMN profiles.last_active_date IS 
'Last date user had an active membership or made a purchase. Used to calculate data retention.';

COMMENT ON COLUMN profiles.deactivated_at IS 
'Date when account was deactivated. Only set when account_status is deactivated.';

COMMENT ON COLUMN profiles.data_retention_until IS 
'Calculated date until which user data should be retained. 12 months from last_active_date for active accounts, 3 months from deactivated_at for deactivated accounts.';

-- Create function to update data retention date
CREATE OR REPLACE FUNCTION update_data_retention_date()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update last_active_date if user has active membership
  IF EXISTS (
    SELECT 1 FROM memberships
    WHERE user_id = NEW.id
      AND status = 'active'
      AND membership_type IN ('weekly_membership', 'program_15week')
  ) THEN
    NEW.last_active_date := now();
  END IF;

  -- Calculate data retention date based on account status
  IF NEW.account_status = 'deactivated' AND NEW.deactivated_at IS NOT NULL THEN
    -- Deactivated: retain for 3 months from deactivation
    NEW.data_retention_until := NEW.deactivated_at + INTERVAL '3 months';
  ELSE
    -- Active: retain for 12 months from last active date
    NEW.data_retention_until := COALESCE(NEW.last_active_date, now()) + INTERVAL '12 months';
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger to update retention date on profile updates
DROP TRIGGER IF EXISTS trigger_update_data_retention ON profiles;
CREATE TRIGGER trigger_update_data_retention
  BEFORE INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_data_retention_date();

-- Update existing profiles to set initial retention dates
UPDATE profiles
SET 
  last_active_date = COALESCE(
    (SELECT MAX(start_date) FROM memberships WHERE user_id = profiles.id),
    profiles.created_at
  ),
  account_status = 'active'
WHERE account_status IS NULL OR last_active_date IS NULL;

-- Create function to check if user data should be retained
CREATE OR REPLACE FUNCTION should_retain_user_data(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_data_retention_until timestamptz;
BEGIN
  SELECT data_retention_until INTO v_data_retention_until
  FROM profiles
  WHERE id = p_user_id;

  -- If no retention date set, retain data
  IF v_data_retention_until IS NULL THEN
    RETURN true;
  END IF;

  -- Retain if current date is before retention deadline
  RETURN now() < v_data_retention_until;
END;
$$;

COMMENT ON FUNCTION should_retain_user_data IS 
'Checks if user data should be retained based on retention policy. Returns true if data should be kept, false if it can be deleted.';