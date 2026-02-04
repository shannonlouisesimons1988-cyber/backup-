/*
  # Fix Security and Performance Issues - Main Tables

  This migration addresses critical security and performance issues:

  ## 1. Foreign Key Indexes - Add missing indexes for performance
  ## 2. RLS Policy Optimization - Use (select auth.uid()) pattern
  ## 3. Remove Unused Indexes - Reduce overhead
  ## 4. Fix Function Search Paths - Prevent role-mutable issues

  Note: Booking tables (one_on_one_bookings, thursday_circle_bookings) will be fixed in separate migration
*/

-- ================================================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_admin_notifications_read_by ON public.admin_notifications(read_by);
CREATE INDEX IF NOT EXISTS idx_complaints_escalated_by ON public.complaints(escalated_by);
CREATE INDEX IF NOT EXISTS idx_complaints_reviewed_by ON public.complaints(reviewed_by);
CREATE INDEX IF NOT EXISTS idx_purchases_product_id ON public.purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_user_id ON public.purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_risk_flag_notifications_risk_flag_id ON public.risk_flag_notifications(risk_flag_id);
CREATE INDEX IF NOT EXISTS idx_risk_flags_resolved_by ON public.risk_flags(resolved_by);

-- Note: bookings and circle_registrations indexes skipped - need schema investigation

-- ================================================================
-- PART 2: REMOVE UNUSED INDEXES
-- ================================================================

DROP INDEX IF EXISTS idx_subscriptions_user_id;
DROP INDEX IF EXISTS idx_subscriptions_stripe_subscription_id;
DROP INDEX IF EXISTS idx_subscriptions_status;
DROP INDEX IF EXISTS idx_purchases_stripe_payment_intent_id;
DROP INDEX IF EXISTS idx_onboarding_progress_user_id;
DROP INDEX IF EXISTS idx_user_preferences_user_id;
DROP INDEX IF EXISTS idx_consent_records_user_id;
DROP INDEX IF EXISTS idx_risk_flags_user_id;
DROP INDEX IF EXISTS idx_consent_records_lookup;
DROP INDEX IF EXISTS idx_risk_flags_flagged_by;
DROP INDEX IF EXISTS idx_risk_flags_severity;
DROP INDEX IF EXISTS idx_risk_flags_status;
DROP INDEX IF EXISTS idx_risk_flags_created_at;
DROP INDEX IF EXISTS idx_risk_flag_notifications_recipient;
DROP INDEX IF EXISTS idx_risk_flag_notifications_read;
DROP INDEX IF EXISTS idx_mood_entries_user_date;
DROP INDEX IF EXISTS idx_mood_entries_shared_facilitator;
DROP INDEX IF EXISTS idx_mood_entries_shared_clinic;
DROP INDEX IF EXISTS idx_admin_notifications_type;
DROP INDEX IF EXISTS idx_admin_notifications_user_id;
DROP INDEX IF EXISTS idx_profiles_role;
DROP INDEX IF EXISTS idx_profiles_clinic_id;
DROP INDEX IF EXISTS idx_admin_notifications_is_read;
DROP INDEX IF EXISTS idx_complaints_user_id;
DROP INDEX IF EXISTS idx_complaints_is_reviewed;
DROP INDEX IF EXISTS idx_complaints_has_risk_flag;
DROP INDEX IF EXISTS idx_complaints_created_at;
DROP INDEX IF EXISTS idx_complaints_complaint_type;
DROP INDEX IF EXISTS idx_admin_notifications_created_at;
DROP INDEX IF EXISTS idx_assessment_responses_user_id;
DROP INDEX IF EXISTS idx_assessment_responses_template_id;
DROP INDEX IF EXISTS idx_assessment_responses_shared;
DROP INDEX IF EXISTS idx_assessment_templates_active;
DROP INDEX IF EXISTS idx_integration_assessments_user_id;
DROP INDEX IF EXISTS idx_integration_assessments_facilitator_id;
DROP INDEX IF EXISTS idx_integration_assessments_completed_at;
DROP INDEX IF EXISTS idx_resource_usage_user_id;
DROP INDEX IF EXISTS idx_resource_usage_resource_name;
DROP INDEX IF EXISTS idx_resource_usage_last_accessed;
DROP INDEX IF EXISTS idx_facilitator_notes_client_id;
DROP INDEX IF EXISTS idx_facilitator_notes_created_by;
DROP INDEX IF EXISTS idx_facilitator_notes_created_at;

