/*
  # Fix Security and Performance Issues

  1. Missing Foreign Key Indexes
    - Add indexes for unindexed foreign keys to improve query performance
    - Tables: clinic_oncall_enquiries, core_beliefs_assessments, modality_matcher_results, peer_group_enrollments

  2. RLS Performance Optimization
    - Replace auth.uid() with (select auth.uid()) to prevent per-row re-evaluation
    - Affects: one_on_one_sessions, memberships, integration_quiz_results, pricing_products, facilitator_messages, clinic_oncall_enquiries

  3. Unused Index Cleanup
    - Drop unused indexes to reduce storage overhead and improve write performance
    - Indexes are not being utilized by query planner

  4. Function Security
    - Fix search_path vulnerability in update_updated_at_column function

  5. RLS Policy Refinement
    - Make clinic_oncall_enquiries policy more restrictive while maintaining functionality
*/

-- ==========================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_clinic_oncall_enquiries_actioned_by
  ON clinic_oncall_enquiries(actioned_by);

CREATE INDEX IF NOT EXISTS idx_core_beliefs_assessments_user_id
  ON core_beliefs_assessments(user_id);

CREATE INDEX IF NOT EXISTS idx_modality_matcher_results_user_id
  ON modality_matcher_results(user_id);

CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_user_id
  ON peer_group_enrollments(user_id);

-- ==========================================
-- 2. DROP UNUSED INDEXES
-- ==========================================

DROP INDEX IF EXISTS idx_clinic_oncall_enquiries_status;
DROP INDEX IF EXISTS idx_clinic_oncall_enquiries_created_at;
DROP INDEX IF EXISTS idx_one_on_one_sessions_user;
DROP INDEX IF EXISTS idx_one_on_one_sessions_date;
DROP INDEX IF EXISTS idx_memberships_user_active;
DROP INDEX IF EXISTS idx_memberships_stripe;
DROP INDEX IF EXISTS idx_integration_quiz_user_completed;
DROP INDEX IF EXISTS idx_facilitator_messages_user_id;
DROP INDEX IF EXISTS idx_facilitator_messages_status;
DROP INDEX IF EXISTS idx_facilitator_messages_responder_id;
DROP INDEX IF EXISTS idx_facilitator_messages_created_at;

-- ==========================================
-- 3. FIX RLS POLICIES - ONE_ON_ONE_SESSIONS
-- ==========================================

DROP POLICY IF EXISTS "Users can view own sessions" ON one_on_one_sessions;
DROP POLICY IF EXISTS "Users can create own sessions" ON one_on_one_sessions;
DROP POLICY IF EXISTS "Users can update own sessions" ON one_on_one_sessions;
DROP POLICY IF EXISTS "Admins can view all sessions" ON one_on_one_sessions;
DROP POLICY IF EXISTS "Admins can manage all sessions" ON one_on_one_sessions;

CREATE POLICY "Users can view own sessions"
  ON one_on_one_sessions
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create own sessions"
  ON one_on_one_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own sessions"
  ON one_on_one_sessions
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Admins can view all sessions"
  ON one_on_one_sessions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can manage all sessions"
  ON one_on_one_sessions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- ==========================================
-- 4. FIX RLS POLICIES - MEMBERSHIPS
-- ==========================================

DROP POLICY IF EXISTS "Users can view own memberships" ON memberships;
DROP POLICY IF EXISTS "Users can create own memberships" ON memberships;
DROP POLICY IF EXISTS "Users can update own memberships" ON memberships;
DROP POLICY IF EXISTS "Admins can view all memberships" ON memberships;
DROP POLICY IF EXISTS "Admins can manage all memberships" ON memberships;

CREATE POLICY "Users can view own memberships"
  ON memberships
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create own memberships"
  ON memberships
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own memberships"
  ON memberships
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Admins can view all memberships"
  ON memberships
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can manage all memberships"
  ON memberships
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- ==========================================
-- 5. FIX RLS POLICIES - INTEGRATION_QUIZ_RESULTS
-- ==========================================

