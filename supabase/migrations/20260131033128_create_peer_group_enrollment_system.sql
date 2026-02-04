/*
  # Create Peer Group Enrollment System with Capacity Management

  ## Overview
  Creates a comprehensive enrollment system for peer groups with:
  - Capacity tracking (15 participants max)
  - Subscription/plan-based access control
  - Atomic enrollment to prevent race conditions
  - Admin notifications for all enrollments
  - Audit trail for enrollment attempts

  ## New Tables

  ### `peer_groups`
  - `id` (uuid, primary key) - Unique group identifier
  - `name` (text) - Group name (e.g., "Thursday Evening Circle")
  - `description` (text, nullable) - Group description
  - `day_of_week` (text) - Day group meets (Thursday, Friday, etc.)
  - `time` (time) - Meeting time
  - `max_capacity` (integer, default 15) - Maximum participants
  - `current_enrollment` (integer, default 0) - Current number enrolled
  - `status` (text) - active, full, paused, cancelled
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `peer_group_enrollments`
  - `id` (uuid, primary key) - Unique enrollment ID
  - `group_id` (uuid, references peer_groups) - Group enrolled in
  - `user_id` (uuid, references auth.users) - User who enrolled
  - `enrollment_status` (text) - enrolled, cancelled, waitlist
  - `access_type` (text) - subscription, single_purchase, admin_granted
  - `payment_id` (text, nullable) - Stripe payment ID if purchased
  - `enrolled_at` (timestamptz) - When they enrolled
  - `cancelled_at` (timestamptz, nullable) - If/when cancelled
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `enrollment_notifications`
  - `id` (uuid, primary key) - Notification ID
  - `enrollment_id` (uuid, references peer_group_enrollments) - Related enrollment
  - `user_id` (uuid) - User who enrolled
  - `group_id` (uuid) - Group enrolled in
  - `notification_type` (text) - new_enrollment, cancellation, payment_received
  - `payment_type` (text, nullable) - subscription, single_purchase, admin_granted
  - `read_status` (boolean, default false) - Whether admin has read it
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can view their own enrollments
  - Admins and facilitators can view all enrollments
  - Atomic capacity checking via database constraints and functions

  ## Functions
  - `enroll_in_peer_group` - Atomically checks capacity and enrolls user
  - `cancel_peer_group_enrollment` - Cancels enrollment and updates capacity
  - `check_user_peer_group_access` - Verifies if user has access via subscription

  ## Notes
  - Prevents double-enrollment via unique constraint
  - Transaction-safe enrollment to prevent race conditions
  - Automatically creates admin notifications on enrollment
  - Tracks capacity in real-time with triggers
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

-- Create enrollment_notifications table
CREATE TABLE IF NOT EXISTS enrollment_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid REFERENCES peer_group_enrollments(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  group_id uuid REFERENCES peer_groups(id) ON DELETE CASCADE NOT NULL,
  notification_type text NOT NULL CHECK (notification_type IN ('new_enrollment', 'cancellation', 'payment_received')),
  payment_type text CHECK (payment_type IN ('subscription', 'single_purchase', 'admin_granted')),
  read_status boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_peer_groups_status ON peer_groups(status);
CREATE INDEX IF NOT EXISTS idx_peer_groups_day_of_week ON peer_groups(day_of_week);
CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_group_id ON peer_group_enrollments(group_id);
CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_user_id ON peer_group_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_peer_group_enrollments_status ON peer_group_enrollments(enrollment_status);
CREATE INDEX IF NOT EXISTS idx_enrollment_notifications_user_id ON enrollment_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_notifications_read_status ON enrollment_notifications(read_status);
CREATE INDEX IF NOT EXISTS idx_enrollment_notifications_created_at ON enrollment_notifications(created_at DESC);

-- Enable RLS
ALTER TABLE peer_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_group_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollment_notifications ENABLE ROW LEVEL SECURITY;

-- Peer Groups RLS Policies
CREATE POLICY "Anyone can view active peer groups"
  ON peer_groups FOR SELECT
  TO authenticated, anon
  USING (status IN ('active', 'full'));

CREATE POLICY "Admins can manage peer groups"
  ON peer_groups FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Peer Group Enrollments RLS Policies
CREATE POLICY "Users can view own enrollments"
  ON peer_group_enrollments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins and facilitators can view all enrollments"
  ON peer_group_enrollments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator', 'senior_facilitator')
    )
  );

CREATE POLICY "Users can insert own enrollments"
  ON peer_group_enrollments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own enrollments"
  ON peer_group_enrollments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Enrollment Notifications RLS Policies
CREATE POLICY "Admins can view all enrollment notifications"
  ON enrollment_notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator', 'senior_facilitator')
    )
  );

CREATE POLICY "System can insert notifications"
  ON enrollment_notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update notifications"
  ON enrollment_notifications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'facilitator', 'senior_facilitator')
    )
  );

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

-- Function to create notification when someone enrolls
CREATE OR REPLACE FUNCTION create_enrollment_notification()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.enrollment_status = 'enrolled' THEN
    INSERT INTO enrollment_notifications (
      enrollment_id,
      user_id,
      group_id,
      notification_type,
      payment_type
    ) VALUES (
      NEW.id,
      NEW.user_id,
      NEW.group_id,
      'new_enrollment',
      NEW.access_type
    );
  ELSIF TG_OP = 'UPDATE' AND OLD.enrollment_status = 'enrolled' AND NEW.enrollment_status = 'cancelled' THEN
    INSERT INTO enrollment_notifications (
      enrollment_id,
      user_id,
      group_id,
      notification_type,
      payment_type
    ) VALUES (
      NEW.id,
      NEW.user_id,
      NEW.group_id,
      'cancellation',
      NEW.access_type
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to automatically create notifications
DROP TRIGGER IF EXISTS on_enrollment_notification ON peer_group_enrollments;
CREATE TRIGGER on_enrollment_notification
  AFTER INSERT OR UPDATE ON peer_group_enrollments
  FOR EACH ROW EXECUTE FUNCTION create_enrollment_notification();

-- Function to check if user has peer group access via subscription
CREATE OR REPLACE FUNCTION check_user_peer_group_access(p_user_id uuid)
RETURNS boolean AS $$
DECLARE
  v_has_access boolean;
BEGIN
  -- Check if user has premium access
  SELECT COALESCE(has_premium_access, false) INTO v_has_access
  FROM profiles
  WHERE id = p_user_id;
  
  -- If they have premium access, return true
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- Check if user has an active subscription that includes peer groups
  SELECT EXISTS (
    SELECT 1 FROM subscriptions
    WHERE user_id = p_user_id
    AND status = 'active'
    AND current_period_end > now()
    AND plan_type IN ('monthly', 'premium')
  ) INTO v_has_access;
  
  RETURN v_has_access;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function for atomic enrollment (used by edge function)
CREATE OR REPLACE FUNCTION enroll_in_peer_group(
  p_user_id uuid,
  p_group_id uuid,
  p_access_type text,
  p_payment_id text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
  v_current_capacity integer;
  v_max_capacity integer;
  v_enrollment_id uuid;
  v_has_access boolean;
BEGIN
  -- Lock the peer group row to prevent race conditions
  SELECT current_enrollment, max_capacity INTO v_current_capacity, v_max_capacity
  FROM peer_groups
  WHERE id = p_group_id
  FOR UPDATE;
  
  -- Check if group exists
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'group_not_found',
      'message', 'The peer group does not exist'
    );
  END IF;
  
  -- Check capacity
  IF v_current_capacity >= v_max_capacity THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'group_full',
      'message', 'This group is full. Maximum 15 participants allowed.'
    );
  END IF;
  
  -- Check if user is already enrolled
  IF EXISTS (
    SELECT 1 FROM peer_group_enrollments
    WHERE group_id = p_group_id
    AND user_id = p_user_id
    AND enrollment_status = 'enrolled'
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'already_enrolled',
      'message', 'You are already enrolled in this group'
    );
  END IF;
  
  -- Check access for subscription-based enrollment
  IF p_access_type = 'subscription' THEN
    v_has_access := check_user_peer_group_access(p_user_id);
    
    IF NOT v_has_access THEN
      RETURN jsonb_build_object(
        'success', false,
        'error', 'no_access',
        'message', 'You need an active subscription to join peer groups',
        'requires_payment', true
      );
    END IF;
  END IF;
  
  -- Create enrollment
  INSERT INTO peer_group_enrollments (
    group_id,
    user_id,
    enrollment_status,
    access_type,
    payment_id
  ) VALUES (
    p_group_id,
    p_user_id,
    'enrolled',
    p_access_type,
    p_payment_id
  ) RETURNING id INTO v_enrollment_id;
  
  -- Return success
  RETURN jsonb_build_object(
    'success', true,
    'enrollment_id', v_enrollment_id,
    'message', 'Successfully enrolled in the peer group'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Insert default peer groups (Thursday and Friday circles)
INSERT INTO peer_groups (name, description, day_of_week, time, max_capacity, status)
VALUES 
  ('Thursday Evening Circle', 'Join us for a gentle, supportive space to share your journey and connect with others navigating similar experiences.', 'Thursday', '17:30:00', 15, 'active'),
  ('Friday Afternoon Circle', 'End your week with connection and community. Our Friday circle provides a nurturing environment to reflect on your experiences.', 'Friday', '14:00:00', 15, 'active')
ON CONFLICT DO NOTHING;

-- Add helpful comments
COMMENT ON TABLE peer_groups IS 'Peer groups with capacity tracking and enrollment management';
COMMENT ON TABLE peer_group_enrollments IS 'User enrollments in peer groups with access control and payment tracking';
COMMENT ON TABLE enrollment_notifications IS 'Admin notifications for peer group enrollments and cancellations';
COMMENT ON FUNCTION enroll_in_peer_group IS 'Atomically enrolls a user in a peer group with capacity checking';
COMMENT ON FUNCTION check_user_peer_group_access IS 'Checks if user has access to peer groups via subscription or premium';
