/*
  # Fix RLS Performance and Security Issues

  ## Overview
  This migration optimizes Row Level Security (RLS) policies for better performance
  at scale and fixes a critical security vulnerability in the profiles table.

  ## Changes

  ### 1. RLS Performance Optimization
  Wraps `auth.uid()` with `(select auth.uid())` to prevent re-evaluation for each row.
  This significantly improves query performance at scale by materializing the auth
  check once per query instead of per row.

  Tables optimized:
  - `peer_group_enrollments` (3 policies)
  - `modality_matcher_results` (2 policies)
  - `journey` (3 policies)
  - `mood_entries` (4 policies)
  - `core_beliefs_assessments` (2 policies)
  - `profiles` (2 policies)

  ### 2. Security Fix
  Replaces the "always true" INSERT policy on profiles table with proper restriction.
  The previous policy allowed unrestricted inserts, which bypassed row-level security.
  New policy ensures users can only insert their own profile record.

  ## Impact
  - Improved query performance for all user data access
  - Fixed security vulnerability allowing unauthorized profile creation
  - No breaking changes to application code

  ## References
  - https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select
*/

-- ============================================================================
-- PEER GROUP ENROLLMENTS - Performance Optimization
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own enrollments" ON peer_group_enrollments;
CREATE POLICY "Users can view own enrollments"
  ON peer_group_enrollments FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own enrollments" ON peer_group_enrollments;
CREATE POLICY "Users can insert own enrollments"
  ON peer_group_enrollments FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own enrollments" ON peer_group_enrollments;
CREATE POLICY "Users can update own enrollments"
  ON peer_group_enrollments FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- MODALITY MATCHER RESULTS - Performance Optimization
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own modality results" ON modality_matcher_results;
CREATE POLICY "Users can view own modality results"
  ON modality_matcher_results FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own modality results" ON modality_matcher_results;
CREATE POLICY "Users can insert own modality results"
  ON modality_matcher_results FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- JOURNEY - Performance Optimization
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own journey" ON journey;
CREATE POLICY "Users can view own journey"
  ON journey FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own journey" ON journey;
CREATE POLICY "Users can insert own journey"
  ON journey FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own journey" ON journey;
CREATE POLICY "Users can update own journey"
  ON journey FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- MOOD ENTRIES - Performance Optimization
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own mood entries" ON mood_entries;
CREATE POLICY "Users can view own mood entries"
  ON mood_entries FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own mood entries" ON mood_entries;
CREATE POLICY "Users can insert own mood entries"
  ON mood_entries FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own mood entries" ON mood_entries;
CREATE POLICY "Users can update own mood entries"
  ON mood_entries FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own mood entries" ON mood_entries;
CREATE POLICY "Users can delete own mood entries"
  ON mood_entries FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- CORE BELIEFS ASSESSMENTS - Performance Optimization
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own assessments" ON core_beliefs_assessments;
CREATE POLICY "Users can view own assessments"
  ON core_beliefs_assessments FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own assessments" ON core_beliefs_assessments;
CREATE POLICY "Users can insert own assessments"
  ON core_beliefs_assessments FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- PROFILES - Performance Optimization + Security Fix
-- ============================================================================

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'admin'
  ));

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- SECURITY FIX: Replace "always true" policy with proper restriction
DROP POLICY IF EXISTS "System can insert profiles" ON profiles;
CREATE POLICY "System can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Add comments documenting the optimization
COMMENT ON POLICY "Users can view own enrollments" ON peer_group_enrollments IS 'Optimized with (select auth.uid()) for performance at scale';
COMMENT ON POLICY "Users can view own modality results" ON modality_matcher_results IS 'Optimized with (select auth.uid()) for performance at scale';
COMMENT ON POLICY "Users can view own journey" ON journey IS 'Optimized with (select auth.uid()) for performance at scale';
COMMENT ON POLICY "Users can view own mood entries" ON mood_entries IS 'Optimized with (select auth.uid()) for performance at scale';
COMMENT ON POLICY "Users can view own assessments" ON core_beliefs_assessments IS 'Optimized with (select auth.uid()) for performance at scale';
COMMENT ON POLICY "Users can read own profile" ON profiles IS 'Optimized with (select auth.uid()) for performance at scale';
COMMENT ON POLICY "System can insert profiles" ON profiles IS 'Fixed security vulnerability - users can only insert their own profile';