DROP POLICY IF EXISTS "Users can view own quiz results" ON integration_quiz_results;
DROP POLICY IF EXISTS "Users can insert own quiz results" ON integration_quiz_results;
DROP POLICY IF EXISTS "Users can delete own quiz results" ON integration_quiz_results;

CREATE POLICY "Users can view own quiz results"
  ON integration_quiz_results
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own quiz results"
  ON integration_quiz_results
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own quiz results"
  ON integration_quiz_results
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- ==========================================
-- 6. FIX RLS POLICIES - PRICING_PRODUCTS
-- ==========================================

DROP POLICY IF EXISTS "Admins can manage pricing" ON pricing_products;

CREATE POLICY "Admins can manage pricing"
  ON pricing_products
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- ==========================================
-- 7. FIX RLS POLICIES - FACILITATOR_MESSAGES
-- ==========================================

DROP POLICY IF EXISTS "Users can read own messages" ON facilitator_messages;
DROP POLICY IF EXISTS "Users with membership can create messages" ON facilitator_messages;
DROP POLICY IF EXISTS "Facilitators can read all messages" ON facilitator_messages;
DROP POLICY IF EXISTS "Facilitators can respond to messages" ON facilitator_messages;
DROP POLICY IF EXISTS "Users can update own pending messages" ON facilitator_messages;

CREATE POLICY "Users can read own messages"
  ON facilitator_messages
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users with membership can create messages"
  ON facilitator_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.user_id = (select auth.uid())
      AND memberships.status = 'active'
    )
  );

CREATE POLICY "Facilitators can read all messages"
  ON facilitator_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('facilitator', 'senior_facilitator', 'admin', 'super_admin')
    )
  );

CREATE POLICY "Facilitators can respond to messages"
  ON facilitator_messages
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('facilitator', 'senior_facilitator', 'admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('facilitator', 'senior_facilitator', 'admin', 'super_admin')
    )
  );

CREATE POLICY "Users can update own pending messages"
  ON facilitator_messages
  FOR UPDATE
  TO authenticated
  USING (
    user_id = (select auth.uid())
    AND status = 'pending'
  )
  WITH CHECK (
    user_id = (select auth.uid())
    AND status = 'pending'
  );

-- ==========================================
-- 8. FIX RLS POLICIES - CLINIC_ONCALL_ENQUIRIES
-- ==========================================

DROP POLICY IF EXISTS "Anyone can submit on-call enquiry" ON clinic_oncall_enquiries;
DROP POLICY IF EXISTS "Admins can view all on-call enquiries" ON clinic_oncall_enquiries;
DROP POLICY IF EXISTS "Admins can update on-call enquiries" ON clinic_oncall_enquiries;

-- Allow both authenticated and anonymous users to submit enquiries, but validate required fields
CREATE POLICY "Users can submit on-call enquiry"
  ON clinic_oncall_enquiries
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (
    clinic_name IS NOT NULL
    AND clinic_name != ''
    AND contact_name IS NOT NULL
    AND contact_name != ''
    AND contact_email IS NOT NULL
    AND contact_email != ''
    AND contact_phone IS NOT NULL
    AND contact_phone != ''
  );

CREATE POLICY "Admins can view all on-call enquiries"
  ON clinic_oncall_enquiries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can update on-call enquiries"
  ON clinic_oncall_enquiries
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- ==========================================
-- 9. FIX FUNCTION SECURITY
-- ==========================================

-- Drop and recreate the function with secure search_path
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

CREATE OR REPLACE FUNCTION update_updated_at_column()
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

-- Recreate triggers that used this function
DO $$
DECLARE
  trigger_record RECORD;
BEGIN
  FOR trigger_record IN
    SELECT
      event_object_table as table_name
    FROM information_schema.triggers
    WHERE trigger_name = 'set_updated_at'
    AND trigger_schema = 'public'
  LOOP
    EXECUTE format('
      DROP TRIGGER IF EXISTS set_updated_at ON %I;
      CREATE TRIGGER set_updated_at
        BEFORE UPDATE ON %I
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    ', trigger_record.table_name, trigger_record.table_name);
  END LOOP;
END $$;
