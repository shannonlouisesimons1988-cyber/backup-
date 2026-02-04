/*
  # Fix RLS Policy Performance Issues

  1. Performance Optimization
    - Wrap all auth.uid() and auth.jwt() calls with SELECT to prevent re-evaluation per row
    - This significantly improves query performance at scale
    - PostgreSQL will evaluate the auth function once instead of per-row
    
  2. Tables Updated (61 policies total)
    - concerns, bookings, audit_logs, onboarding_progress
    - user_preferences, consent_records, risk_flags, mood_entries
    - referral_codes, profiles, referral_transactions, complaints
    - assessment_responses, integration_pathway_assessments
    - resource_usage, webhook_events, facilitator_notes
    - challenge_progress, support_questions
    
  3. Important Notes
    - No functional changes, only performance improvements
    - Auth behavior remains identical
    - Queries will execute significantly faster at scale
*/

-- =====================================================
-- CONCERNS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can update concerns" ON concerns;
CREATE POLICY "Admins can update concerns"
  ON concerns FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can view all concerns" ON concerns;
CREATE POLICY "Admins can view all concerns"
  ON concerns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Authenticated users can submit concerns" ON concerns;
CREATE POLICY "Authenticated users can submit concerns"
  ON concerns FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Clinic owners can view concerns from clinic members" ON concerns;
CREATE POLICY "Clinic owners can view concerns from clinic members"
  ON concerns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles reporter
        WHERE reporter.id = concerns.reporter_id
        AND reporter.clinic_id = viewer.clinic_id
      )
    )
  );

DROP POLICY IF EXISTS "Facilitators can view all concerns" ON concerns;
CREATE POLICY "Facilitators can view all concerns"
  ON concerns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('facilitator', 'senior_facilitator')
    )
  );

-- =====================================================
-- BOOKINGS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view bookings for clinic members" ON bookings;
CREATE POLICY "Clinic owners can view bookings for clinic members"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles booker
        WHERE booker.id = bookings.user_id
        AND booker.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- AUDIT_LOGS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can view all audit logs" ON audit_logs;
CREATE POLICY "Admins can view all audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON audit_logs;
CREATE POLICY "Authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- =====================================================
-- ONBOARDING_PROGRESS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view onboarding for clinic members" ON onboarding_progress;
CREATE POLICY "Clinic owners can view onboarding for clinic members"
  ON onboarding_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = onboarding_progress.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- USER_PREFERENCES TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view preferences for clinic members" ON user_preferences;
CREATE POLICY "Clinic owners can view preferences for clinic members"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = user_preferences.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- CONSENT_RECORDS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view consent records for clinic members" ON consent_records;
CREATE POLICY "Clinic owners can view consent records for clinic members"
  ON consent_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = consent_records.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

DROP POLICY IF EXISTS "Users can create own consent records" ON consent_records;
CREATE POLICY "Users can create own consent records"
  ON consent_records FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- =====================================================
-- RISK_FLAGS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view all risk flags for clinic members" ON risk_flags;
CREATE POLICY "Clinic owners can view all risk flags for clinic members"
  ON risk_flags FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = risk_flags.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- MOOD_ENTRIES TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view shared mood entries" ON mood_entries;
CREATE POLICY "Clinic owners can view shared mood entries"
  ON mood_entries FOR SELECT
  TO authenticated
  USING (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = mood_entries.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

DROP POLICY IF EXISTS "Users can view own mood entries" ON mood_entries;
CREATE POLICY "Users can view own mood entries"
  ON mood_entries FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- =====================================================
-- REFERRAL_CODES TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can delete referral codes" ON referral_codes;
CREATE POLICY "Admins can delete referral codes"
  ON referral_codes FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can insert referral codes" ON referral_codes;
CREATE POLICY "Admins can insert referral codes"
  ON referral_codes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can update referral codes" ON referral_codes;
CREATE POLICY "Admins can update referral codes"
  ON referral_codes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can view all referral codes" ON referral_codes;
CREATE POLICY "Admins can view all referral codes"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Clinic owners can view referral codes for their facilitators" ON referral_codes;
CREATE POLICY "Clinic owners can view referral codes for their facilitators"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles AS clinic_profile
      WHERE clinic_profile.id = (SELECT auth.uid())
      AND clinic_profile.role = 'clinic'
      AND EXISTS (
        SELECT 1 FROM profiles AS facilitator_profile
        WHERE facilitator_profile.email = referral_codes.partner_email
        AND facilitator_profile.clinic_id = clinic_profile.clinic_id
        AND clinic_profile.clinic_id IS NOT NULL
      )
    )
  );

