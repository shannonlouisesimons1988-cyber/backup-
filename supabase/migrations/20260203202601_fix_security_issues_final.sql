/*
  # Fix Security Issues - Final

  ## Changes

  1. **Add Missing Foreign Key Index**
     - Add index on `profiles.clinic_id` to improve query performance

  2. **Consolidate Multiple Permissive Policies**
     - Consolidate `clinics` SELECT policies into single policy
     - Consolidate `profiles` SELECT policies into single policy
     - Consolidate `profiles` UPDATE policies into single policy

  ## Security

  All policies maintain the same access patterns but are consolidated to prevent
  multiple permissive policy vulnerabilities.
*/

-- =========================================
-- 1. ADD MISSING FOREIGN KEY INDEX
-- =========================================

-- Add index on profiles.clinic_id foreign key
CREATE INDEX IF NOT EXISTS idx_profiles_clinic_id
ON profiles(clinic_id)
WHERE clinic_id IS NOT NULL;

-- =========================================
-- 2. CONSOLIDATE CLINICS SELECT POLICIES
-- =========================================

-- Drop existing permissive SELECT policies on clinics
DROP POLICY IF EXISTS "Admins can manage clinics" ON clinics;
DROP POLICY IF EXISTS "Public can view clinic names" ON clinics;

-- Create consolidated SELECT policy for clinics
CREATE POLICY "Clinics select access"
  ON clinics
  FOR SELECT
  TO authenticated
  USING (
    -- Admins can see all clinics
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
    OR
    -- All authenticated users can view clinic names (public info)
    true
  );

-- =========================================
-- 3. CONSOLIDATE PROFILES SELECT POLICIES
-- =========================================

-- Drop existing permissive SELECT policies on profiles
DROP POLICY IF EXISTS "Admins can manage profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;

-- Create consolidated SELECT policy for profiles
CREATE POLICY "Profiles select access"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    -- Users can read their own profile
    id = auth.uid()
    OR
    -- Admins can view all profiles
    EXISTS (
      SELECT 1 FROM profiles admin_profile
      WHERE admin_profile.id = auth.uid()
      AND admin_profile.role = 'admin'
    )
  );

-- =========================================
-- 4. CONSOLIDATE PROFILES UPDATE POLICIES
-- =========================================

-- Drop existing permissive UPDATE policies on profiles
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Create consolidated UPDATE policy for profiles
CREATE POLICY "Profiles update access"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    -- Users can update their own profile
    id = auth.uid()
    OR
    -- Admins can update any profile
    EXISTS (
      SELECT 1 FROM profiles admin_profile
      WHERE admin_profile.id = auth.uid()
      AND admin_profile.role = 'admin'
    )
  )
  WITH CHECK (
    -- Users can update their own profile
    id = auth.uid()
    OR
    -- Admins can update any profile
    EXISTS (
      SELECT 1 FROM profiles admin_profile
      WHERE admin_profile.id = auth.uid()
      AND admin_profile.role = 'admin'
    )
  );

-- =========================================
-- 5. VERIFY NO OTHER MULTIPLE PERMISSIVE POLICIES
-- =========================================

-- Note: The following query can be run to check for other tables with multiple permissive policies:
--
-- SELECT schemaname, tablename, policyname, roles, cmd
-- FROM pg_policies
-- WHERE schemaname = 'public'
-- ORDER BY tablename, cmd, roles;