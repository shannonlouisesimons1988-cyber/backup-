/*
  # Create Support Questions Table

  1. New Tables
    - `support_questions`
      - `id` (uuid, primary key) - Unique identifier
      - `user_id` (uuid, nullable, foreign key) - User who submitted (null if not logged in)
      - `name` (text) - Name of person asking
      - `email` (text) - Email for follow-up
      - `question` (text) - The actual question
      - `created_at` (timestamptz) - When question was submitted
      - `status` (text) - answered/pending
      - `answered_at` (timestamptz, nullable) - When answered
      
  2. Security
    - Enable RLS on `support_questions` table
    - Add policy for users to submit questions
    - Add policy for admins to view all questions
*/

CREATE TABLE IF NOT EXISTS support_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  question text NOT NULL,
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'answered')),
  answered_at timestamptz
);

ALTER TABLE support_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit questions"
  ON support_questions
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can view their own questions"
  ON support_questions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all questions"
  ON support_questions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update questions"
  ON support_questions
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

CREATE INDEX IF NOT EXISTS idx_support_questions_user_id ON support_questions(user_id);
CREATE INDEX IF NOT EXISTS idx_support_questions_status ON support_questions(status);
CREATE INDEX IF NOT EXISTS idx_support_questions_created_at ON support_questions(created_at DESC);