-- ================================================================
-- PART 3: FIX RLS POLICIES WITH (select auth.uid()) PATTERN
-- ================================================================

-- Profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Clinic staff can view clinic profiles" ON public.profiles;
CREATE POLICY "Clinic staff can view clinic profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role IN ('clinic', 'facilitator') 
    AND clinic_id IS NOT NULL AND clinic_id = profiles.clinic_id));

DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Purchases
DROP POLICY IF EXISTS "Users can view own purchases" ON public.purchases;
CREATE POLICY "Users can view own purchases" ON public.purchases FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own purchases" ON public.purchases;
CREATE POLICY "Users can insert own purchases" ON public.purchases FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- Subscriptions
DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.subscriptions;
CREATE POLICY "Users can view own subscriptions" ON public.subscriptions FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Authenticated users can insert subscriptions" ON public.subscriptions;
CREATE POLICY "Authenticated users can insert subscriptions" ON public.subscriptions FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own subscriptions" ON public.subscriptions;
CREATE POLICY "Users can update own subscriptions" ON public.subscriptions FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id);

-- Clinics
DROP POLICY IF EXISTS "Admins can manage clinics" ON public.clinics;
CREATE POLICY "Admins can manage clinics" ON public.clinics FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Clinic staff can view own clinic" ON public.clinics;
CREATE POLICY "Clinic staff can view own clinic" ON public.clinics FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND clinic_id = clinics.id));

DROP POLICY IF EXISTS "Admins can view all clinics" ON public.clinics;
CREATE POLICY "Admins can view all clinics" ON public.clinics FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Facilitators can view clinics" ON public.clinics;
CREATE POLICY "Facilitators can view clinics" ON public.clinics FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'facilitator'));

-- Onboarding progress
DROP POLICY IF EXISTS "Users can view own onboarding progress" ON public.onboarding_progress;
CREATE POLICY "Users can view own onboarding progress" ON public.onboarding_progress FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own onboarding progress" ON public.onboarding_progress;
CREATE POLICY "Users can update own onboarding progress" ON public.onboarding_progress FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own onboarding progress" ON public.onboarding_progress;
CREATE POLICY "Users can insert own onboarding progress" ON public.onboarding_progress FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all onboarding progress" ON public.onboarding_progress;
CREATE POLICY "Admins can view all onboarding progress" ON public.onboarding_progress FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- User preferences
DROP POLICY IF EXISTS "Users can view own preferences" ON public.user_preferences;
CREATE POLICY "Users can view own preferences" ON public.user_preferences FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own preferences" ON public.user_preferences;
CREATE POLICY "Users can update own preferences" ON public.user_preferences FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own preferences" ON public.user_preferences;
CREATE POLICY "Users can insert own preferences" ON public.user_preferences FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all preferences" ON public.user_preferences;
CREATE POLICY "Admins can view all preferences" ON public.user_preferences FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Consent records
DROP POLICY IF EXISTS "Users can view own consent records" ON public.consent_records;
CREATE POLICY "Users can view own consent records" ON public.consent_records FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own consent records" ON public.consent_records;
CREATE POLICY "Users can insert own consent records" ON public.consent_records FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all consent records" ON public.consent_records;
CREATE POLICY "Admins can view all consent records" ON public.consent_records FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Risk flags
DROP POLICY IF EXISTS "Facilitators can create risk flags" ON public.risk_flags;
CREATE POLICY "Facilitators can create risk flags" ON public.risk_flags FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin')));

DROP POLICY IF EXISTS "Facilitators can view their own risk flags" ON public.risk_flags;
CREATE POLICY "Facilitators can view their own risk flags" ON public.risk_flags FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'facilitator' 
    AND id = risk_flags.flagged_by));

