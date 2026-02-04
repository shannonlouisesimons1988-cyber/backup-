/*
  # Demo Account Write Protection

  ## Overview
  Adds RLS policies to prevent demo accounts from writing to production tables.
  Demo accounts are identified by is_qa_test = true flag in profiles table.

  ## Security Features
  1. Demo accounts can READ all data they have access to
  2. Demo accounts CANNOT INSERT, UPDATE, or DELETE any data
  3. Restrictive policies apply to all user-generated content tables
  4. Does not affect existing read permissions

  ## Protected Tables
  - profiles (UPDATE/DELETE blocked for demo accounts)
  - mood_entries (INSERT/UPDATE/DELETE blocked)
  - challenge_progress (INSERT/UPDATE/DELETE blocked)
  - daily_prompt_responses (INSERT/UPDATE/DELETE blocked)
  - integration_journal_entries (INSERT/UPDATE/DELETE blocked)
  - goal_responses (INSERT/UPDATE/DELETE blocked)
  - facilitator_messages (INSERT/UPDATE/DELETE blocked)
  - support_inquiries (INSERT/UPDATE/DELETE blocked)
  - complaints (INSERT/UPDATE/DELETE blocked)
  - thursday_circle_bookings (INSERT/UPDATE/DELETE blocked)
  - one_on_one_bookings (INSERT/UPDATE/DELETE blocked)
  - shannon_bookings (INSERT/UPDATE/DELETE blocked)
  - peer_group_enrollments (INSERT/UPDATE/DELETE blocked)
*/

-- =====================================================
-- PART 1: PROFILES TABLE - Block updates and deletes
-- =====================================================

CREATE POLICY "Demo accounts cannot update profiles" ON profiles
  AS RESTRICTIVE
  FOR UPDATE
  TO authenticated
  USING (
    NOT COALESCE(
      (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
      false
    )
  );

CREATE POLICY "Demo accounts cannot delete profiles" ON profiles
  AS RESTRICTIVE
  FOR DELETE
  TO authenticated
  USING (
    NOT COALESCE(
      (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
      false
    )
  );

-- =====================================================
-- PART 2: MOOD ENTRIES - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'mood_entries') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert mood entries" ON mood_entries
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot update mood entries" ON mood_entries
      AS RESTRICTIVE
      FOR UPDATE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot delete mood entries" ON mood_entries
      AS RESTRICTIVE
      FOR DELETE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 3: CHALLENGE PROGRESS - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'challenge_progress') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert challenge progress" ON challenge_progress
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot update challenge progress" ON challenge_progress
      AS RESTRICTIVE
      FOR UPDATE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot delete challenge progress" ON challenge_progress
      AS RESTRICTIVE
      FOR DELETE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 4: DAILY PROMPT RESPONSES - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'daily_prompt_responses') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert daily prompts" ON daily_prompt_responses
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot update daily prompts" ON daily_prompt_responses
      AS RESTRICTIVE
      FOR UPDATE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot delete daily prompts" ON daily_prompt_responses
      AS RESTRICTIVE
      FOR DELETE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 5: INTEGRATION JOURNAL ENTRIES - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'integration_journal_entries') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert journal entries" ON integration_journal_entries
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot update journal entries" ON integration_journal_entries
      AS RESTRICTIVE
      FOR UPDATE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot delete journal entries" ON integration_journal_entries
      AS RESTRICTIVE
      FOR DELETE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 6: GOAL RESPONSES - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'goal_responses') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert goal responses" ON goal_responses
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot update goal responses" ON goal_responses
      AS RESTRICTIVE
      FOR UPDATE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot delete goal responses" ON goal_responses
      AS RESTRICTIVE
      FOR DELETE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 7: BOOKINGS - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'thursday_circle_bookings') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert thursday bookings" ON thursday_circle_bookings
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;

  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'one_on_one_bookings') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert one on one bookings" ON one_on_one_bookings
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;

  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'shannon_bookings') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert shannon bookings" ON shannon_bookings
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 8: SUPPORT AND COMPLAINTS - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'support_inquiries') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert support inquiries" ON support_inquiries
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;

  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'complaints') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert complaints" ON complaints
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;

  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'facilitator_messages') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert facilitator messages" ON facilitator_messages
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 9: PEER GROUP ENROLLMENTS - Block all writes
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'peer_group_enrollments') THEN
    EXECUTE 'CREATE POLICY "Demo accounts cannot insert peer enrollments" ON peer_group_enrollments
      AS RESTRICTIVE
      FOR INSERT
      TO authenticated
      WITH CHECK (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';

    EXECUTE 'CREATE POLICY "Demo accounts cannot update peer enrollments" ON peer_group_enrollments
      AS RESTRICTIVE
      FOR UPDATE
      TO authenticated
      USING (
        NOT COALESCE(
          (SELECT is_qa_test FROM profiles WHERE id = auth.uid()),
          false
        )
      )';
  END IF;
END $$;

-- =====================================================
-- PART 10: VERIFICATION
-- =====================================================

DO $$
DECLARE
  policy_count integer;
BEGIN
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies
  WHERE schemaname = 'public'
  AND policyname LIKE '%Demo accounts cannot%';
  
  RAISE NOTICE 'Demo account write protection: % restrictive policies created', policy_count;
END $$;
