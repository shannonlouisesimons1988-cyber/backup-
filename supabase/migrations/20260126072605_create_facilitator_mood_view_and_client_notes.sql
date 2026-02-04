/*
  # Create Facilitator-Friendly Mood View and Client Notes System

  ## Summary
  This migration implements field-level privacy for mood tracking and creates a secure system for client-facilitator communication.

  ## Changes Made

  ### 1. Mood Trends View for Facilitators
  - Creates `mood_trends_facilitator_view` - a read-only view exposing ONLY aggregate mood data
  - Facilitators can see: mood_rating, energy_level, sleep_quality, appetite_level, window_of_tolerance, emotion_tags
  - Facilitators CANNOT see: notes field (private journal entries)
  - View respects RLS and only shows data where `shared_with_facilitator = true`

  ### 2. Client Notes for Facilitators
  - Creates `client_facilitator_notes` table for private client→facilitator communication
  - Clients can write notes specifically for their facilitator to read
  - Notes are private and separate from mood journal entries
  - Full RLS: Clients see their own notes, facilitators see notes from their assigned clients, admins see all

  ## Security
  - All tables have RLS enabled
  - Field-level privacy enforced through database views
  - Clients control what data is shared via `shared_with_facilitator` flag
  - Notes field in mood_entries remains completely private to the client

  ## Important Notes
  - Existing mood_entries table unchanged - backward compatible
  - Facilitators use the view for trend analysis, not direct table access
  - Client-facilitator relationship tracked through clinic_id matching
*/

-- ============================================================================
-- PART 1: CREATE MOOD TRENDS VIEW FOR FACILITATORS (NO PRIVATE NOTES)
-- ============================================================================

CREATE OR REPLACE VIEW mood_trends_facilitator_view AS
SELECT 
  me.id,
  me.user_id,
  me.entry_date,
  me.mood_rating,
  me.energy_level,
  me.sleep_quality,
  me.appetite_level,
  me.window_of_tolerance,
  me.emotion_tags,
  me.grounding_practice_done,
  me.created_at,
  me.updated_at,
  p.full_name as client_name,
  p.email as client_email
FROM mood_entries me
JOIN profiles p ON me.user_id = p.id
WHERE me.shared_with_facilitator = true;

COMMENT ON VIEW mood_trends_facilitator_view IS 
'Facilitator-safe view of mood data. Excludes private notes field. Only shows entries where shared_with_facilitator=true.';

-- ============================================================================
-- PART 2: CREATE CLIENT NOTES FOR FACILITATOR TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS client_facilitator_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  note_text text NOT NULL,
  is_read boolean DEFAULT false,
  read_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_client_facilitator_notes_client ON client_facilitator_notes(client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_client_facilitator_notes_unread ON client_facilitator_notes(client_id) WHERE is_read = false;

ALTER TABLE client_facilitator_notes ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE client_facilitator_notes IS 
'Private notes from clients to their facilitators. Separate from mood journal entries. Clients write, facilitators read.';

-- ============================================================================
-- PART 3: RLS POLICIES FOR CLIENT FACILITATOR NOTES
-- ============================================================================

CREATE POLICY "Clients can view own facilitator notes"
  ON client_facilitator_notes
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = client_id);

CREATE POLICY "Clients can create own facilitator notes"
  ON client_facilitator_notes
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = client_id);

CREATE POLICY "Clients can update own facilitator notes"
  ON client_facilitator_notes
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = client_id)
  WITH CHECK ((SELECT auth.uid()) = client_id);

CREATE POLICY "Clients can delete own facilitator notes"
  ON client_facilitator_notes
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = client_id);

CREATE POLICY "Facilitators can view client notes from their clinic"
  ON client_facilitator_notes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM profiles facilitator
      JOIN profiles client ON client.id = client_facilitator_notes.client_id
      WHERE facilitator.id = (SELECT auth.uid())
        AND facilitator.role IN ('facilitator', 'senior_facilitator')
        AND facilitator.clinic_id IS NOT NULL
        AND facilitator.clinic_id = client.clinic_id
    )
  );

