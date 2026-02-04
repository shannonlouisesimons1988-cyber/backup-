/*
  # Create Clinic On-Call Enquiries Table

  1. New Tables
    - `clinic_oncall_enquiries`
      - `id` (uuid, primary key)
      - `clinic_name` (text) - Name of the clinic/retreat
      - `contact_name` (text) - Name of contact person
      - `contact_email` (text) - Email address
      - `contact_phone` (text) - Phone number
      - `message` (text) - Additional details/questions
      - `status` (text) - pending, contacted, completed
      - `admin_notes` (text) - Internal notes for admins
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `actioned_by` (uuid, foreign key to profiles) - Admin who handled it
      - `actioned_at` (timestamptz)

  2. Security
    - Enable RLS
    - Admins can view and manage all enquiries
    - Clinics can view their own enquiries
    - Public can insert new enquiries (for form submission)

  3. Indexes
    - Index on status for filtering pending enquiries
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS clinic_oncall_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_name text NOT NULL,
  contact_name text NOT NULL,
  contact_email text NOT NULL,
  contact_phone text NOT NULL,
  message text DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'completed')),
  admin_notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  actioned_by uuid REFERENCES profiles(id),
  actioned_at timestamptz
);

ALTER TABLE clinic_oncall_enquiries ENABLE ROW LEVEL SECURITY;

-- Index for efficient filtering and sorting
CREATE INDEX IF NOT EXISTS idx_clinic_oncall_enquiries_status ON clinic_oncall_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_clinic_oncall_enquiries_created_at ON clinic_oncall_enquiries(created_at DESC);

-- Public can insert new enquiries (form submissions)
CREATE POLICY "Anyone can submit on-call enquiry"
  ON clinic_oncall_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Admins can view all enquiries
CREATE POLICY "Admins can view all on-call enquiries"
  ON clinic_oncall_enquiries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can update enquiries
CREATE POLICY "Admins can update on-call enquiries"
  ON clinic_oncall_enquiries
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_clinic_oncall_enquiries_updated_at()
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

CREATE TRIGGER update_clinic_oncall_enquiries_updated_at
  BEFORE UPDATE ON clinic_oncall_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION update_clinic_oncall_enquiries_updated_at();