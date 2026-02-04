/*
  # Fix Bookings and Circle Registrations RLS Policies

  Updates RLS policies for bookings and circle_registrations tables to use 
  the optimized (select auth.uid()) pattern for better performance.
*/

-- ================================================================
-- FIX BOOKINGS TABLE RLS POLICIES
-- ================================================================

DROP POLICY IF EXISTS "Users can view own bookings" ON public.bookings;
CREATE POLICY "Users can view own bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own bookings" ON public.bookings;
CREATE POLICY "Users can insert own bookings"
  ON public.bookings FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own bookings" ON public.bookings;
CREATE POLICY "Users can update own bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ================================================================
-- FIX CIRCLE_REGISTRATIONS TABLE RLS POLICIES  
-- ================================================================

DROP POLICY IF EXISTS "Users can view own circle registrations" ON public.circle_registrations;
CREATE POLICY "Users can view own circle registrations"
  ON public.circle_registrations FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own circle registrations" ON public.circle_registrations;
CREATE POLICY "Users can insert own circle registrations"
  ON public.circle_registrations FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own circle registrations" ON public.circle_registrations;
CREATE POLICY "Users can update own circle registrations"
  ON public.circle_registrations FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ================================================================
-- ADD MISSING FOREIGN KEY INDEXES
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_bookings_user_id
  ON public.bookings(user_id);

CREATE INDEX IF NOT EXISTS idx_circle_registrations_user_id
  ON public.circle_registrations(user_id);
