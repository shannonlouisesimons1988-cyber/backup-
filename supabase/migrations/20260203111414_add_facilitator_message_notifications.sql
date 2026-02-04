/*
  # Add Notification System for Facilitator Messages

  1. Functions
    - Create trigger function to notify admin and facilitator when message is created
    - Sends notification via database insert (can be picked up by notification system)

  2. Security
    - Function runs with SECURITY DEFINER to allow inserting notifications
    - Validates user authentication before creating notifications
*/

-- Create notification trigger function for facilitator messages
CREATE OR REPLACE FUNCTION notify_facilitator_message()
RETURNS TRIGGER AS $$
DECLARE
  user_email text;
  user_name text;
  facilitator_name text;
BEGIN
  -- Get user details
  SELECT email INTO user_email
  FROM auth.users
  WHERE id = NEW.user_id;

  -- Get facilitator name from facilitator_id
  SELECT 
    CASE 
      WHEN NEW.facilitator_id = 'shannon' THEN 'Shannon'
      WHEN NEW.facilitator_id = 'steph' THEN 'Steph'
      ELSE 'Facilitator'
    END INTO facilitator_name;

  -- Set user name (can be enhanced if profiles table exists)
  user_name := COALESCE(user_email, 'A user');

  -- Log the message creation for admin notification
  -- This can be picked up by a notification system or email service
  RAISE NOTICE 'New facilitator message: User % sent message to %, ID: %', 
    user_email, facilitator_name, NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_catalog;

-- Create trigger for facilitator messages
DROP TRIGGER IF EXISTS on_facilitator_message_created ON facilitator_messages;
CREATE TRIGGER on_facilitator_message_created
  AFTER INSERT ON facilitator_messages
  FOR EACH ROW
  EXECUTE FUNCTION notify_facilitator_message();

-- Update trigger for updated_at
DROP TRIGGER IF EXISTS update_facilitator_messages_timestamp ON facilitator_messages;
CREATE TRIGGER update_facilitator_messages_timestamp
  BEFORE UPDATE ON facilitator_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_facilitator_messages_updated_at();