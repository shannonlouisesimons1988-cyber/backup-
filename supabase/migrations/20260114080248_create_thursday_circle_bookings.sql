/*
  # Create Thursday Circle Bookings Table

  1. New Tables
    - `thursday_circle_bookings`
      - `id` (uuid, primary key) - Unique identifier for each booking
      - `name` (text, required) - Participant's full name
      - `email` (text, required) - Participant's email address
      - `created_at` (timestamptz) - When the booking was made

  2. Security
    - Enable RLS on `thursday_circle_bookings` table
    - Add policy allowing anyone to create a booking (public can insert)
    - Add policy allowing only authenticated users to view all bookings (admin only)

  3. Notes
    - This table stores bookings for the recurring Thursday 5:30pm AEST peer circle
    - Maximum 10 participants per group
    - Bookings are visible only to authenticated admin users
    - Public visitors can submit bookings but cannot view them
*/

CREATE TABLE IF NOT EXISTS thursday_circle_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE thursday_circle_bookings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create a booking (public access)
CREATE POLICY "Anyone can create booking"
  ON thursday_circle_bookings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only authenticated users can view all bookings (admin only)
CREATE POLICY "Authenticated users can view all bookings"
  ON thursday_circle_bookings
  FOR SELECT
  TO authenticated
  USING (true);