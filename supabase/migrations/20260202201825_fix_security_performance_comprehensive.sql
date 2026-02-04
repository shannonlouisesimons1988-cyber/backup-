/*
  # Comprehensive Security and Performance Fixes

  ## 1. Missing Foreign Key Indexes
  Add indexes for all foreign key columns to improve join performance:
  - admin_notifications.read_by
  - bookings.user_id
  - complaints (resolved_by, user_id)
  - facilitator_messages (responder_id, user_id)
  - integration_quiz_results.user_id
  - one_on_one_sessions.user_id
  - partner_client_referrals.clinic_id
  - referral_commissions (clinic_id, facilitator_id, referred_user_id)
  - risk_flag_notifications (recipient_id, risk_flag_id)
  - risk_flags (flagged_by, user_id)

  ## 2. RLS Performance Optimization
  Update all policies to use (select auth.uid()) pattern instead of auth.uid()
  to prevent re-evaluation for each row

  ## 3. Remove Unused Indexes
  Drop indexes that have not been used to reduce storage and maintenance overhead

  ## 4. Fix Always-True RLS Policies
  Replace overly permissive policies with proper authentication checks

  ## Security Improvements
  - Proper foreign key indexing prevents slow queries on large datasets
  - RLS optimization prevents N+1 query patterns
  - Removed unused indexes reduce maintenance overhead
  - Fixed always-true policies restore proper access control
*/

-- =====================================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- =====================================================

-- admin_notifications
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read_by 
  ON admin_notifications(read_by);

-- bookings
CREATE INDEX IF NOT EXISTS idx_bookings_user_id 
  ON bookings(user_id);

-- complaints
CREATE INDEX IF NOT EXISTS idx_complaints_resolved_by 
  ON complaints(resolved_by);
CREATE INDEX IF NOT EXISTS idx_complaints_user_id 
  ON complaints(user_id);

-- facilitator_messages
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_responder_id 
  ON facilitator_messages(responder_id);
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_user_id 
  ON facilitator_messages(user_id);

-- integration_quiz_results
CREATE INDEX IF NOT EXISTS idx_integration_quiz_results_user_id 
  ON integration_quiz_results(user_id);

-- one_on_one_sessions
CREATE INDEX IF NOT EXISTS idx_one_on_one_sessions_user_id 
  ON one_on_one_sessions(user_id);

-- partner_client_referrals
CREATE INDEX IF NOT EXISTS idx_partner_client_referrals_clinic_id 
  ON partner_client_referrals(clinic_id);

-- referral_commissions
CREATE INDEX IF NOT EXISTS idx_referral_commissions_clinic_id 
  ON referral_commissions(clinic_id);
CREATE INDEX IF NOT EXISTS idx_referral_commissions_facilitator_id 
  ON referral_commissions(facilitator_id);
CREATE INDEX IF NOT EXISTS idx_referral_commissions_referred_user_id 
  ON referral_commissions(referred_user_id);

-- risk_flag_notifications
CREATE INDEX IF NOT EXISTS idx_risk_flag_notifications_recipient_id 
  ON risk_flag_notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_risk_flag_notifications_risk_flag_id 
  ON risk_flag_notifications(risk_flag_id);

-- risk_flags
CREATE INDEX IF NOT EXISTS idx_risk_flags_flagged_by 
  ON risk_flags(flagged_by);
CREATE INDEX IF NOT EXISTS idx_risk_flags_user_id 
  ON risk_flags(user_id);