DROP POLICY IF EXISTS "Admins can view all risk flags" ON public.risk_flags;
CREATE POLICY "Admins can view all risk flags" ON public.risk_flags FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Admins can update risk flags" ON public.risk_flags;
CREATE POLICY "Admins can update risk flags" ON public.risk_flags FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Facilitators can update their own risk flags" ON public.risk_flags;
CREATE POLICY "Facilitators can update their own risk flags" ON public.risk_flags FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'facilitator' 
    AND id = risk_flags.flagged_by));

DROP POLICY IF EXISTS "Clinics can view aggregated risk flag data" ON public.risk_flags;
CREATE POLICY "Clinics can view aggregated risk flag data" ON public.risk_flags FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p1 JOIN public.profiles p2 ON p2.id = risk_flags.user_id 
    WHERE p1.id = (select auth.uid()) AND p1.role = 'clinic' AND p1.clinic_id = p2.clinic_id));

-- Risk flag notifications
DROP POLICY IF EXISTS "Admins can view their notifications" ON public.risk_flag_notifications;
CREATE POLICY "Admins can view their notifications" ON public.risk_flag_notifications FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin' 
    AND (id = risk_flag_notifications.recipient_id OR recipient_id IS NULL)));

DROP POLICY IF EXISTS "System can create notifications" ON public.risk_flag_notifications;
CREATE POLICY "System can create notifications" ON public.risk_flag_notifications FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid())));

DROP POLICY IF EXISTS "Admins can update their notifications" ON public.risk_flag_notifications;
CREATE POLICY "Admins can update their notifications" ON public.risk_flag_notifications FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Complaints
DROP POLICY IF EXISTS "Authenticated users can insert own complaints" ON public.complaints;
CREATE POLICY "Authenticated users can insert own complaints" ON public.complaints FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Admins can view all complaints" ON public.complaints;
CREATE POLICY "Admins can view all complaints" ON public.complaints FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Admins can update complaints" ON public.complaints;
CREATE POLICY "Admins can update complaints" ON public.complaints FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Mood entries
DROP POLICY IF EXISTS "Users can view own mood entries" ON public.mood_entries;
CREATE POLICY "Users can view own mood entries" ON public.mood_entries FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Facilitators can view shared mood entries" ON public.mood_entries;
CREATE POLICY "Facilitators can view shared mood entries" ON public.mood_entries FOR SELECT TO authenticated
  USING (shared_with_facilitator = true AND EXISTS (SELECT 1 FROM public.profiles 
    WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin')));

DROP POLICY IF EXISTS "Clinic admins can view clinic-shared mood entries" ON public.mood_entries;
CREATE POLICY "Clinic admins can view clinic-shared mood entries" ON public.mood_entries FOR SELECT TO authenticated
  USING (shared_with_clinic = true AND EXISTS (SELECT 1 FROM public.profiles p1 
    JOIN public.profiles p2 ON p2.id = mood_entries.user_id 
    WHERE p1.id = (select auth.uid()) AND p1.role = 'clinic' AND p1.clinic_id = p2.clinic_id));

DROP POLICY IF EXISTS "Admins can view all mood entries" ON public.mood_entries;
CREATE POLICY "Admins can view all mood entries" ON public.mood_entries FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Users can insert own mood entries" ON public.mood_entries;
CREATE POLICY "Users can insert own mood entries" ON public.mood_entries FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own mood entries" ON public.mood_entries;
CREATE POLICY "Users can update own mood entries" ON public.mood_entries FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own mood entries" ON public.mood_entries;
CREATE POLICY "Users can delete own mood entries" ON public.mood_entries FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- Assessment templates
DROP POLICY IF EXISTS "Admins can manage assessment templates" ON public.assessment_templates;
CREATE POLICY "Admins can manage assessment templates" ON public.assessment_templates FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Assessment responses
DROP POLICY IF EXISTS "Users can view own assessment responses" ON public.assessment_responses;
CREATE POLICY "Users can view own assessment responses" ON public.assessment_responses FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own assessment responses" ON public.assessment_responses;
CREATE POLICY "Users can insert own assessment responses" ON public.assessment_responses FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own assessment responses" ON public.assessment_responses;
CREATE POLICY "Users can update own assessment responses" ON public.assessment_responses FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Facilitators can view shared assessment responses" ON public.assessment_responses;
CREATE POLICY "Facilitators can view shared assessment responses" ON public.assessment_responses FOR SELECT TO authenticated
  USING (shared_with_facilitator = true AND EXISTS (SELECT 1 FROM public.profiles 
    WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin')));

DROP POLICY IF EXISTS "Facilitators can add notes to shared responses" ON public.assessment_responses;
CREATE POLICY "Facilitators can add notes to shared responses" ON public.assessment_responses FOR UPDATE TO authenticated
  USING (shared_with_facilitator = true AND EXISTS (SELECT 1 FROM public.profiles 
    WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin')));

DROP POLICY IF EXISTS "Admins can view all assessment responses" ON public.assessment_responses;
CREATE POLICY "Admins can view all assessment responses" ON public.assessment_responses FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Admin notifications
DROP POLICY IF EXISTS "Admins can view all notifications" ON public.admin_notifications;
CREATE POLICY "Admins can view all notifications" ON public.admin_notifications FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Admins can update notifications" ON public.admin_notifications;
CREATE POLICY "Admins can update notifications" ON public.admin_notifications FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Admins can insert notifications" ON public.admin_notifications;
CREATE POLICY "Admins can insert notifications" ON public.admin_notifications FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Integration pathway assessments
DROP POLICY IF EXISTS "Users can view own assessments" ON public.integration_pathway_assessments;
CREATE POLICY "Users can view own assessments" ON public.integration_pathway_assessments FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create own assessments" ON public.integration_pathway_assessments;
CREATE POLICY "Users can create own assessments" ON public.integration_pathway_assessments FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Facilitators can view assigned client assessments" ON public.integration_pathway_assessments;
CREATE POLICY "Facilitators can view assigned client assessments" ON public.integration_pathway_assessments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin') 
    AND id = integration_pathway_assessments.facilitator_id));

DROP POLICY IF EXISTS "Facilitators can update assigned assessments" ON public.integration_pathway_assessments;
CREATE POLICY "Facilitators can update assigned assessments" ON public.integration_pathway_assessments FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin') 
    AND id = integration_pathway_assessments.facilitator_id));

DROP POLICY IF EXISTS "Admins can view all assessments" ON public.integration_pathway_assessments;
CREATE POLICY "Admins can view all assessments" ON public.integration_pathway_assessments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Resource usage
DROP POLICY IF EXISTS "Users can track their own resource usage" ON public.resource_usage;
CREATE POLICY "Users can track their own resource usage" ON public.resource_usage FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update their own resource usage" ON public.resource_usage;
CREATE POLICY "Users can update their own resource usage" ON public.resource_usage FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all resource usage" ON public.resource_usage;
CREATE POLICY "Admins can view all resource usage" ON public.resource_usage FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'));

-- Facilitator notes
DROP POLICY IF EXISTS "Facilitators can create notes" ON public.facilitator_notes;
CREATE POLICY "Facilitators can create notes" ON public.facilitator_notes FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role IN ('facilitator', 'admin')));

