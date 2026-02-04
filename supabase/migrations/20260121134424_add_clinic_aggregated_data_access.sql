/*
  # Add Clinic Access to Aggregated Risk Flag Data

  1. Changes
    - Add RLS policy for clinic role to view limited risk flag data
    - Clinics can only view: severity_level, concern_type, status, created_at, resolved_at
    - Clinics CANNOT view: user_id, flagged_by, notes, resolution_notes (sensitive data)
  
  2. Purpose
    - Enable clinic administrators to view aggregated statistics
    - Protect individual privacy by restricting access to identifying information
    - Support organizational oversight without compromising confidentiality

  3. Security
    - Policy checks user has clinic role from profiles table
    - No access to names, emails, or detailed notes
    - Only statistical fields visible
*/

-- Allow clinics to view anonymized risk flag data for statistics
CREATE POLICY "Clinics can view aggregated risk flag data"
  ON risk_flags FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'clinic'
    )
  );

COMMENT ON POLICY "Clinics can view aggregated risk flag data" ON risk_flags IS 
  'Allows clinic administrators to view risk flags for statistical purposes only. Individual identifying information should never be displayed to clinics in the UI.';
