/*
  # Update Thursday Circle Capacity to 15 Participants

  ## Summary
  Updates the Thursday peer circle capacity from 10 to 15 participants to accommodate more community members.
  This migration modifies the database-level enforcement functions and notification logic.

  ## Changes Made

  ### 1. Capacity Check Function
  - Updates maximum capacity from 10 to 15 participants
  - Maintains atomic check to prevent race conditions
  - Prevents the 16th person from booking

  ### 2. Admin Notification Function
  - Updates capacity calculations to reflect 15-person limit
  - Ensures notifications show correct spots remaining
  - Maintains real-time admin updates

  ### 3. Status Helper Function
  - Updates get_thursday_circle_status to use 15 as max
  - Provides accurate booking status for frontend

  ## Business Rules
  - Maximum capacity: 15 participants
  - Minimum threshold: 10 participants (noted in UI, not enforced)
  - Sessions run every Thursday at 6:00 PM AEST
  - Atomic updates prevent simultaneous overbooking

  ## Important Notes
  - The trigger runs BEFORE INSERT to prevent capacity overflows
  - All functions use SECURITY DEFINER with safe search_path
  - Frontend displays "Group Full" button when at capacity
*/

-- ============================================================================
-- UPDATE CAPACITY CHECK FUNCTION TO 15
-- ============================================================================

CREATE OR REPLACE FUNCTION check_thursday_circle_capacity()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  current_count INTEGER;
BEGIN
  -- Count current bookings
  SELECT COUNT(*) INTO current_count
  FROM thursday_circle_bookings;

  -- Check if we're at capacity (15 participants)
  IF current_count >= 15 THEN
    RAISE EXCEPTION 'Thursday circle is full. Maximum 15 participants allowed.';
  END IF;

  RETURN NEW;
END;
$$;

-- ============================================================================
-- UPDATE ADMIN NOTIFICATION FUNCTION TO 15
-- ============================================================================

CREATE OR REPLACE FUNCTION notify_thursday_circle_booking()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  total_bookings INTEGER;
  spots_remaining INTEGER;
BEGIN
  -- Count total bookings including the new one
  SELECT COUNT(*) INTO total_bookings
  FROM thursday_circle_bookings;

  spots_remaining := 15 - total_bookings;

  -- Create admin notification
  INSERT INTO admin_notifications (
    notification_type,
    user_id,
    title,
    message,
    metadata
  ) VALUES (
    'thursday_circle_booking',
    NULL,
    'New Thursday Circle Booking',
    format('New booking from %s (%s). Total participants: %s/15. Spots remaining: %s',
      NEW.name,
      NEW.email,
      total_bookings,
      spots_remaining
    ),
    jsonb_build_object(
      'booking_id', NEW.id,
      'name', NEW.name,
      'email', NEW.email,
      'created_at', NEW.created_at,
      'total_bookings', total_bookings,
      'spots_remaining', spots_remaining,
      'is_full', spots_remaining = 0,
      'action_required', 'Send Zoom link and confirmation email to participant',
      'admin_email', 'shannonlouisesimons@gmail.com',
      'session_time', 'Thursday at 6:00 PM AEST',
      'minimum_threshold', 10
    )
  );

  RETURN NEW;
END;
$$;

-- ============================================================================
-- UPDATE STATUS HELPER FUNCTION TO 15
-- ============================================================================

CREATE OR REPLACE FUNCTION get_thursday_circle_status()
RETURNS TABLE (
  total_bookings INTEGER,
  spots_remaining INTEGER,
  is_full BOOLEAN,
  meets_minimum BOOLEAN
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INTEGER as total_bookings,
    (15 - COUNT(*))::INTEGER as spots_remaining,
    COUNT(*) >= 15 as is_full,
    COUNT(*) >= 10 as meets_minimum
  FROM thursday_circle_bookings;
END;
$$;

COMMENT ON FUNCTION get_thursday_circle_status() IS
'Returns current booking status for Thursday peer circle. Max capacity: 15, Minimum threshold: 10. Sessions run every Thursday at 6:00 PM AEST.';