DROP POLICY IF EXISTS "Facilitators can view notes they created" ON public.facilitator_notes;
CREATE POLICY "Facilitators can view notes they created" ON public.facilitator_notes FOR SELECT TO authenticated
  USING ((select auth.uid()) = created_by OR EXISTS (SELECT 1 FROM public.profiles 
    WHERE id = (select auth.uid()) AND role = 'admin'));

DROP POLICY IF EXISTS "Facilitators can update their own notes" ON public.facilitator_notes;
CREATE POLICY "Facilitators can update their own notes" ON public.facilitator_notes FOR UPDATE TO authenticated
  USING ((select auth.uid()) = created_by);

DROP POLICY IF EXISTS "Facilitators can delete their own notes" ON public.facilitator_notes;
CREATE POLICY "Facilitators can delete their own notes" ON public.facilitator_notes FOR DELETE TO authenticated
  USING ((select auth.uid()) = created_by);

-- ================================================================
-- PART 4: FIX FUNCTION SEARCH PATHS
-- ================================================================

ALTER FUNCTION public.handle_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_onboarding_timestamp() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_risk_flags_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.notify_admins_of_risk_flag() SET search_path = public, pg_temp;
ALTER FUNCTION public.notify_facilitator_of_assessment() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_facilitator_note_timestamp() SET search_path = public, pg_temp;
