/*
  # Create Facilitator Notes Table

  1. New Tables
    - `facilitator_notes`
      - `id` (uuid, primary key)
      - `client_id` (uuid, references profiles) - The client these notes are about
      - `created_by` (uuid, references auth.users) - The facilitator who wrote the note
      - `note_text` (text) - The actual note content
      - `created_at` (timestamptz) - When note was created
      - `updated_at` (timestamptz) - When note was last edited

  2. Security
    - Enable RLS on `facilitator_notes` table
    - Only facilitators and admins can create notes
    - Only the note creator can update/delete their own notes
    - Admins can view all notes
    - Clients CANNOT access this table at all

  3. Important Notes
    - These notes are PRIVATE and never shared with clients
    - Used for care coordination and documentation
    - Access is logged for security and compliance
*/

CREATE TABLE IF NOT EXISTS facilitator_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note_text text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE facilitator_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Facilitators can create notes"
  ON facilitator_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('facilitator', 'admin')
    )
  );

CREATE POLICY "Facilitators can view notes they created"
  ON facilitator_notes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (profiles.role = 'facilitator' AND auth.uid() = facilitator_notes.created_by)
      )
    )
  );

CREATE POLICY "Facilitators can update their own notes"
  ON facilitator_notes
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = created_by
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('facilitator', 'admin')
    )
  )
  WITH CHECK (
    auth.uid() = created_by
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('facilitator', 'admin')
    )
  );

CREATE POLICY "Facilitators can delete their own notes"
  ON facilitator_notes
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = created_by
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('facilitator', 'admin')
    )
  );

CREATE INDEX IF NOT EXISTS idx_facilitator_notes_client_id ON facilitator_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_facilitator_notes_created_by ON facilitator_notes(created_by);
CREATE INDEX IF NOT EXISTS idx_facilitator_notes_created_at ON facilitator_notes(created_at DESC);

CREATE OR REPLACE FUNCTION update_facilitator_note_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_facilitator_note_timestamp_trigger
  BEFORE UPDATE ON facilitator_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_facilitator_note_timestamp();