-- =====================================================
-- PART 2: REMOVE UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_goal_responses_user_id;
DROP INDEX IF EXISTS idx_goal_responses_user_timeframe;
DROP INDEX IF EXISTS idx_modality_matcher_results_user_id;
DROP INDEX IF EXISTS idx_peer_group_enrollments_user_id;
DROP INDEX IF EXISTS idx_clinic_oncall_enquiries_actioned_by;
DROP INDEX IF EXISTS idx_admin_notifications_type;
DROP INDEX IF EXISTS idx_admin_notifications_user_id;
DROP INDEX IF EXISTS idx_admin_notifications_is_read;
DROP INDEX IF EXISTS idx_admin_notifications_unread;
DROP INDEX IF EXISTS idx_bookings_meeting_id;
DROP INDEX IF EXISTS idx_peer_groups_meeting_id;
DROP INDEX IF EXISTS idx_one_on_one_meeting_id;
DROP INDEX IF EXISTS idx_integration_entries_user_framework_created;
DROP INDEX IF EXISTS shannon_bookings_email_idx;
DROP INDEX IF EXISTS shannon_bookings_date_idx;
DROP INDEX IF EXISTS shannon_bookings_status_idx;
DROP INDEX IF EXISTS idx_daily_prompts_user_id;
DROP INDEX IF EXISTS idx_integration_entries_user_id;
DROP INDEX IF EXISTS idx_integration_entries_framework;
DROP INDEX IF EXISTS idx_daily_prompts_day;
DROP INDEX IF EXISTS idx_daily_prompts_user_day_created;
DROP INDEX IF EXISTS idx_daily_prompts_user_created;
DROP INDEX IF EXISTS idx_challenge_progress_user_id;
DROP INDEX IF EXISTS idx_challenge_progress_user_status;
DROP INDEX IF EXISTS idx_challenge_progress_challenge_slug;

-- =====================================================
-- PART 3: FIX RLS POLICIES - goal_responses
-- =====================================================

DROP POLICY IF EXISTS "Users can read own goal responses" ON goal_responses;
DROP POLICY IF EXISTS "Users can insert own goal responses" ON goal_responses;
DROP POLICY IF EXISTS "Users can update own goal responses" ON goal_responses;
DROP POLICY IF EXISTS "Users can delete own goal responses" ON goal_responses;

CREATE POLICY "Users can read own goal responses"
  ON goal_responses FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own goal responses"
  ON goal_responses FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own goal responses"
  ON goal_responses FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own goal responses"
  ON goal_responses FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- =====================================================
-- PART 4: FIX RLS POLICIES - clinics
-- =====================================================

DROP POLICY IF EXISTS "Admins can manage clinics" ON clinics;

CREATE POLICY "Admins can manage clinics"
  ON clinics FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 5: FIX RLS POLICIES - partner_client_referrals
-- =====================================================

DROP POLICY IF EXISTS "Clinics can view own referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Clinics can insert referrals" ON partner_client_referrals;
DROP POLICY IF EXISTS "Admins can update referrals" ON partner_client_referrals;

CREATE POLICY "Clinics can view own referrals"
  ON partner_client_referrals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.clinic_id = partner_client_referrals.clinic_id
      AND profiles.role = 'clinic'
    )
  );

CREATE POLICY "Clinics can insert referrals"
  ON partner_client_referrals FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.clinic_id = clinic_id
      AND profiles.role = 'clinic'
    )
  );

CREATE POLICY "Admins can update referrals"
  ON partner_client_referrals FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 6: FIX RLS POLICIES - referral_commissions
-- =====================================================

DROP POLICY IF EXISTS "Clinics can view own commissions" ON referral_commissions;

CREATE POLICY "Clinics can view own commissions"
  ON referral_commissions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND (
        profiles.clinic_id = referral_commissions.clinic_id
        OR profiles.id = referral_commissions.facilitator_id
      )
      AND profiles.role IN ('clinic', 'facilitator')
    )
  );

-- =====================================================
-- PART 7: FIX RLS POLICIES - bookings
-- =====================================================

DROP POLICY IF EXISTS "Users can view own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can insert own bookings" ON bookings;

CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

-- =====================================================
-- PART 8: FIX RLS POLICIES - risk_flags
-- =====================================================

DROP POLICY IF EXISTS "Facilitators can view risk flags" ON risk_flags;
DROP POLICY IF EXISTS "Facilitators can create risk flags" ON risk_flags;
DROP POLICY IF EXISTS "Admins can update risk flags" ON risk_flags;

CREATE POLICY "Facilitators can view risk flags"
  ON risk_flags FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('facilitator', 'admin', 'super_admin')
    )
  );

