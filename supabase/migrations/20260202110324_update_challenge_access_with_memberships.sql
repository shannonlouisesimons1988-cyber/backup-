/*
  # Update Challenge Access to Include Membership-Based Access

  1. Changes Made
    - Updates `check_challenge_access()` function to check both:
      - Active membership (weekly_membership or program_15week)
      - Standalone challenge purchase
    - Users with active memberships get automatic access to all challenges
    - Users without memberships can still purchase individual challenges

  2. Important Notes
    - Membership access takes priority over standalone purchases
    - No database structure changes required
    - Only the function logic is updated
*/

-- Drop and recreate the check_challenge_access function with membership support
CREATE OR REPLACE FUNCTION check_challenge_access(
  p_user_id uuid,
  p_challenge_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_membership boolean;
  v_has_purchase boolean;
BEGIN
  -- Check if user has active membership (weekly or 15-week program)
  SELECT EXISTS (
    SELECT 1 FROM memberships
    WHERE user_id = p_user_id
      AND status = 'active'
      AND membership_type IN ('weekly_membership', 'program_15week')
  ) INTO v_has_membership;

  -- If user has active membership, grant access
  IF v_has_membership THEN
    RETURN true;
  END IF;

  -- Otherwise, check if user has purchased this specific challenge
  SELECT EXISTS (
    SELECT 1 FROM challenge_access
    WHERE user_id = p_user_id
      AND challenge_id = p_challenge_id
      AND status = 'active'
      AND expiry_date > now()
  ) INTO v_has_purchase;

  RETURN v_has_purchase;
END;
$$;

COMMENT ON FUNCTION check_challenge_access IS 
'Checks if user has access to a challenge via active membership or standalone purchase. Membership access takes priority.';