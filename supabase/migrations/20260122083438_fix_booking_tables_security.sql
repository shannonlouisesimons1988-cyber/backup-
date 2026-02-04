/*
  # Fix Booking Tables Security

  This migration addresses the critical security bypass in booking tables:

  ## Security Issues Fixed
  - Removes unrestricted INSERT policy on thursday_circle_bookings
  - Adds user_id columns to both booking tables
  - Adds proper RLS policies requiring authentication
  - Adds missing foreign key indexes

  ## Changes
  1. Add user_id column to thursday_circle_bookings
  2. Add user_id column to one_on_one_bookings
  3. Update all RLS policies to use (select auth.uid()) pattern
  4. Remove insecure "Anyone can create booking" policy
  5. Add foreign key indexes
*/

-- ================================================================
-- ADD USER_ID COLUMNS TO BOOKING TABLES
-- ================================================================

-- Add user_id to thursday_circle_bookings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'thursday_circle_bookings' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE public.thursday_circle_bookings
      ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add user_id to one_on_one_bookings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'one_on_one_bookings' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE public.one_on_one_bookings
      ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- ================================================================
-- ADD FOREIGN KEY INDEXES
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_thursday_circle_bookings_user_id 
  ON public.thursday_circle_bookings(user_id);

CREATE INDEX IF NOT EXISTS idx_one_on_one_bookings_user_id 
  ON public.one_on_one_bookings(user_id);

-- ================================================================
-- FIX THURSDAY_CIRCLE_BOOKINGS RLS POLICIES
-- ================================================================

-- Drop all existing policies
DROP POLICY IF EXISTS "Anyone can create booking" ON public.thursday_circle_bookings;
DROP POLICY IF EXISTS "Users can view own circle bookings" ON public.thursday_circle_bookings;
DROP POLICY IF EXISTS "Staff can view all circle bookings" ON public.thursday_circle_bookings;

-- Create secure policies
CREATE POLICY "Users can view own circle bookings"
  ON public.thursday_circle_bookings FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Staff can view all circle bookings"
  ON public.thursday_circle_bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (select auth.uid()) 
      AND role IN ('admin', 'facilitator', 'clinic')
    )
  );

-- SECURE: Require authentication and validate user_id
CREATE POLICY "Users can create own circle bookings"
  ON public.thursday_circle_bookings FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own circle bookings"
  ON public.thursday_circle_bookings FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ================================================================
-- FIX ONE_ON_ONE_BOOKINGS RLS POLICIES
-- ================================================================

-- Drop insecure policies
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Users can view own bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Users can create own bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Users can update own bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Admins can view all bookings" ON public.one_on_one_bookings;
DROP POLICY IF EXISTS "Admins can manage all bookings" ON public.one_on_one_bookings;

-- Create secure policies
CREATE POLICY "Users can view own bookings"
  ON public.one_on_one_bookings FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can create own bookings"
  ON public.one_on_one_bookings FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own bookings"
  ON public.one_on_one_bookings FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all bookings"
  ON public.one_on_one_bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (select auth.uid()) AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage all bookings"
  ON public.one_on_one_bookings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (select auth.uid()) AND role = 'admin'
    )
  );