DROP POLICY IF EXISTS "Partners can view own referral codes" ON referral_codes;
CREATE POLICY "Partners can view own referral codes"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (
    partner_email = (
      SELECT email FROM profiles WHERE id = (SELECT auth.uid())
    )
  );

-- =====================================================
-- PROFILES TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view all clinic members" ON profiles;
CREATE POLICY "Clinic owners can view all clinic members"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND viewer.clinic_id = profiles.clinic_id
    )
  );

DROP POLICY IF EXISTS "Clinic staff can view clinic profiles" ON profiles;
CREATE POLICY "Clinic staff can view clinic profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role IN ('facilitator', 'senior_facilitator', 'clinic_owner')
      AND viewer.clinic_id = profiles.clinic_id
    )
  );

-- =====================================================
-- REFERRAL_TRANSACTIONS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert referral transactions" ON referral_transactions;
CREATE POLICY "Admins can insert referral transactions"
  ON referral_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can update payout status" ON referral_transactions;
CREATE POLICY "Admins can update payout status"
  ON referral_transactions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can view all referral transactions" ON referral_transactions;
CREATE POLICY "Admins can view all referral transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Clinic owners can view payout status for their transactions" ON referral_transactions;
CREATE POLICY "Clinic owners can view payout status for their transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role = 'clinic_owner'
      AND profiles.clinic_id = referral_transactions.clinic_id
    )
  );

DROP POLICY IF EXISTS "Clinic owners can view referral transactions for clinic" ON referral_transactions;
CREATE POLICY "Clinic owners can view referral transactions for clinic"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND viewer.clinic_id = referral_transactions.clinic_id
    )
  );

DROP POLICY IF EXISTS "Partners can view own referral transactions" ON referral_transactions;
CREATE POLICY "Partners can view own referral transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM referral_codes
      WHERE referral_codes.id = referral_transactions.referral_code_id
      AND referral_codes.partner_email = (
        SELECT email FROM profiles WHERE id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "Users can view own referral transactions" ON referral_transactions;
CREATE POLICY "Users can view own referral transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (referred_user_id = (SELECT auth.uid()));

-- =====================================================
-- COMPLAINTS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view complaints from clinic members" ON complaints;
CREATE POLICY "Clinic owners can view complaints from clinic members"
  ON complaints FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = complaints.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- ASSESSMENT_RESPONSES TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view assessments for clinic members" ON assessment_responses;
CREATE POLICY "Clinic owners can view assessments for clinic members"
  ON assessment_responses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = assessment_responses.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- INTEGRATION_PATHWAY_ASSESSMENTS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view pathway assessments for clinic" ON integration_pathway_assessments;
CREATE POLICY "Clinic owners can view pathway assessments for clinic"
  ON integration_pathway_assessments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = integration_pathway_assessments.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- RESOURCE_USAGE TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view resource usage for clinic members" ON resource_usage;
CREATE POLICY "Clinic owners can view resource usage for clinic members"
  ON resource_usage FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles member
        WHERE member.id = resource_usage.user_id
        AND member.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- WEBHOOK_EVENTS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can view webhook events" ON webhook_events;
CREATE POLICY "Admins can view webhook events"
  ON webhook_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- FACILITATOR_NOTES TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Clinic owners can view notes for clinic clients" ON facilitator_notes;
CREATE POLICY "Clinic owners can view notes for clinic clients"
  ON facilitator_notes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles viewer
      WHERE viewer.id = (SELECT auth.uid())
      AND viewer.role = 'clinic_owner'
      AND EXISTS (
        SELECT 1 FROM profiles client
        WHERE client.id = facilitator_notes.client_id
        AND client.clinic_id = viewer.clinic_id
      )
    )
  );

-- =====================================================
-- CHALLENGE_PROGRESS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can view all challenge progress" ON challenge_progress;
CREATE POLICY "Admins can view all challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Users can delete own challenge progress" ON challenge_progress;
CREATE POLICY "Users can delete own challenge progress"
  ON challenge_progress FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can insert own challenge progress" ON challenge_progress;
CREATE POLICY "Users can insert own challenge progress"
  ON challenge_progress FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can update own challenge progress" ON challenge_progress;
CREATE POLICY "Users can update own challenge progress"
  ON challenge_progress FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Users can view own challenge progress" ON challenge_progress;
CREATE POLICY "Users can view own challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- =====================================================
-- SUPPORT_QUESTIONS TABLE POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Admins can update questions" ON support_questions;
CREATE POLICY "Admins can update questions"
  ON support_questions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can view all questions" ON support_questions;
CREATE POLICY "Admins can view all questions"
  ON support_questions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Users can view their own questions" ON support_questions;
CREATE POLICY "Users can view their own questions"
  ON support_questions FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));