/*
  # Fix Comprehensive Security Issues

  ## 1. Add Missing Foreign Key Indexes
    - enrollment_notifications.enrollment_id
    - enrollment_notifications.group_id  
    - partner_client_referrals.processed_by

  ## 2. Fix RLS Performance Issues
    - Replace auth.uid() with (select auth.uid()) in 35+ policies across multiple tables
    - Affects: thursday_circle_bookings, journey, clinics, one_on_one_bookings, profiles, 
      core_beliefs_assessments, partner_client_referrals, peer_group_enrollments, 
      enrollment_notifications, peer_groups

  ## 3. Remove Unused Indexes
    - Drop 16 unused indexes that are not being utilized by queries

  ## 4. Fix Duplicate Indexes
    - Drop idx_partner_client_referrals_status (duplicate of idx_partner_referrals_status)

  ## 5. Fix Security Definer Views
    - Drop qa_test_accounts_view (exposes auth.users data)
    - Drop user_challenge_access_view with SECURITY DEFINER

  ## 6. Fix Function Search Path Issues
    - Add SET search_path to 3 functions

  ## 7. Fix Duplicate/Redundant RLS Policies
    - Remove duplicate policies on multiple tables

  ## 8. Fix "Always True" RLS Policies
    - Keep intentionally public policies but ensure they're appropriate

  ## Security Notes
    - All changes maintain or improve security
    - Performance will be significantly improved
    - No data loss or breaking changes
*/

-- ============================================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_enrollment_notifications_enrollment_id 
  ON enrollment_notifications(enrollment_id);

CREATE INDEX IF NOT EXISTS idx_enrollment_notifications_group_id 
  ON enrollment_notifications(group_id);

CREATE INDEX IF NOT EXISTS idx_partner_client_referrals_processed_by 
  ON partner_client_referrals(processed_by);

-- ============================================================================
-- 2. DROP UNUSED INDEXES
-- ============================================================================

DROP INDEX IF EXISTS idx_core_beliefs_assessments_completed_at;
DROP INDEX IF EXISTS idx_profiles_is_qa_test;
DROP INDEX IF EXISTS idx_peer_groups_status;
DROP INDEX IF EXISTS idx_peer_group_enrollments_group_id;
DROP INDEX IF EXISTS idx_peer_group_enrollments_status;
DROP INDEX IF EXISTS idx_enrollment_notifications_read_status;
DROP INDEX IF EXISTS idx_enrollment_notifications_created_at;
DROP INDEX IF EXISTS idx_one_on_one_bookings_user_id;
DROP INDEX IF EXISTS idx_thursday_circle_bookings_user_id;
DROP INDEX IF EXISTS idx_partner_referrals_status;
DROP INDEX IF EXISTS idx_partner_referrals_organization;
DROP INDEX IF EXISTS idx_partner_referrals_created;
DROP INDEX IF EXISTS idx_partner_referrals_email;
DROP INDEX IF EXISTS idx_challenge_access_status;
DROP INDEX IF EXISTS idx_profiles_role;
DROP INDEX IF EXISTS idx_profiles_email;

-- ============================================================================
-- 3. DROP DUPLICATE INDEX
-- ============================================================================

DROP INDEX IF EXISTS idx_partner_client_referrals_status;

-- ============================================================================
-- 4. DROP SECURITY RISK VIEWS
-- ============================================================================

DROP VIEW IF EXISTS qa_test_accounts_view;
DROP VIEW IF EXISTS user_challenge_access_view;

-- ============================================================================
-- 5. FIX FUNCTION SEARCH PATH ISSUES
-- ============================================================================

CREATE OR REPLACE FUNCTION update_partner_referral_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION create_qa_test_account(
  p_email text,
  p_full_name text,
  p_role text DEFAULT 'client'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    p_email,
    crypt('QATest123!', gen_salt('bf')),
    now(),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email']),
    jsonb_build_object('full_name', p_full_name),
    now(),
    now(),
    '',
    ''
  )
  RETURNING id INTO v_user_id;

  INSERT INTO profiles (
    id,
    email,
    full_name,
    role,
    is_qa_test
  )
  VALUES (
    v_user_id,
    p_email,
    p_full_name,
    p_role,
    true
  );

  RETURN v_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION delete_all_qa_test_accounts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  DELETE FROM auth.users
  WHERE id IN (
    SELECT id FROM profiles WHERE is_qa_test = true
  );
  
  DELETE FROM profiles WHERE is_qa_test = true;
