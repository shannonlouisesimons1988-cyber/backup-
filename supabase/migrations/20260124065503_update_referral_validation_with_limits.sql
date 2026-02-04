/*
  # Update Referral Code Validation with Limits
  
  ## Summary
  Enhances the referral code validation function to check max_uses and expiry dates.
  
  ## Changes
  1. Updates validate_referral_code() function to check:
     - max_uses limit (if set)
     - expires_at date (if set)
     - is_active status
  
  2. Adds helper function to check if code can still be used
  
  ## Important Notes
  - max_uses and expires_at are already in the referral_codes table
  - This update ensures codes respect their usage limits and expiry dates
*/

-- Drop and recreate the validation function with enhanced checks
DROP FUNCTION IF EXISTS validate_referral_code(text);

CREATE OR REPLACE FUNCTION validate_referral_code(code_input text)
RETURNS TABLE(
  is_valid boolean,
  code text,
  partner_name text,
  commission_rate numeric,
  message text
) AS $$
DECLARE
  rc RECORD;
BEGIN
  -- Find the referral code
  SELECT * INTO rc
  FROM referral_codes
  WHERE UPPER(referral_codes.code) = UPPER(code_input)
  LIMIT 1;
  
  -- Code doesn't exist
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::text, NULL::text, NULL::numeric, 'Invalid referral code'::text;
    RETURN;
  END IF;
  
  -- Check if code is active
  IF rc.is_active = false THEN
    RETURN QUERY SELECT false, rc.code, rc.partner_name, rc.commission_rate, 'This referral code is no longer active'::text;
    RETURN;
  END IF;
  
  -- Check if code has expired
  IF rc.expires_at IS NOT NULL AND rc.expires_at < NOW() THEN
    RETURN QUERY SELECT false, rc.code, rc.partner_name, rc.commission_rate, 'This referral code has expired'::text;
    RETURN;
  END IF;
  
  -- Check if code has reached max uses
  IF rc.max_uses IS NOT NULL AND rc.rolling_count >= rc.max_uses THEN
    RETURN QUERY SELECT false, rc.code, rc.partner_name, rc.commission_rate, 'This referral code has reached its maximum number of uses'::text;
    RETURN;
  END IF;
  
  -- Code is valid
  RETURN QUERY SELECT 
    true, 
    rc.code, 
    rc.partner_name, 
    rc.commission_rate,
    'Valid referral code! You will receive a 10% discount on your first week.'::text;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION validate_referral_code(text) TO authenticated, anon;

-- Function to get referral discount percentage (10% for all referrals)
CREATE OR REPLACE FUNCTION get_referral_discount_rate()
RETURNS numeric AS $$
BEGIN
  RETURN 0.10; -- 10% discount for referred users
END;
$$ LANGUAGE plpgsql IMMUTABLE;

GRANT EXECUTE ON FUNCTION get_referral_discount_rate() TO authenticated, anon;
