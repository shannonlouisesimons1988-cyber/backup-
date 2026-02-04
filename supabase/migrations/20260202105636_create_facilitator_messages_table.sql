/*
  # Create Facilitator Messages Table

  1. New Tables
    - `facilitator_messages`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `message` (text) - User's message to facilitator
      - `response` (text, nullable) - Facilitator's response
      - `status` (text) - pending, responded, archived
      - `responder_id` (uuid, nullable, references auth.users) - Facilitator who responded
      - `responded_at` (timestamptz, nullable) - When facilitator responded
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `facilitator_messages` table
    - Users can create and read their own messages
    - Facilitators and admins can read all messages and update with responses
  
  3. Access Control
    - Only available to users with active weekly_membership or program_15week subscription
*/

CREATE TABLE IF NOT EXISTS facilitator_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL,
  response text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'responded', 'archived')),
  responder_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE facilitator_messages ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_facilitator_messages_user_id ON facilitator_messages(user_id);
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

-- Users can create their own messages (if they have active membership)
DROP POLICY IF EXISTS "Users with membership can create messages" ON facilitator_messages;
CREATE POLICY "Users with membership can create messages"
  ON facilitator_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.user_id = auth.uid()
        AND memberships.status = 'active'
        AND memberships.membership_type IN ('weekly_membership', 'program_15week')
    )
  );

-- Facilitators can read all messages
DROP POLICY IF EXISTS "Facilitators can read all messages" ON facilitator_messages;
CREATE POLICY "Facilitators can read all messages"
  ON facilitator_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('facilitator', 'admin')
    )
  );

-- Facilitators can update messages with responses
DROP POLICY IF EXISTS "Facilitators can respond to messages" ON facilitator_messages;
CREATE POLICY "Facilitators can respond to messages"
  ON facilitator_messages FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('facilitator', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('facilitator', 'admin')
    )
  );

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