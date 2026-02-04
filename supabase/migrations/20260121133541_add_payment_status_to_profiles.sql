/*
  # Add Payment Status to Profiles

  1. Changes
    - Add `has_paid` boolean column to profiles table
    - Defaults to false for new users
    - Existing users default to false (can be updated manually or via webhook)
  
  2. Purpose
    - Track which users have active paid subscriptions
    - Gate premium content behind payment
    - Enable paywall functionality
  
  3. Notes
    - This field should be updated by Stripe webhook when payment succeeds
    - Can be manually updated by admins for testing or special cases
    - Free trial or promotional access can set this to true
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'has_paid'
  ) THEN
    ALTER TABLE profiles ADD COLUMN has_paid boolean DEFAULT false NOT NULL;
  END IF;
END $$;

COMMENT ON COLUMN profiles.has_paid IS 'Indicates whether user has an active paid subscription';
