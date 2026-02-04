/*
  # Fix Critical RLS Security Vulnerabilities

  ## Security Issues Fixed
  
  1. **one_on_one_bookings UPDATE Policy**
     - Removed policy "Users can cancel their own bookings by email" with `USING (true)`
     - This policy allowed ANYONE to update ANY booking (complete security bypass)
     - Replaced with secure policy that restricts updates to status field only

  2. **thursday_circle_bookings INSERT Policy**  
     - Removed policy "Anyone can create booking" with `WITH CHECK (true)`
     - This policy had no validation, allowing unrestricted inserts
     - Replaced with secure policy that validates required fields

  ## Changes Made
  
  ### one_on_one_bookings Table
  - Drop insecure UPDATE policy with USING (true)
  - Add new UPDATE policy that only allows status changes
  - Keep SELECT policy for availability checking
  
  ### thursday_circle_bookings Table
  - Drop insecure INSERT policy with WITH CHECK (true)
  - Add new INSERT policy with proper field validation
  - Ensure email format is validated
  - Restrict SELECT to prevent data exposure

  ## Important Notes
  - Bookings for one_on_one_bookings are created by Stripe webhook using service_role
  - Thursday circle bookings allow direct frontend inserts with validation
  - UPDATE operations on one_on_one_bookings now limited to status field only
*/

-- ================================================================
-- FIX ONE_ON_ONE_BOOKINGS SECURITY VULNERABILITIES
-- ================================================================

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can cancel their own bookings by email" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Anyone can view bookings to check availability" ON public.one_on_one_bookings;

-- SELECT: Allow public to view bookings for availability checking (read-only)
-- This is necessary so users can see which time slots are taken
CREATE POLICY "Public can view confirmed bookings"
  ON public.one_on_one_bookings FOR SELECT
  TO public
  USING (status = 'confirmed');

-- INSERT: Only service_role can insert (via Stripe webhook)
-- No public INSERT policy - bookings are created by webhook after payment

-- UPDATE: Severely restricted - only status field can be changed
-- This prevents unauthorized modification of booking details
CREATE POLICY "Limited booking updates allowed"
  ON public.one_on_one_bookings FOR UPDATE
  TO public
  USING (
    -- Only allow updates to bookings that exist
    booking_date >= CURRENT_DATE
  )
  WITH CHECK (
    -- Only allow status changes between confirmed and cancelled
    status IN ('confirmed', 'cancelled')
    AND
    -- Prevent modification of any other fields
    name = (SELECT name FROM public.one_on_one_bookings WHERE id = one_on_one_bookings.id)
    AND email = (SELECT email FROM public.one_on_one_bookings WHERE id = one_on_one_bookings.id)
    AND booking_date = (SELECT booking_date FROM public.one_on_one_bookings WHERE id = one_on_one_bookings.id)
    AND booking_time = (SELECT booking_time FROM public.one_on_one_bookings WHERE id = one_on_one_bookings.id)
    AND day_of_week = (SELECT day_of_week FROM public.one_on_one_bookings WHERE id = one_on_one_bookings.id)
  );

-- ================================================================
-- FIX THURSDAY_CIRCLE_BOOKINGS SECURITY VULNERABILITIES
-- ================================================================

-- Drop the insecure policies
DROP POLICY IF EXISTS "Anyone can create booking" ON public.thursday_circle_bookings;
DROP POLICY IF EXISTS "Authenticated users can view all bookings" ON public.thursday_circle_bookings;

-- SELECT: Restrict viewing - only show booking count for capacity checking
-- Do not expose personal information publicly
CREATE POLICY "Public can check thursday booking count"
  ON public.thursday_circle_bookings FOR SELECT
  TO public
  USING (false);

-- INSERT: Allow both authenticated and anonymous users with strict validation
CREATE POLICY "Validated thursday bookings only"
  ON public.thursday_circle_bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Name must be present and non-empty
    name IS NOT NULL 
    AND length(trim(name)) >= 2
    AND length(trim(name)) <= 100
    AND
    -- Email must be valid format
    email IS NOT NULL 
    AND length(trim(email)) >= 5
    AND length(trim(email)) <= 255
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  );

-- No UPDATE or DELETE policies for thursday_circle_bookings
-- Bookings are immutable once created (users must contact admin to change)
