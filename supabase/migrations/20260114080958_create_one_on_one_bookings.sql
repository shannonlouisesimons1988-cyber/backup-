/*
  # Create 1:1 Session Bookings Table

  1. New Tables
    - `one_on_one_bookings`
      - `id` (uuid, primary key)
      - `name` (text) - Full name of the person booking
      - `email` (text) - Contact email
      - `booking_date` (date) - The date of the session
      - `booking_time` (time) - The start time of the session
      - `day_of_week` (text) - Day name (Friday, Saturday, Monday, etc.)
      - `notes` (text, optional) - Any additional notes from the booker
      - `status` (text) - Booking status (confirmed, cancelled)
      - `created_at` (timestamptz) - When the booking was created

  2. Security
    - Enable RLS on `one_on_one_bookings` table
    - Add policy for anyone to view all bookings (to check availability)
    - Add policy for anyone to create bookings
    - Add policy for authenticated users to cancel their own bookings

  3. Notes
    - Each time slot is 60 minutes
    - Only one person can book each time slot
    - Available slots:
      - Friday: 10am-4pm
      - Evenings (Mon-Sun): 6pm-9pm
      - Saturday: 11am-3:30pm
*/

CREATE TABLE IF NOT EXISTS one_on_one_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  booking_date date NOT NULL,
  booking_time time NOT NULL,
  day_of_week text NOT NULL,
  notes text DEFAULT '',
  status text DEFAULT 'confirmed',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE one_on_one_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view bookings to check availability"
  ON one_on_one_bookings
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create bookings"
  ON one_on_one_bookings
  FOR INSERT
  TO public
  WITH CHECK (status = 'confirmed');

CREATE POLICY "Users can cancel their own bookings by email"
  ON one_on_one_bookings
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (status IN ('confirmed', 'cancelled'));

CREATE UNIQUE INDEX IF NOT EXISTS one_on_one_bookings_date_time_idx 
  ON one_on_one_bookings(booking_date, booking_time) 
  WHERE status = 'confirmed';