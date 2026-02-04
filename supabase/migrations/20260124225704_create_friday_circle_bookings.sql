/*
  # Create Friday Night Peer Circles Booking System

  1. New Tables
    - `friday_circle_bookings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles, nullable for non-authenticated bookings)
      - `name` (text)
      - `email` (text)
      - `created_at` (timestamptz)
      - `stripe_session_id` (text, nullable)
      - `payment_status` (text)

  2. Security
    - Enable RLS on `friday_circle_bookings` table
    - Add policies for authenticated users to view their own bookings
    - Add policies for admin/facilitators to view all bookings

  3. Indexes
    - Add index on email for faster lookups
    - Add index on user_id for faster queries
*/

CREATE TABLE IF NOT EXISTS friday_circle_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  created_at timestamptz DEFAULT now(),
  stripe_session_id text,
  payment_status text DEFAULT 'pending'
);

ALTER TABLE friday_circle_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own friday bookings"
  ON friday_circle_bookings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR auth.uid() IN (
    SELECT id FROM profiles WHERE role IN ('admin', 'super_admin', 'facilitator', 'senior_facilitator')
  ));

CREATE POLICY "Anyone can insert friday bookings"
  ON friday_circle_bookings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_friday_bookings_email ON friday_circle_bookings(email);
CREATE INDEX IF NOT EXISTS idx_friday_bookings_user_id ON friday_circle_bookings(user_id);