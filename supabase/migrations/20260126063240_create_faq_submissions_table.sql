/*
  # Create FAQ Submissions Table

  1. New Tables
    - `faq_submissions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users, nullable for anonymous users)
      - `name` (text, nullable)
      - `email` (text, nullable)
      - `question` (text, not null)
      - `category` (text, nullable)
      - `is_anonymous` (boolean, default false)
      - `status` (text, not null - pending, answered, published, archived)
      - `answer` (text, nullable)
      - `answered_by` (uuid, foreign key to profiles, nullable)
      - `answered_at` (timestamptz, nullable)
      - `admin_notes` (text, nullable)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `faq_submissions` table
    - Allow authenticated and anonymous users to insert questions
    - Allow users to read their own submissions
    - Allow admins and facilitators to read all submissions
    - Allow admins to update submissions

  3. Purpose
    - Collect user questions for FAQ building
    - Enable admin response and FAQ curation
    - Track which questions have been answered
    - Maintain audit trail of Q&A interactions
*/

CREATE TABLE IF NOT EXISTS faq_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text,
  email text,
  question text NOT NULL,
  category text,
  is_anonymous boolean DEFAULT false NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'published', 'archived')),
  answer text,
  answered_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  answered_at timestamptz,
  admin_notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE faq_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert FAQ submissions"
  ON faq_submissions FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can read own submissions"
  ON faq_submissions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins and facilitators can view all submissions"
  ON faq_submissions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator', 'senior_facilitator')
    )
  );

CREATE POLICY "Admins can update submissions"
  ON faq_submissions FOR UPDATE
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

CREATE INDEX IF NOT EXISTS idx_faq_submissions_user_id ON faq_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_faq_submissions_status ON faq_submissions(status);
CREATE INDEX IF NOT EXISTS idx_faq_submissions_category ON faq_submissions(category);
CREATE INDEX IF NOT EXISTS idx_faq_submissions_created_at ON faq_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_faq_submissions_answered_by ON faq_submissions(answered_by);

COMMENT ON TABLE faq_submissions IS 'User-submitted questions for FAQ building and admin response';
COMMENT ON COLUMN faq_submissions.status IS 'Current status: pending, answered, published, archived';
COMMENT ON COLUMN faq_submissions.is_anonymous IS 'Whether the question was submitted anonymously';