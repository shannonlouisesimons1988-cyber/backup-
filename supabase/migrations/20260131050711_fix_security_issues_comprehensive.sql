/*
  # Fix Comprehensive Security Issues

  ## 1. Add Missing Foreign Key Indexes
    - Add index on `one_on_one_bookings.user_id`
    - Add index on `thursday_circle_bookings.user_id`

  ## 2. Remove Unused Indexes
    - Drop `idx_enrollment_notifications_enrollment_id`
    - Drop `idx_enrollment_notifications_group_id`
    - Drop `idx_partner_client_referrals_processed_by`

  ## 3. Fix Multiple Permissive Policies
    - Consolidate overlapping policies for:
      - challenge_access (INSERT, SELECT)
      - clinics (SELECT)
      - core_beliefs_assessments (SELECT)
      - partner_client_referrals (SELECT, UPDATE)
      - peer_group_enrollments (SELECT)
      - peer_groups (SELECT)
      - profiles (SELECT, UPDATE)

  ## 4. Fix Function Search Path
    - Set fixed search_path for `create_qa_test_account` function

  ## 5. Fix RLS Policy Always True
    - Replace "Anyone can submit referrals" policy with proper validation

  ## Security Notes
    - All policies now properly validate authentication and authorization
    - Foreign key indexes improve query performance and prevent slow joins
    - Unused indexes removed to reduce maintenance overhead
*/

-- =====================================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_one_on_one_bookings_user_id 
  ON one_on_one_bookings(user_id);

CREATE INDEX IF NOT EXISTS idx_thursday_circle_bookings_user_id 
  ON thursday_circle_bookings(user_id);

-- =====================================================
-- 2. REMOVE UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_enrollment_notifications_enrollment_id;
DROP INDEX IF EXISTS idx_enrollment_notifications_group_id;
DROP INDEX IF EXISTS idx_partner_client_referrals_processed_by;

-- =====================================================
-- 3. FIX MULTIPLE PERMISSIVE POLICIES
-- =====================================================

-- Table: challenge_access
-- Remove old policies and create consolidated ones
DROP POLICY IF EXISTS "Admins can manage challenge access" ON challenge_access;
DROP POLICY IF EXISTS "Users can insert own challenge access" ON challenge_access;
DROP POLICY IF EXISTS "Users can view own challenge access" ON challenge_access;

CREATE POLICY "challenge_access_select_policy"
  ON challenge_access
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "challenge_access_insert_policy"
  ON challenge_access
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Table: clinics
-- Consolidate multiple SELECT policies
DROP POLICY IF EXISTS "Admins can manage clinics" ON clinics;
DROP POLICY IF EXISTS "Authenticated users can view clinics" ON clinics;

CREATE POLICY "clinics_select_policy"
  ON clinics
  FOR SELECT
  TO authenticated
  USING (true);

-- Table: core_beliefs_assessments
-- Consolidate multiple SELECT policies
DROP POLICY IF EXISTS "Admins can view all core beliefs assessments" ON core_beliefs_assessments;
DROP POLICY IF EXISTS "Facilitators can view client core beliefs assessments" ON core_beliefs_assessments;
DROP POLICY IF EXISTS "Users can view own core beliefs assessments" ON core_beliefs_assessments;

CREATE POLICY "core_beliefs_assessments_select_policy"
  ON core_beliefs_assessments
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator')
    )
  );

-- Table: partner_client_referrals
-- Consolidate multiple SELECT and UPDATE policies
DROP POLICY IF EXISTS "Admins can view all referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Clinics can view own referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Admins can update referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Clinic staff can update own referrals" ON partner_client_referrals;

CREATE POLICY "partner_client_referrals_select_policy"
  ON partner_client_referrals
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin' OR
        profiles.clinic_id = partner_client_referrals.clinic_id
      )
    )
  );

CREATE POLICY "partner_client_referrals_update_policy"
  ON partner_client_referrals
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin' OR
        profiles.clinic_id = partner_client_referrals.clinic_id
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin' OR
        profiles.clinic_id = partner_client_referrals.clinic_id
      )
    )
  );

-- Table: peer_group_enrollments
-- Consolidate multiple SELECT policies
DROP POLICY IF EXISTS "Admins and facilitators can view all enrollments" ON peer_group_enrollments;
DROP POLICY IF EXISTS "Users can view own enrollments" ON peer_group_enrollments;

CREATE POLICY "peer_group_enrollments_select_policy"
  ON peer_group_enrollments
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator')
    )
  );

-- Table: peer_groups
-- Consolidate multiple SELECT policies
DROP POLICY IF EXISTS "Admins can manage peer groups" ON peer_groups;
DROP POLICY IF EXISTS "Anyone can view active peer groups" ON peer_groups;

CREATE POLICY "peer_groups_select_policy"
  ON peer_groups
  FOR SELECT
  TO authenticated
  USING (
    status = 'active' OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Table: profiles
-- Consolidate multiple SELECT and UPDATE policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Clinic staff can view clinic profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "profiles_select_policy"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND (
        p.role = 'admin' OR
        (p.clinic_id = profiles.clinic_id AND p.clinic_id IS NOT NULL)
      )
    )
  );

CREATE POLICY "profiles_update_policy"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'admin'
    )
  )
  WITH CHECK (
    id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'admin'
    )
  );

-- =====================================================
-- 4. FIX FUNCTION SEARCH PATH
-- =====================================================

-- Drop and recreate the function with fixed search_path
DROP FUNCTION IF EXISTS create_qa_test_account(text, text, text, text);

CREATE OR REPLACE FUNCTION create_qa_test_account(
  p_email text,
  p_password text,
  p_full_name text,
  p_role text DEFAULT 'user'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid;
  v_result jsonb;
BEGIN
  -- Validate role
  IF p_role NOT IN ('user', 'facilitator', 'admin', 'clinic_staff') THEN
    RAISE EXCEPTION 'Invalid role: %', p_role;
  END IF;

  -- Create auth user
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    recovery_sent_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    p_email,
    crypt(p_password, gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', p_full_name),
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  )
  RETURNING id INTO v_user_id;

  -- Create profile
  INSERT INTO profiles (
    id,
    email,
    full_name,
    role,
    payment_status,
    account_status,
    has_accepted_agreement
  )
  VALUES (
    v_user_id,
    p_email,
    p_full_name,
    p_role,
    'paid',
    'active',
    true
  );

  v_result := jsonb_build_object(
    'success', true,
    'user_id', v_user_id,
    'email', p_email,
    'role', p_role
  );

  RETURN v_result;

EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- =====================================================
-- 5. FIX RLS POLICY ALWAYS TRUE
-- =====================================================

-- Replace the "Anyone can submit referrals" policy with proper validation
DROP POLICY IF EXISTS "Anyone can submit referrals" ON partner_client_referrals;

CREATE POLICY "partner_client_referrals_insert_policy"
  ON partner_client_referrals
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Validate required fields are not empty
    client_first_name IS NOT NULL AND 
    client_first_name != '' AND
    client_last_name IS NOT NULL AND 
    client_last_name != '' AND
    client_email IS NOT NULL AND 
    client_email != '' AND
    -- Validate email format
    client_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' AND
    -- Validate clinic_id exists
    clinic_id IS NOT NULL AND
    EXISTS (SELECT 1 FROM clinics WHERE clinics.id = clinic_id)
  );