CREATE POLICY "Facilitators can create risk flags"
  ON risk_flags FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('facilitator', 'admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update risk flags"
  ON risk_flags FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 9: FIX RLS POLICIES - risk_flag_notifications
-- =====================================================

DROP POLICY IF EXISTS "Admins can view notifications" ON risk_flag_notifications;

CREATE POLICY "Admins can view notifications"
  ON risk_flag_notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 10: FIX RLS POLICIES - complaints
-- =====================================================

DROP POLICY IF EXISTS "Users can view own complaints" ON complaints;
DROP POLICY IF EXISTS "Users can create complaints" ON complaints;
DROP POLICY IF EXISTS "Admins can update complaints" ON complaints;

CREATE POLICY "Users can view own complaints"
  ON complaints FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create complaints"
  ON complaints FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Admins can update complaints"
  ON complaints FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 11: FIX RLS POLICIES - admin_notifications
-- =====================================================

DROP POLICY IF EXISTS "Admins can view all notifications" ON admin_notifications;
DROP POLICY IF EXISTS "Admins can update notifications" ON admin_notifications;
DROP POLICY IF EXISTS "System can insert notifications" ON admin_notifications;

CREATE POLICY "Admins can view all notifications"
  ON admin_notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update notifications"
  ON admin_notifications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Fix always-true policy - require admin role for system inserts
CREATE POLICY "Admins can insert notifications"
  ON admin_notifications FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 12: FIX RLS POLICIES - integration_journal_entries
-- =====================================================

DROP POLICY IF EXISTS "Users can read own integration entries" ON integration_journal_entries;
DROP POLICY IF EXISTS "Users can create own integration entries" ON integration_journal_entries;
DROP POLICY IF EXISTS "Users can update own integration entries" ON integration_journal_entries;
DROP POLICY IF EXISTS "Users can delete own integration entries" ON integration_journal_entries;

CREATE POLICY "Users can read own integration entries"
  ON integration_journal_entries FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create own integration entries"
  ON integration_journal_entries FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own integration entries"
  ON integration_journal_entries FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own integration entries"
  ON integration_journal_entries FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- =====================================================
-- PART 13: FIX RLS POLICIES - daily_prompt_responses
-- =====================================================

DROP POLICY IF EXISTS "Users can read own daily prompt responses" ON daily_prompt_responses;
DROP POLICY IF EXISTS "Users can create own daily prompt responses" ON daily_prompt_responses;
DROP POLICY IF EXISTS "Users can update own daily prompt responses" ON daily_prompt_responses;
DROP POLICY IF EXISTS "Users can delete own daily prompt responses" ON daily_prompt_responses;
DROP POLICY IF EXISTS "Admins can view all daily prompt responses" ON daily_prompt_responses;

CREATE POLICY "Users can read own daily prompt responses"
  ON daily_prompt_responses FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create own daily prompt responses"
  ON daily_prompt_responses FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own daily prompt responses"
  ON daily_prompt_responses FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own daily prompt responses"
  ON daily_prompt_responses FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Admins can view all daily prompt responses"
  ON daily_prompt_responses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 14: FIX RLS POLICIES - challenge_progress
-- =====================================================

DROP POLICY IF EXISTS "Users can view own challenge progress" ON challenge_progress;
DROP POLICY IF EXISTS "Users can insert own challenge progress" ON challenge_progress;
DROP POLICY IF EXISTS "Users can update own challenge progress" ON challenge_progress;
DROP POLICY IF EXISTS "Users can delete own challenge progress" ON challenge_progress;
DROP POLICY IF EXISTS "Admins can view all challenge progress" ON challenge_progress;

CREATE POLICY "Users can view own challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own challenge progress"
  ON challenge_progress FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own challenge progress"
  ON challenge_progress FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own challenge progress"
  ON challenge_progress FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Admins can view all challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- =====================================================
-- PART 15: FIX ALWAYS-TRUE POLICY - shannon_bookings
-- =====================================================

DROP POLICY IF EXISTS "Users can update Shannon bookings" ON shannon_bookings;

-- Only allow users to update their own bookings
CREATE POLICY "Users can update own Shannon bookings"
  ON shannon_bookings FOR UPDATE
  TO authenticated
  USING (
    email = (
      SELECT email FROM auth.users WHERE id = (select auth.uid())
    )
  );