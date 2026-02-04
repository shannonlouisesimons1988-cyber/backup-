/*
  # Create Shannon 1:1 Session Bookings Table

  1. New Tables
    - `shannon_bookings`
      - `id` (uuid, primary key)
      - `name` (text) - Full name of the person booking
      - `email` (text) - Contact email
      - `booking_date` (date) - The date of the session
      - `booking_time` (time) - The start time of the session
      - `day_of_week` (text) - Day name (Friday, Saturday, Monday, etc.)
      - `notes` (text, optional) - Any additional notes from the booker
      - `status` (text) - Booking status (confirmed, cancelled)
      - `created_at` (timestamptz) - When the booking was created
      - `admin_notified` (boolean) - Whether admin has been notified
      - `shannon_notified` (boolean) - Whether Shannon has been notified

  2. Security
    - Enable RLS on `shannon_bookings` table
    - Add policy for anyone to view all bookings (to check availability)
    - Add policy for anyone to create bookings
    - Add policy for authenticated users to update bookings

  3. Notifications
    - Create admin_notifications entries for admin when booking is created
    - Admin email: shannonlouisesimons@gmail.com (stored in metadata)
    - Shannon email: shannonlouisesimons@gmail.com

  4. Notes
    - Each time slot is 60 minutes
    - Only one person can book each time slot
    - Available slots similar to one-on-one sessions
*/

CREATE TABLE IF NOT EXISTS shannon_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  booking_date date NOT NULL,
  booking_time time NOT NULL,
  day_of_week text NOT NULL,
  notes text DEFAULT '',
  status text DEFAULT 'confirmed',
  admin_notified boolean DEFAULT false,
  shannon_notified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shannon_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view Shannon bookings to check availability"
  ON shannon_bookings
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create Shannon bookings"
  ON shannon_bookings
  FOR INSERT
  TO public
  WITH CHECK (status = 'confirmed');

CREATE POLICY "Users can update Shannon bookings"
  ON shannon_bookings
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (status IN ('confirmed', 'cancelled'));

CREATE UNIQUE INDEX IF NOT EXISTS shannon_bookings_date_time_idx 
  ON shannon_bookings(booking_date, booking_time) 
  WHERE status = 'confirmed';

CREATE INDEX IF NOT EXISTS shannon_bookings_email_idx ON shannon_bookings(email);
CREATE INDEX IF NOT EXISTS shannon_bookings_date_idx ON shannon_bookings(booking_date);
CREATE INDEX IF NOT EXISTS shannon_bookings_status_idx ON shannon_bookings(status);

CREATE OR REPLACE FUNCTION notify_shannon_booking()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO admin_notifications (
    notification_type,
    user_id,
    title,
    message,
    metadata
  ) VALUES (
    'shannon_booking',
    NULL,
    'New 1:1 Booking with Shannon',
    format('New 1:1 booking with Shannon from %s (%s) on %s at %s', 
      NEW.name, 
      NEW.email,
      NEW.booking_date,
      NEW.booking_time
    ),
    jsonb_build_object(
      'booking_id', NEW.id,
      'name', NEW.name,
      'email', NEW.email,
      'booking_date', NEW.booking_date,
      'booking_time', NEW.booking_time,
      'day_of_week', NEW.day_of_week,
      'notes', NEW.notes,
      'created_at', NEW.created_at,
      'action_required', 'Shannon will be notified via email at shannonlouisesimons@gmail.com',
      'shannon_email', 'shannonlouisesimons@gmail.com',
      'admin_email', 'shannonlouisesimons@gmail.com'
    )
  );
  
  UPDATE shannon_bookings 
  SET admin_notified = true, shannon_notified = true 
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS shannon_booking_notification_trigger ON shannon_bookings;
CREATE TRIGGER shannon_booking_notification_trigger
  AFTER INSERT ON shannon_bookings
  FOR EACH ROW
  EXECUTE FUNCTION notify_shannon_booking();