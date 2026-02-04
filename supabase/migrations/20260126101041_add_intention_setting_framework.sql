/*
  # Add Intention-Setting Framework Support

  1. Changes
    - Adds 'Intention-Setting' as a valid framework option to integration_journal_entries
    - Updates the CHECK constraint to include the new framework type

  2. Security
    - No security changes needed
    - Existing RLS policies continue to apply

  3. Important Notes
    - This enables users to save intention setting prompts and responses
    - Responses are stored in the same table as other integration journal entries
    - Users can share intention responses with facilitators via shared_with_facilitator flag
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE table_name = 'integration_journal_entries' 
    AND constraint_name = 'integration_journal_entries_framework_check'
  ) THEN
    ALTER TABLE integration_journal_entries 
    DROP CONSTRAINT integration_journal_entries_framework_check;
  END IF;
END $$;

ALTER TABLE integration_journal_entries 
ADD CONSTRAINT integration_journal_entries_framework_check 
CHECK (framework IN ('ACE', 'ACT', 'IFS', 'Somatic', 'Multi-Framework', 'Intention-Setting'));