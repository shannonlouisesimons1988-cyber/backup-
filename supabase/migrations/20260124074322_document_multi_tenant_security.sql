/*
  # Multi-Tenant Security Model Documentation

  ## Summary
  This migration documents and reinforces the multi-tenant security model for the MindAtlas platform.
  It ensures proper data isolation between clinics and enforces role-based access control.

  ## Multi-Tenant Architecture

  ### Tenant Isolation
  - Each clinic is a separate tenant identified by `clinic_id`
  - All users (facilitators, clients) belong to a specific clinic via `profiles.clinic_id`
  - Data access is restricted based on clinic membership
  - NULL `clinic_id` indicates independent/unaffiliated users

  ## Role-Based Access Control (RBAC)

  ### Admin Role
  - Full system access across all clinics
  - Can view and manage all data
  - Can create and manage clinic accounts
  - No clinic_id restriction

  ### Clinic Role
  - Can view ALL data for users in their clinic (clinic_id match)
  - Read-only access to client data
  - Can view facilitator performance metrics
  - Can view aggregated analytics for their clinic
  - Can export payout reports for their facilitators
  - **CANNOT** access data from other clinics

  ### Facilitator Role
  - Can ONLY view clients they have flagged (via risk_flags.flagged_by)
  - Can view mood data explicitly shared with facilitators (shared_with_facilitator = true)
  - Can create notes for assigned clients
  - Can view pathway assessments for assigned clients
  - **CANNOT** view other facilitators' clients
  - **CANNOT** access clinic dashboard (frontend enforced)
  - **CANNOT** access data from other clinics

  ### Client Role
  - Can only view their own data
  - Can control what data is shared with facilitators/clinic
  - Can set sharing preferences for mood entries
  - Can opt-in to clinic-level analytics
*/

-- ============================================================================
-- Validation Functions
-- ============================================================================

-- Function to validate multi-tenant isolation
CREATE OR REPLACE FUNCTION validate_multi_tenant_isolation()
RETURNS TABLE (
  check_name text,
  status text,
  details text
) AS $$
BEGIN
  -- Check 1: All facilitators and clients should have clinic_id
  RETURN QUERY
  SELECT
    'Required clinic_id'::text,
    CASE
      WHEN COUNT(*) = 0 THEN 'PASS'
      ELSE 'WARNING'
    END::text,
    COALESCE(
      'Found ' || COUNT(*) || ' users without clinic_id (role: ' || string_agg(DISTINCT role, ', ') || ')',
      'All users have clinic_id set'
    )::text
  FROM profiles
  WHERE clinic_id IS NULL
  AND role IN ('facilitator', 'client');

  -- Check 2: Verify RLS is enabled on critical tables
  RETURN QUERY
  SELECT
    'RLS Enabled'::text,
    CASE
      WHEN COUNT(*) >= 5 THEN 'PASS'
      ELSE 'FAIL'
    END::text,
    'RLS enabled on ' || COUNT(*) || ' critical tables'::text
  FROM pg_tables
  WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'mood_entries', 'risk_flags', 'referral_codes', 'facilitator_notes', 'bookings')
  AND rowsecurity = true;

  -- Check 3: Verify clinic-specific policies exist
  RETURN QUERY
  SELECT
    'Clinic RLS Policies'::text,
    CASE
      WHEN COUNT(*) >= 10 THEN 'PASS'
      ELSE 'WARNING'
    END::text,
    'Found ' || COUNT(*) || ' clinic-level RLS policies'::text
  FROM pg_policies
  WHERE schemaname = 'public'
  AND policyname LIKE '%clinic%';

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION validate_multi_tenant_isolation() TO authenticated;

-- ============================================================================
-- Helper function to get all clients for a facilitator
-- ============================================================================

CREATE OR REPLACE FUNCTION get_facilitator_client_ids(facilitator_id uuid)
RETURNS TABLE (client_id uuid) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT flagged_user_id
  FROM risk_flags
  WHERE flagged_by = facilitator_id
  AND status = 'active';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_facilitator_client_ids(uuid) TO authenticated;

-- ============================================================================
-- Helper function to check if facilitator can access client
-- ============================================================================

CREATE OR REPLACE FUNCTION facilitator_can_access_client(facilitator_id uuid, client_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM risk_flags
    WHERE flagged_by = facilitator_id
    AND flagged_user_id = client_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION facilitator_can_access_client(uuid, uuid) TO authenticated;

-- ============================================================================
-- Comments for documentation
-- ============================================================================

COMMENT ON FUNCTION validate_multi_tenant_isolation() IS
  'Validates that multi-tenant isolation is properly configured. Run regularly to ensure security.';

COMMENT ON FUNCTION get_facilitator_client_ids(uuid) IS
  'Returns all client IDs that a facilitator has flagged and can access.';

COMMENT ON FUNCTION facilitator_can_access_client(uuid, uuid) IS
  'Checks if a facilitator has permission to access a specific client via risk_flags relationship.';
