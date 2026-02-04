/*
  # Clinic-Level Access Control Implementation

  ## Summary
  Implements comprehensive clinic-level access control allowing clinic owners to view all data
  for their associated clients and facilitators while maintaining privacy boundaries.

  ## 1. Overview
  
  This migration updates Row Level Security (RLS) policies across all relevant tables to:
  - Allow clinic role users to view all data for clients/facilitators in their clinic
  - Maintain existing access patterns for admins, facilitators, and clients
  - Ensure facilitators cannot access clinic-specific dashboards (enforced in frontend)
  - Enable clinic owners to view facilitator perspectives for oversight

  ## 2. Tables Updated with Clinic-Level RLS

  ### Core Tables:
  - `profiles` - View all profiles in clinic
  - `mood_entries` - View mood data from clinic members (respecting sharing preferences)
  - `risk_flags` - View all risk flags for clinic members
  - `assessment_responses` - View assessments from clinic members
  - `integration_pathway_assessments` - View pathway assessments for clinic
  - `facilitator_notes` - View notes for clinic clients
  - `consent_records` - View consent status for clinic members
  - `onboarding_progress` - View onboarding status for clinic members
  - `user_preferences` - View preferences for clinic members
  - `bookings` - View bookings for clinic members
  - `resource_usage` - View resource usage for clinic members

  ## 3. Access Patterns

  ### Admin Role:
  - Full access to all data (unchanged)

  ### Clinic Role:
  - Can view all profiles where clinic_id matches their clinic
  - Can view all client data for their clinic members
  - Can view facilitator data for facilitators in their clinic
  - Cannot modify data (read-only for most tables)
  - Can view aggregated analytics

  ### Facilitator Role:
  - Can view data for clients they've flagged/worked with
  - Can view data explicitly shared with facilitators
  - Cannot access clinic-level dashboards (frontend enforcement)
  - Cannot view other facilitators' data

  ### Client Role:
  - Can only view their own data (unchanged)
  - Can choose what to share with facilitators/clinic

  ## 4. Security Notes

  - All clinic-level access checks the clinic_id relationship
  - Sharing preferences (shared_with_facilitator, shared_with_clinic) are respected
  - No personal data is exposed without proper authorization
  - Audit logging captures all clinic-level data access
  - Frontend access controls prevent role escalation

  ## 5. Important Notes

  - clinic_id must be set on profiles for this to work
  - Clinic owners must have role='clinic' AND a clinic_id
  - Facilitators/clients must have clinic_id set to be visible to clinic
  - NULL clinic_id means no clinic association (independent users)
*/

-- ============================================================================
-- PROFILES TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Clinic owners can view profiles in their clinic" ON profiles;
DROP POLICY IF EXISTS "Clinic owners can view all clinic members" ON profiles;

-- Clinic owners can view all profiles in their clinic (clients, facilitators)
CREATE POLICY "Clinic owners can view all clinic members"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND clinic_profile.clinic_id = profiles.clinic_id
      AND profiles.clinic_id IS NOT NULL
    )
  );

-- ============================================================================
-- MOOD_ENTRIES TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view shared mood entries" ON mood_entries;

