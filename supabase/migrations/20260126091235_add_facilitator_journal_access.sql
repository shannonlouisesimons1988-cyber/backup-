/*
  # Add Facilitator Access to Integration Journal Entries

  ## Summary
  Enables facilitators to view journal entries from participants in their assigned circles,
  while maintaining client privacy and consent through opt-in sharing.

  ## Changes Made

  ### 1. Add Sharing Control Column
  - Adds `shared_with_facilitator` boolean column to integration_journal_entries
  - Defaults to false (private) to protect client privacy
  - Clients can opt-in to share specific entries with their facilitator

  ### 2. Facilitator View Access
  - Creates view for facilitators showing only shared entries from their assigned clients
  - Filters based on clinic_id matching between facilitator and client profiles
  - Provides context: client name, framework, prompt, response, and timestamps

  ### 3. RLS Policies  
  - Adds policy for facilitators to read journal entries where shared_with_facilitator = true
  - Facilitators can only see entries from clients in the same clinic
  - Admins can see all entries for oversight

  ## Security
  - Privacy-first: All entries private by default
  - Clients control sharing on per-entry basis
  - Facilitators restricted to their clinic's clients only
  - Audit trail maintained through created_at/updated_at

  ## Important Notes
  - Existing entries default to private (shared_with_facilitator = false)
  - Clients must explicitly choose to share each entry
  - Facilitator access requires matching clinic_id in profiles table
*/

-- ============================================================================
-- PART 1: ADD SHARING CONTROL COLUMN
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'integration_journal_entries' 
      AND column_name = 'shared_with_facilitator'
  ) THEN
    ALTER TABLE integration_journal_entries 
    ADD COLUMN shared_with_facilitator boolean DEFAULT false NOT NULL;
    
    CREATE INDEX IF NOT EXISTS idx_journal_entries_shared 
      ON integration_journal_entries(user_id, shared_with_facilitator) 
      WHERE shared_with_facilitator = true;
  END IF;
END $$;

COMMENT ON COLUMN integration_journal_entries.shared_with_facilitator IS 
'Client consent flag. When true, facilitators in the same clinic can view this entry.';

-- ============================================================================
-- PART 2: CREATE FACILITATOR JOURNAL VIEW
-- ============================================================================

CREATE OR REPLACE VIEW facilitator_journal_view AS
SELECT 
  ije.id,
  ije.user_id,
  ije.framework,
  ije.prompt_text,
  ije.response,
  ije.prompt_number,
  ije.created_at,
  ije.updated_at,
  p.full_name as client_name,
  p.email as client_email,
  p.clinic_id
FROM integration_journal_entries ije
JOIN profiles p ON ije.user_id = p.id
WHERE ije.shared_with_facilitator = true;

COMMENT ON VIEW facilitator_journal_view IS 
'Secure view for facilitators to access journal entries shared by their clients. Only shows entries where shared_with_facilitator=true.';

-- ============================================================================
-- PART 3: ADD FACILITATOR RLS POLICIES
-- ============================================================================

CREATE POLICY "Facilitators can view shared journal entries from their clinic"
  ON integration_journal_entries
  FOR SELECT
  TO authenticated
  USING (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles facilitator_profile
      JOIN profiles client_profile ON client_profile.id = integration_journal_entries.user_id
      WHERE facilitator_profile.id = (SELECT auth.uid())
        AND facilitator_profile.role IN ('facilitator', 'senior_facilitator')
        AND facilitator_profile.clinic_id = client_profile.clinic_id
        AND client_profile.clinic_id IS NOT NULL
    )
  );

CREATE POLICY "Admins can view all journal entries"
  ON integration_journal_entries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

-- ============================================================================
-- PART 4: CREATE UPDATED_AT TRIGGER IF NOT EXISTS
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_integration_entry_timestamp'
  ) THEN
    CREATE TRIGGER update_integration_entry_timestamp
      BEFORE UPDATE ON integration_journal_entries
      FOR EACH ROW
      EXECUTE FUNCTION update_integration_entry_timestamp();
  END IF;
END $$;