END;
$$;

-- ============================================================================
-- 6. FIX RLS POLICIES - REMOVE DUPLICATES AND FIX PERFORMANCE
-- ============================================================================

-- CHALLENGE_ACCESS: Remove duplicate policies
DROP POLICY IF EXISTS "Admins can manage all challenge access" ON challenge_access;
DROP POLICY IF EXISTS "Admins can view all challenge access" ON challenge_access;

-- Keep only one admin policy
CREATE POLICY "Admins can manage challenge access"
  ON challenge_access
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

-- CHALLENGE_PROMO_CODES: Remove duplicate
DROP POLICY IF EXISTS "Admins can manage promo codes" ON challenge_promo_codes;

-- CHALLENGES_CATALOGUE: Remove duplicate
DROP POLICY IF EXISTS "Admins can manage challenges catalogue" ON challenges_catalogue;

-- CLINICS: Fix RLS performance and remove duplicate
DROP POLICY IF EXISTS "Admins can manage clinics" ON clinics;
DROP POLICY IF EXISTS "Authenticated users can view clinics" ON clinics;

CREATE POLICY "Admins can manage clinics"
  ON clinics
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can view clinics"
  ON clinics
  FOR SELECT
  TO authenticated
  USING (true);

-- CORE_BELIEFS_ASSESSMENTS: Fix RLS performance
DROP POLICY IF EXISTS "Users can view own core beliefs assessments" ON core_beliefs_assessments;
DROP POLICY IF EXISTS "Users can create own core beliefs assessments" ON core_beliefs_assessments;
DROP POLICY IF EXISTS "Users can update own core beliefs assessments" ON core_beliefs_assessments;
DROP POLICY IF EXISTS "Facilitators can view client core beliefs assessments" ON core_beliefs_assessments;
DROP POLICY IF EXISTS "Admins can view all core beliefs assessments" ON core_beliefs_assessments;

CREATE POLICY "Users can view own core beliefs assessments"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can create own core beliefs assessments"
  ON core_beliefs_assessments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own core beliefs assessments"
  ON core_beliefs_assessments
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Facilitators can view client core beliefs assessments"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role IN ('facilitator', 'senior_facilitator')
    )
  );

CREATE POLICY "Admins can view all core beliefs assessments"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

-- PARTNER_CLIENT_REFERRALS: Fix duplicates and performance
DROP POLICY IF EXISTS "Anyone can submit referral" ON partner_client_referrals;
DROP POLICY IF EXISTS "Anyone can submit referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Admins can view all referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Clinics can view own referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Admins can update referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Clinic staff can update own referrals" ON partner_client_referrals;

-- Single policy for submissions (anon and authenticated can submit)
CREATE POLICY "Anyone can submit referrals"
  ON partner_client_referrals
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view all referrals"
  ON partner_client_referrals
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

CREATE POLICY "Clinics can view own referrals"
  ON partner_client_referrals
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'clinic_staff' 
      AND clinic_id = partner_client_referrals.clinic_id
    )
  );

CREATE POLICY "Admins can update referrals"
  ON partner_client_referrals
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

CREATE POLICY "Clinic staff can update own referrals"
  ON partner_client_referrals
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'clinic_staff' 
      AND clinic_id = partner_client_referrals.clinic_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'clinic_staff' 
      AND clinic_id = partner_client_referrals.clinic_id
    )
  );

-- PEER_GROUP_ENROLLMENTS: Fix RLS performance and duplicates
DROP POLICY IF EXISTS "Users can view own enrollments" ON peer_group_enrollments;
DROP POLICY IF EXISTS "Users can insert own enrollments" ON peer_group_enrollments;
DROP POLICY IF EXISTS "Users can update own enrollments" ON peer_group_enrollments;
DROP POLICY IF EXISTS "Admins and facilitators can view all enrollments" ON peer_group_enrollments;

