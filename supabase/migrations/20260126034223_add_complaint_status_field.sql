/*
  # Add status field to complaints table

  1. Changes
    - Add `status` column to complaints table with values: pending, in_review, resolved, closed
    - This provides clearer status tracking beyond just boolean flags

  2. Purpose
    - Better complaint lifecycle management
    - Clearer admin workflow
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'complaints' AND column_name = 'status'
  ) THEN
    ALTER TABLE complaints ADD COLUMN status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'resolved', 'closed'));
    CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
  END IF;
END $$;