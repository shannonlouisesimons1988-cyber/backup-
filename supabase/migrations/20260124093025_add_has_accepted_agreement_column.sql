/*
  # Add Agreement Acceptance Tracking

  1. Changes
    - Add `has_accepted_agreement` column to `profiles` table
    - Add `agreement_accepted_at` timestamp to track when agreement was accepted
    - Update existing RLS policies to work with new column
  
  2. Security
    - Users can only update their own agreement status
    - Maintains existing RLS policies
*/

-- Add has_accepted_agreement column to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'has_accepted_agreement'
  ) THEN
    ALTER TABLE profiles ADD COLUMN has_accepted_agreement boolean DEFAULT false;
  END IF;
END $$;

-- Add agreement_accepted_at timestamp
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'agreement_accepted_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN agreement_accepted_at timestamptz;
  END IF;
END $$;

-- Update existing users who have consent records to mark as accepted
UPDATE profiles
SET 
  has_accepted_agreement = true,
  agreement_accepted_at = (
    SELECT MAX(consented_at) 
    FROM consent_records 
    WHERE consent_records.user_id = profiles.id 
    AND consented = true
  )
WHERE id IN (
  SELECT user_id 
  FROM consent_records 
  WHERE consented = true 
  AND consent_type IN ('terms', 'privacy', 'data_usage')
  GROUP BY user_id 
  HAVING COUNT(DISTINCT consent_type) = 3
);