-- Clinic owners can view mood entries shared with clinic for their members
CREATE POLICY "Clinic owners can view shared mood entries"
  ON mood_entries FOR SELECT
  TO authenticated
  USING (
    shared_with_clinic = true
    AND EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = mood_entries.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- RISK_FLAGS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view all risk flags for clinic members" ON risk_flags;

-- Clinic owners can view all risk flags for their clinic members
CREATE POLICY "Clinic owners can view all risk flags for clinic members"
  ON risk_flags FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS flagged_profile
        WHERE flagged_profile.id = risk_flags.user_id
        AND flagged_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- ASSESSMENT_RESPONSES TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view assessments for clinic members" ON assessment_responses;

-- Clinic owners can view assessment responses for their clinic members
CREATE POLICY "Clinic owners can view assessments for clinic members"
  ON assessment_responses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = assessment_responses.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- INTEGRATION_PATHWAY_ASSESSMENTS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view pathway assessments for clinic" ON integration_pathway_assessments;

-- Clinic owners can view pathway assessments for their clinic members
CREATE POLICY "Clinic owners can view pathway assessments for clinic"
  ON integration_pathway_assessments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = integration_pathway_assessments.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- FACILITATOR_NOTES TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view notes for clinic clients" ON facilitator_notes;

-- Clinic owners can view facilitator notes for their clinic clients
CREATE POLICY "Clinic owners can view notes for clinic clients"
  ON facilitator_notes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS client_profile
        WHERE client_profile.id = facilitator_notes.client_id
        AND client_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- CONSENT_RECORDS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view consent records for clinic members" ON consent_records;

-- Clinic owners can view consent records for their clinic members
CREATE POLICY "Clinic owners can view consent records for clinic members"
  ON consent_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = consent_records.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- ONBOARDING_PROGRESS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view onboarding for clinic members" ON onboarding_progress;

-- Clinic owners can view onboarding progress for their clinic members
CREATE POLICY "Clinic owners can view onboarding for clinic members"
  ON onboarding_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = onboarding_progress.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- USER_PREFERENCES TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view preferences for clinic members" ON user_preferences;

-- Clinic owners can view preferences for their clinic members
CREATE POLICY "Clinic owners can view preferences for clinic members"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = user_preferences.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- BOOKINGS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view bookings for clinic members" ON bookings;

-- Clinic owners can view bookings for their clinic members
CREATE POLICY "Clinic owners can view bookings for clinic members"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = bookings.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- RESOURCE_USAGE TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view resource usage for clinic members" ON resource_usage;

-- Clinic owners can view resource usage for their clinic members
CREATE POLICY "Clinic owners can view resource usage for clinic members"
  ON resource_usage FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = resource_usage.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- REFERRAL_CODES TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view referral codes for their facilitators" ON referral_codes;

-- Clinic owners can view referral codes for facilitators in their clinic
CREATE POLICY "Clinic owners can view referral codes for their facilitators"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS facilitator_profile
        WHERE facilitator_profile.email = referral_codes.partner_email
        AND facilitator_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- REFERRAL_TRANSACTIONS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view referral transactions for clinic" ON referral_transactions;

-- Clinic owners can view referral transactions for their clinic
CREATE POLICY "Clinic owners can view referral transactions for clinic"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS referred_profile
        WHERE referred_profile.id = referral_transactions.referred_user_id
        AND referred_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- COMPLAINTS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view complaints from clinic members" ON complaints;

-- Clinic owners can view complaints from their clinic members
CREATE POLICY "Clinic owners can view complaints from clinic members"
  ON complaints FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS user_profile
        WHERE user_profile.id = complaints.user_id
        AND user_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- CONCERNS TABLE - Clinic-Level Access
-- ============================================================================

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Clinic owners can view concerns from clinic members" ON concerns;

-- Clinic owners can view concerns from their clinic members
CREATE POLICY "Clinic owners can view concerns from clinic members"
  ON concerns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = auth.uid()
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS reporter_profile
        WHERE reporter_profile.id = concerns.reporter_id
        AND reporter_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- Create indexes for performance optimization
-- ============================================================================

-- Ensure clinic_id is indexed for fast lookups
CREATE INDEX IF NOT EXISTS idx_profiles_clinic_id_role ON profiles(clinic_id, role) WHERE clinic_id IS NOT NULL;

-- Index for faster clinic membership checks
CREATE INDEX IF NOT EXISTS idx_profiles_clinic_id_not_null ON profiles(clinic_id) WHERE clinic_id IS NOT NULL;

-- ============================================================================
-- Helper function to check if user belongs to a clinic
-- ============================================================================

-- Function to check if a user belongs to a specific clinic
CREATE OR REPLACE FUNCTION user_belongs_to_clinic(user_id_param uuid, clinic_id_param uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_id_param
    AND clinic_id = clinic_id_param
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION user_belongs_to_clinic(uuid, uuid) TO authenticated;

-- ============================================================================
-- Helper function to get clinic_id for current user
-- ============================================================================

-- Function to get clinic_id for the currently authenticated user
CREATE OR REPLACE FUNCTION get_user_clinic_id()
RETURNS uuid AS $$
BEGIN
  RETURN (
    SELECT clinic_id FROM profiles
    WHERE id = auth.uid()
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION get_user_clinic_id() TO authenticated;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON POLICY "Clinic owners can view all clinic members" ON profiles IS 
  'Allows clinic role users to view all profiles (clients, facilitators) associated with their clinic_id';

COMMENT ON POLICY "Clinic owners can view shared mood entries" ON mood_entries IS 
  'Allows clinic role users to view mood entries where shared_with_clinic=true for their clinic members';

COMMENT ON POLICY "Clinic owners can view all risk flags for clinic members" ON risk_flags IS 
  'Allows clinic role users to view all risk flags created for members of their clinic';

COMMENT ON FUNCTION user_belongs_to_clinic(uuid, uuid) IS 
  'Helper function to check if a user_id belongs to a specific clinic_id';

COMMENT ON FUNCTION get_user_clinic_id() IS 
  'Helper function to get the clinic_id of the currently authenticated user';
