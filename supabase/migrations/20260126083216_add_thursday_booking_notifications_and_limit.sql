/*
  # Add Thursday Circle Booking Notifications and Capacity Limit

  ## Summary
  Automatically creates admin notifications when users book Thursday peer circles
  and enforces a strict 10-participant limit at the database level.

  ## Changes Made

  ### 1. Admin Notification Function
  - Creates notification when someone books Thursday circle
  - Notification includes booking details and participant count
  - Admin email: shannonlouisesimons@gmail.com

  ### 2. Capacity Enforcement Function
  - Prevents bookings when 10 participants already registered
  - Returns clear error message when full
  - Runs before insert to block over-capacity bookings

  ### 3. Database Triggers
  - Trigger checks capacity before allowing new booking
  - Trigger creates admin notification after successful booking
  - Both triggers are SECURITY DEFINER for safe execution

  ## Security
  - Functions run with elevated privileges but are carefully scoped
  - Only admin notifications and booking validation
  - Safe search_path set to prevent injection

  ## Important Notes
  - Maximum 10 participants enforced at database level
  - Admin receives real-time notifications
  - Cannot bypass 10-person limit
*/

-- ============================================================================
-- PART 1: CAPACITY CHECK FUNCTION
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

  -- Check if we're at capacity
  IF current_count >= 10 THEN
    RAISE EXCEPTION 'Thursday circle is full. Maximum 10 participants allowed.';
  END IF;

  RETURN NEW;
END;
$$;

-- ============================================================================
-- PART 2: ADMIN NOTIFICATION FUNCTION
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

  spots_remaining := 10 - total_bookings;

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
    format('New booking from %s (%s). Total participants: %s/10. Spots remaining: %s',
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
      'admin_email', 'shannonlouisesimons@gmail.com'
    )
  );

  RETURN NEW;
END;
$$;

-- ============================================================================
-- PART 3: CREATE TRIGGERS
-- ============================================================================

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_check_thursday_capacity ON thursday_circle_bookings;
DROP TRIGGER IF EXISTS trigger_notify_thursday_booking ON thursday_circle_bookings;

-- Capacity check runs BEFORE insert to prevent over-capacity bookings
CREATE TRIGGER trigger_check_thursday_capacity
  BEFORE INSERT ON thursday_circle_bookings
  FOR EACH ROW
  EXECUTE FUNCTION check_thursday_circle_capacity();

-- Notification runs AFTER successful insert
CREATE TRIGGER trigger_notify_thursday_booking
  AFTER INSERT ON thursday_circle_bookings
  FOR EACH ROW
  EXECUTE FUNCTION notify_thursday_circle_booking();

-- ============================================================================
-- PART 4: CREATE HELPER FUNCTION TO GET BOOKING STATUS
-- ============================================================================

CREATE OR REPLACE FUNCTION get_thursday_circle_status()
RETURNS TABLE (
  total_bookings INTEGER,
  spots_remaining INTEGER,
  is_full BOOLEAN
)
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INTEGER as total_bookings,
    (10 - COUNT(*))::INTEGER as spots_remaining,
    COUNT(*) >= 10 as is_full
  FROM thursday_circle_bookings;
END;
$$;

COMMENT ON FUNCTION get_thursday_circle_status() IS
'Returns current booking status for Thursday peer circle including total bookings, spots remaining, and whether the circle is full.';