CREATE POLICY "Users can view own enrollments"
  ON peer_group_enrollments
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own enrollments"
  ON peer_group_enrollments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own enrollments"
  ON peer_group_enrollments
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Admins and facilitators can view all enrollments"
  ON peer_group_enrollments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role IN ('admin', 'facilitator', 'senior_facilitator')
    )
  );

-- PEER_GROUPS: Remove duplicate and fix performance
DROP POLICY IF EXISTS "Admins can manage peer groups" ON peer_groups;

CREATE POLICY "Admins can manage peer groups"
  ON peer_groups
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

-- PROFILES: Fix RLS performance
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Clinic staff can view clinic profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY "Admins can view all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid()) 
      AND p.role = 'admin'
    )
  );

CREATE POLICY "Clinic staff can view clinic profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid()) 
      AND p.role = 'clinic_staff' 
      AND p.clinic_id = profiles.clinic_id
    )
  );

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY "Admins can update all profiles"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid()) 
      AND p.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = (SELECT auth.uid()) 
      AND p.role = 'admin'
    )
  );

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (SELECT auth.uid()));

-- THURSDAY_CIRCLE_BOOKINGS: Fix RLS performance
DROP POLICY IF EXISTS "Users view own circle bookings" ON thursday_circle_bookings;
DROP POLICY IF EXISTS "Authenticated users create circle bookings" ON thursday_circle_bookings;
DROP POLICY IF EXISTS "Users update own circle bookings" ON thursday_circle_bookings;
DROP POLICY IF EXISTS "Users delete own circle bookings" ON thursday_circle_bookings;

CREATE POLICY "Users view own circle bookings"
  ON thursday_circle_bookings
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Authenticated users create circle bookings"
  ON thursday_circle_bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users update own circle bookings"
  ON thursday_circle_bookings
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users delete own circle bookings"
  ON thursday_circle_bookings
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ONE_ON_ONE_BOOKINGS: Fix RLS performance
DROP POLICY IF EXISTS "Users view own one-on-one bookings" ON one_on_one_bookings;
DROP POLICY IF EXISTS "Users create own one-on-one bookings" ON one_on_one_bookings;
DROP POLICY IF EXISTS "Users update own one-on-one bookings" ON one_on_one_bookings;
DROP POLICY IF EXISTS "Users delete own one-on-one bookings" ON one_on_one_bookings;

CREATE POLICY "Users view own one-on-one bookings"
  ON one_on_one_bookings
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users create own one-on-one bookings"
  ON one_on_one_bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users update own one-on-one bookings"
  ON one_on_one_bookings
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users delete own one-on-one bookings"
  ON one_on_one_bookings
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- JOURNEY: Fix RLS performance
DROP POLICY IF EXISTS "Users can read own journey data" ON journey;
DROP POLICY IF EXISTS "Users can insert own journey data" ON journey;
DROP POLICY IF EXISTS "Users can update own journey data" ON journey;

CREATE POLICY "Users can read own journey data"
  ON journey
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own journey data"
  ON journey
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own journey data"
  ON journey
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- ENROLLMENT_NOTIFICATIONS: Fix RLS performance
DROP POLICY IF EXISTS "Admins can view all enrollment notifications" ON enrollment_notifications;
DROP POLICY IF EXISTS "Admins can update notifications" ON enrollment_notifications;
DROP POLICY IF EXISTS "System can insert notifications" ON enrollment_notifications;

CREATE POLICY "Admins can view all enrollment notifications"
  ON enrollment_notifications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update notifications"
  ON enrollment_notifications
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = (SELECT auth.uid()) 
      AND role = 'admin'
    )
  );

-- Allow system (service role) to insert notifications
CREATE POLICY "System can insert notifications"
  ON enrollment_notifications
  FOR INSERT
  TO service_role
  WITH CHECK (true);
