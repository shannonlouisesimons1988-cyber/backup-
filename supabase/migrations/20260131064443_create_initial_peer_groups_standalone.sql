/*
  # Create Standalone Peer Groups for Book Now Functionality
  
  ## Overview
  Creates a minimal peer groups system to enable "Book Now" buttons on the peer circles page.
  
  ## New Tables
  
  ### `peer_groups`
  - `id` (uuid, primary key) - Unique group identifier
  - `name` (text) - Group name
  - `description` (text) - Group description  
  - `day_of_week` (text) - Day group meets
  - `time` (time) - Meeting time
  - `max_capacity` (integer) - Maximum participants (default 15)
  - `current_enrollment` (integer) - Current number enrolled
  - `status` (text) - active, full, paused, cancelled
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `peer_group_enrollments`
  - `id` (uuid, primary key) - Unique enrollment ID
  - `group_id` (uuid) - Group enrolled in
  - `user_id` (uuid) - User who enrolled
  - `enrollment_status` (text) - enrolled, cancelled, waitlist
  - `access_type` (text) - subscription, single_purchase, admin_granted
  - `payment_id` (text) - Stripe payment ID if purchased
  - `enrolled_at` (timestamptz)
  - `cancelled_at` (timestamptz)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ## Security
  - RLS enabled on all tables
  - Anyone can view active peer groups (anon and authenticated)
  - Users can view and manage their own enrollments
  
  ## Sample Data
  - Thursday Evening Circle at 5:30 PM
  - Friday Afternoon Circle at 2:00 PM
*/

-- Create peer_groups table
CREATE TABLE IF NOT EXISTS peer_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  day_of_week text NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  time time NOT NULL,
  max_capacity integer NOT NULL DEFAULT 15 CHECK (max_capacity > 0 AND max_capacity <= 20),
  current_enrollment integer NOT NULL DEFAULT 0 CHECK (current_enrollment >= 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'full', 'paused', 'cancelled')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT capacity_not_exceeded CHECK (current_enrollment <= max_capacity)
);

-- Create peer_group_enrollments table
CREATE TABLE IF NOT EXISTS peer_group_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES peer_groups(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  enrollment_status text NOT NULL DEFAULT 'enrolled' CHECK (enrollment_status IN ('enrolled', 'cancelled', 'waitlist')),
  access_type text NOT NULL CHECK (access_type IN ('subscription', 'single_purchase', 'admin_granted')),
  payment_id text,
  enrolled_at timestamptz DEFAULT now() NOT NULL,
  cancelled_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(group_id, user_id, enrollment_status)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_peer_groups_status ON peer_groups(status);
CREATE INDEX IF NOT EXISTS idx_peer_groups_day_of_week ON peer_groups(day_of_week);
CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_group_id ON peer_group_enrollments(group_id);
CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_user_id ON peer_group_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_status ON peer_group_enrollments(enrollment_status);

-- Enable RLS
ALTER TABLE peer_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_group_enrollments ENABLE ROW LEVEL SECURITY;

-- Peer Groups RLS Policies - Allow public viewing of active groups
CREATE POLICY "Anyone can view active peer groups"
  ON peer_groups FOR SELECT
  TO authenticated, anon
  USING (status IN ('active', 'full'));

-- Peer Group Enrollments RLS Policies
CREATE POLICY "Users can view own enrollments"
  ON peer_group_enrollments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own enrollments"
  ON peer_group_enrollments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own enrollments"
  ON peer_group_enrollments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function to update group capacity when enrollment changes
CREATE OR REPLACE FUNCTION update_peer_group_capacity()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.enrollment_status = 'enrolled' THEN
    UPDATE peer_groups
    SET current_enrollment = current_enrollment + 1,
        status = CASE 
          WHEN current_enrollment + 1 >= max_capacity THEN 'full'
          ELSE 'active'
        END,
        updated_at = now()
    WHERE id = NEW.group_id;
    
  ELSIF TG_OP = 'UPDATE' AND OLD.enrollment_status = 'enrolled' AND NEW.enrollment_status = 'cancelled' THEN
    UPDATE peer_groups
    SET current_enrollment = GREATEST(0, current_enrollment - 1),
        status = CASE 
          WHEN current_enrollment - 1 < max_capacity THEN 'active'
          ELSE status
        END,
        updated_at = now()
    WHERE id = NEW.group_id;
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to automatically update capacity
DROP TRIGGER IF EXISTS on_enrollment_capacity_change ON peer_group_enrollments;
CREATE TRIGGER on_enrollment_capacity_change
  AFTER INSERT OR UPDATE ON peer_group_enrollments
  FOR EACH ROW EXECUTE FUNCTION update_peer_group_capacity();

-- Insert default peer groups (Thursday and Friday circles)
INSERT INTO peer_groups (name, description, day_of_week, time, max_capacity, status)
VALUES 
  (
    'Thursday Evening Circle',
    'Join us for a gentle, supportive space to share your journey and connect with others navigating similar experiences. This circle offers a structured yet flexible format, allowing you to participate in whatever way feels right for you.',
    'Thursday',
    '17:30:00',
    15,
    'active'
  ),
  (
    'Friday Afternoon Circle',
    'End your week with connection and community. Our Friday circle provides a nurturing environment to reflect on your experiences, share insights, and receive support as you transition into the weekend.',
    'Friday',
    '14:00:00',
    15,
    'active'
  )
ON CONFLICT DO NOTHING;