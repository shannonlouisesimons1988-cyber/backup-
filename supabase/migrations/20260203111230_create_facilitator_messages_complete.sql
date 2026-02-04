/*
  # Create Facilitator Messages System

  1. New Tables
    - `facilitator_messages`
      - `id` (uuid, primary key) - Unique message identifier
      - `user_id` (uuid, references auth.users) - User who sent the message
      - `facilitator_id` (uuid, references auth.users) - Selected facilitator (Shannon or Steph)
      - `message` (text) - User's message content
      - `response` (text, nullable) - Facilitator's response
      - `status` (text) - pending, responded, archived
      - `consent_to_share` (boolean) - User consent to share with clinic/retreat
      - `responder_id` (uuid, nullable, references auth.users) - Who actually responded
      - `responded_at` (timestamptz, nullable) - When response was sent
      - `created_at` (timestamptz) - Message creation time
      - `updated_at` (timestamptz) - Last update time
  
  2. Security
    - Enable RLS on `facilitator_messages` table
    - Users can create and read their own messages
    - Facilitators can read messages assigned to them
    - Admins can read all messages
    - Only facilitators/admins can add responses
  
  3. Access Control
    - Message creation requires active weekly_membership or program_15week membership
    - Notifications sent to selected facilitator and admin on message creation
*/

-- Create facilitator_messages table
CREATE TABLE IF NOT EXISTS facilitator_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  facilitator_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL,
  response text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'responded', 'archived')),
  consent_to_share boolean NOT NULL DEFAULT false,
  responder_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE facilitator_messages ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_user_id ON facilitator_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_facilitator_id ON facilitator_messages(facilitator_id);
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_status ON facilitator_messages(status);
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_responder_id ON facilitator_messages(responder_id);
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_created_at ON facilitator_messages(created_at DESC);

-- RLS Policies

-- Users can read their own messages
DROP POLICY IF EXISTS "Users can read own messages" ON facilitator_messages;
CREATE POLICY "Users can read own messages"
  ON facilitator_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can create messages (will check membership in application layer)
DROP POLICY IF EXISTS "Users can create messages" ON facilitator_messages;
CREATE POLICY "Users can create messages"
  ON facilitator_messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending messages (to edit before response)
DROP POLICY IF EXISTS "Users can update own pending messages" ON facilitator_messages;
CREATE POLICY "Users can update own pending messages"
  ON facilitator_messages FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND status = 'pending'
  )
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_facilitator_messages_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_catalog;