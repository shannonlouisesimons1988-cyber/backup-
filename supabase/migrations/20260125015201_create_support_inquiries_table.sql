/*
  # Create Support Inquiries Table

  1. New Tables
    - `support_inquiries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, nullable - allows non-logged-in submissions)
      - `name` (text, required)
      - `email` (text, required)
      - `question` (text, required)
      - `status` (text, default: 'pending')
      - `response` (text, nullable)
      - `responded_at` (timestamptz, nullable)
      - `responded_by` (uuid, nullable)
      - `created_at` (timestamptz, default: now())
      - `updated_at` (timestamptz, default: now())

  2. Security
    - Enable RLS on `support_inquiries` table
    - Add policy for authenticated users to view their own inquiries
    - Add policy for public to insert inquiries (allows unauthenticated submissions)
    - Add policy for admins to view and manage all inquiries

  3. Indexes
    - Index on email for faster lookup
    - Index on status for filtering
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS support_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  question text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'answered', 'archived')),
  response text,
  responded_at timestamptz,
  responded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE support_inquiries ENABLE ROW LEVEL SECURITY;

-- Allow anyone (including unauthenticated users) to submit questions
CREATE POLICY "Anyone can submit support inquiries"
  ON support_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow authenticated users to view their own inquiries
CREATE POLICY "Users can view own inquiries"
  ON support_inquiries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Allow admins to view all inquiries
CREATE POLICY "Admins can view all inquiries"
  ON support_inquiries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Allow admins to update inquiries
CREATE POLICY "Admins can update inquiries"
  ON support_inquiries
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_support_inquiries_email ON support_inquiries(email);
CREATE INDEX IF NOT EXISTS idx_support_inquiries_status ON support_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_support_inquiries_created_at ON support_inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_inquiries_user_id ON support_inquiries(user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_support_inquiries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS support_inquiries_updated_at_trigger ON support_inquiries;
CREATE TRIGGER support_inquiries_updated_at_trigger
  BEFORE UPDATE ON support_inquiries
  FOR EACH ROW
  EXECUTE FUNCTION update_support_inquiries_updated_at();