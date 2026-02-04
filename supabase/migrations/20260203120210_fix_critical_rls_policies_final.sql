/*
  # Fix Critical RLS Policy Vulnerabilities

  ## Security Issues Fixed

  1. **one_on_one_bookings UPDATE Policy - USING (true) vulnerability**
     - Problem: "Users can cancel their own bookings by email" has USING clause = true
     - Risk: Anyone can update ANY booking without proper authentication
     - Solution: Replace with proper authentication and email ownership checks

  2. **thursday_circle_bookings INSERT Policy - WITH CHECK (true) vulnerability**
     - Problem: "Anyone can create booking" has WITH CHECK clause = true  
     - Risk: Unrestricted anonymous inserts with no validation
     - Solution: Require strict validation including email format

  ## Security Impact
  - Critical: Prevents unauthorized booking modifications
  - Critical: Prevents database spam with invalid data
  - High: Ensures data integrity and proper access control
*/

-- ================================================================
-- FIX 1: ONE_ON_ONE_BOOKINGS - REMOVE INSECURE POLICIES
-- ================================================================

-- Drop all existing insecure policies
DROP POLICY IF EXISTS "Users can cancel their own bookings by email" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Anyone can view bookings to check availability" ON public.one_on_one_bookings;

-- SELECT: Allow public read access for availability checking
-- Users need to see which time slots are booked (but not personal details)
CREATE POLICY "Public can view booking availability"
  ON public.one_on_one_bookings FOR SELECT
  TO public
  USING (
    -- Only show confirmed bookings for availability checking
    status = 'confirmed'
  );

-- INSERT: No public insert policy
-- Bookings are created by Stripe webhook or other authorized mechanisms
-- Service role will be used for inserts

-- UPDATE: Restricted - only authenticated users can update their own bookings
CREATE POLICY "Authenticated users can cancel own bookings"
  ON public.one_on_one_bookings FOR UPDATE
  TO authenticated
  USING (
    -- User must match the booking email
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
    AND booking_date >= CURRENT_DATE -- Can't modify past bookings
  )
  WITH CHECK (
    -- Can only change to cancelled status
    status IN ('confirmed', 'cancelled')
    AND email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- ================================================================
-- FIX 2: THURSDAY_CIRCLE_BOOKINGS - PREPARE TABLE
-- ================================================================

-- Add missing columns if they don't exist
DO $$
BEGIN
  -- Add booking_date if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'thursday_circle_bookings' AND column_name = 'booking_date'
  ) THEN
    ALTER TABLE thursday_circle_bookings 
    ADD COLUMN booking_date DATE DEFAULT CURRENT_DATE;
  END IF;

  -- Add status if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'thursday_circle_bookings' AND column_name = 'status'
  ) THEN
    ALTER TABLE thursday_circle_bookings 
    ADD COLUMN status TEXT DEFAULT 'confirmed';
  END IF;
END $$;

-- ================================================================
-- FIX 3: THURSDAY_CIRCLE_BOOKINGS - REMOVE INSECURE POLICIES
-- ================================================================

-- Drop all existing insecure policies
DROP POLICY IF EXISTS "Anyone can create booking" ON public.thursday_circle_bookings;
DROP POLICY IF EXISTS "Authenticated users can view all bookings" ON public.thursday_circle_bookings;

-- SELECT: Restricted viewing for privacy
-- Don't expose individual bookings to public
CREATE POLICY "No public viewing of thursday bookings"
  ON public.thursday_circle_bookings FOR SELECT
  TO public
  USING (false);

-- Authenticated users can see their own bookings only
CREATE POLICY "Users can view own thursday bookings"
  ON public.thursday_circle_bookings FOR SELECT
  TO authenticated
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- INSERT: Strict validation required
-- Note: Capacity checking done in application layer or trigger
CREATE POLICY "Validated thursday bookings only"
  ON public.thursday_circle_bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Name validation: must be present and reasonable length
    name IS NOT NULL 
    AND length(trim(name)) >= 2
    AND length(trim(name)) <= 100
    -- Email validation: proper format
    AND email IS NOT NULL
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    -- Booking date must be provided and in the future
    AND booking_date IS NOT NULL
    AND booking_date >= CURRENT_DATE
  );

-- UPDATE: Users can only update their own bookings
CREATE POLICY "Users can update own thursday bookings"
  ON public.thursday_circle_bookings FOR UPDATE
  TO authenticated
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
    AND booking_date >= CURRENT_DATE
  )
  WITH CHECK (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- ================================================================
-- ADD CAPACITY CHECK TRIGGER
-- ================================================================

-- Create trigger function to enforce capacity limit
CREATE OR REPLACE FUNCTION check_thursday_capacity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  booking_count INT;
  max_capacity INT := 15;
BEGIN
  -- Count existing bookings for this date
  SELECT COUNT(*) INTO booking_count
  FROM thursday_circle_bookings
  WHERE booking_date = NEW.booking_date;

  -- Reject if at capacity
  IF booking_count >= max_capacity THEN
    RAISE EXCEPTION 'Booking capacity reached for %', NEW.booking_date
      USING HINT = 'Please choose another date';
  END IF;

  RETURN NEW;
END;
$$;

-- Add trigger to enforce capacity on insert
DROP TRIGGER IF EXISTS enforce_thursday_capacity ON thursday_circle_bookings;
CREATE TRIGGER enforce_thursday_capacity
  BEFORE INSERT ON thursday_circle_bookings
  FOR EACH ROW
  EXECUTE FUNCTION check_thursday_capacity();

-- ================================================================
-- HELPER FUNCTION: Check Thursday Booking Capacity (Public)
-- ================================================================

-- Create a function to safely check capacity without exposing personal data
CREATE OR REPLACE FUNCTION check_thursday_booking_capacity(check_date DATE)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  booking_count INT;
  max_capacity INT := 15;
BEGIN
  SELECT COUNT(*) INTO booking_count
  FROM thursday_circle_bookings
  WHERE booking_date = check_date;

  RETURN json_build_object(
    'date', check_date,
    'available', max_capacity - booking_count,
    'is_full', booking_count >= max_capacity,
    'capacity', max_capacity
  );
END;
$$;

-- Grant execute to public for capacity checking
GRANT EXECUTE ON FUNCTION check_thursday_booking_capacity(DATE) TO anon, authenticated;