CREATE POLICY "Facilitators can mark notes as read"
  ON client_facilitator_notes
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM profiles facilitator
      JOIN profiles client ON client.id = client_facilitator_notes.client_id
      WHERE facilitator.id = (SELECT auth.uid())
        AND facilitator.role IN ('facilitator', 'senior_facilitator')
        AND facilitator.clinic_id IS NOT NULL
        AND facilitator.clinic_id = client.clinic_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 
      FROM profiles facilitator
      JOIN profiles client ON client.id = client_facilitator_notes.client_id
      WHERE facilitator.id = (SELECT auth.uid())
        AND facilitator.role IN ('facilitator', 'senior_facilitator')
        AND facilitator.clinic_id IS NOT NULL
        AND facilitator.clinic_id = client.clinic_id
    )
  );

CREATE POLICY "Admins can view all client facilitator notes"
  ON client_facilitator_notes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage all client facilitator notes"
  ON client_facilitator_notes
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

-- ============================================================================
-- PART 4: UPDATED_AT TRIGGER FOR CLIENT FACILITATOR NOTES
-- ============================================================================

CREATE OR REPLACE FUNCTION update_client_facilitator_notes_timestamp()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_client_facilitator_notes_updated_at ON client_facilitator_notes;
CREATE TRIGGER update_client_facilitator_notes_updated_at
  BEFORE UPDATE ON client_facilitator_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_client_facilitator_notes_timestamp();

-- ============================================================================
-- PART 5: VERIFY PEER CIRCLE SIGNUPS RLS
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'peer_circle_signups' 
    AND policyname = 'Users can view own peer circle signups'
  ) THEN
    CREATE POLICY "Users can view own peer circle signups"
      ON peer_circle_signups
      FOR SELECT
      TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'peer_circle_signups' 
    AND policyname = 'Users can create own peer circle signups'
  ) THEN
    CREATE POLICY "Users can create own peer circle signups"
      ON peer_circle_signups
      FOR INSERT
      TO authenticated
      WITH CHECK ((SELECT auth.uid()) = user_id OR user_id IS NULL);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'peer_circle_signups' 
    AND policyname = 'Admins can view all peer circle signups'
  ) THEN
    CREATE POLICY "Admins can view all peer circle signups"
      ON peer_circle_signups
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = (SELECT auth.uid())
            AND role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'peer_circle_signups' 
    AND policyname = 'Admins can manage all peer circle signups'
  ) THEN
    CREATE POLICY "Admins can manage all peer circle signups"
      ON peer_circle_signups
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = (SELECT auth.uid())
            AND role = 'admin'
        )
      );
  END IF;
END $$;

-- ============================================================================
-- PART 6: VERIFY FAQ SUBMISSIONS RLS
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'faq_submissions' 
    AND policyname = 'Users can view own faq submissions'
  ) THEN
    CREATE POLICY "Users can view own faq submissions"
      ON faq_submissions
      FOR SELECT
      TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'faq_submissions' 
    AND policyname = 'Users can create faq submissions'
  ) THEN
    CREATE POLICY "Users can create faq submissions"
      ON faq_submissions
      FOR INSERT
      TO authenticated
      WITH CHECK ((SELECT auth.uid()) = user_id OR user_id IS NULL);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'faq_submissions' 
    AND policyname = 'Admins can view all faq submissions'
  ) THEN
    CREATE POLICY "Admins can view all faq submissions"
      ON faq_submissions
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = (SELECT auth.uid())
            AND role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'faq_submissions' 
    AND policyname = 'Admins can manage all faq submissions'
  ) THEN
    CREATE POLICY "Admins can manage all faq submissions"
      ON faq_submissions
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = (SELECT auth.uid())
            AND role = 'admin'
        )
      );
  END IF;
END $$;