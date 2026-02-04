/*
  # Add Zoom Meeting Support to Existing Tables
  
  ## Overview
  Adds zoom_link, meeting_id, and meeting_password fields to booking-related tables
  to enable virtual session access for all types of bookings.
  
  ## Tables Modified
  
  1. **bookings**
     - `zoom_link` (text) - Full Zoom meeting URL
     - `meeting_id` (text) - Zoom meeting ID for reference
     - `meeting_password` (text) - Zoom meeting password if required
  
  2. **peer_groups**
     - `zoom_link` (text) - Recurring meeting URL for the group
     - `meeting_id` (text) - Zoom meeting ID for reference
     - `meeting_password` (text) - Zoom meeting password if required
  
  3. **one_on_one_sessions**
     - `zoom_link` (text) - Unique meeting URL for each session
     - `meeting_id` (text) - Zoom meeting ID for reference
     - `meeting_password` (text) - Zoom meeting password if required
  
  ## Security
  - Zoom links are sensitive and only visible to enrolled participants
  - Meeting passwords stored encrypted at rest by Supabase
  - RLS policies ensure only authorized users can access meeting links
  
  ## Admin Functions
  - `set_zoom_link()` function allows admins/facilitators to manually set links
  - Function validates user role before allowing updates
*/

-- Add Zoom fields to bookings table
ALTER TABLE bookings 
  ADD COLUMN IF NOT EXISTS zoom_link text,
  ADD COLUMN IF NOT EXISTS meeting_id text,
  ADD COLUMN IF NOT EXISTS meeting_password text;

-- Add Zoom fields to peer_groups table
ALTER TABLE peer_groups 
  ADD COLUMN IF NOT EXISTS zoom_link text,
  ADD COLUMN IF NOT EXISTS meeting_id text,
  ADD COLUMN IF NOT EXISTS meeting_password text;

-- Add Zoom fields to one_on_one_sessions table
ALTER TABLE one_on_one_sessions 
  ADD COLUMN IF NOT EXISTS zoom_link text,
  ADD COLUMN IF NOT EXISTS meeting_id text,
  ADD COLUMN IF NOT EXISTS meeting_password text;

-- Add indexes for meeting lookups
CREATE INDEX IF NOT EXISTS idx_bookings_meeting_id ON bookings(meeting_id) WHERE meeting_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_peer_groups_meeting_id ON peer_groups(meeting_id) WHERE meeting_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_one_on_one_meeting_id ON one_on_one_sessions(meeting_id) WHERE meeting_id IS NOT NULL;

-- Create function for admins to set Zoom links
CREATE OR REPLACE FUNCTION set_zoom_link(
  p_table_name text,
  p_record_id uuid,
  p_zoom_link text,
  p_meeting_id text DEFAULT NULL,
  p_meeting_password text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
  v_result jsonb;
BEGIN
  -- Check if user has permission (admin, super_admin, facilitator, or senior_facilitator)
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'super_admin', 'facilitator', 'senior_facilitator')
  ) THEN
    RAISE EXCEPTION 'Only administrators and facilitators can set Zoom links';
  END IF;

  -- Update the appropriate table
  CASE p_table_name
    WHEN 'bookings' THEN
      UPDATE bookings
      SET zoom_link = p_zoom_link,
          meeting_id = p_meeting_id,
          meeting_password = p_meeting_password,
          updated_at = now()
      WHERE id = p_record_id
      RETURNING jsonb_build_object(
        'success', true,
        'id', id,
        'zoom_link', zoom_link,
        'meeting_id', meeting_id
      ) INTO v_result;
    
    WHEN 'peer_groups' THEN
      UPDATE peer_groups
      SET zoom_link = p_zoom_link,
          meeting_id = p_meeting_id,
          meeting_password = p_meeting_password,
          updated_at = now()
      WHERE id = p_record_id
      RETURNING jsonb_build_object(
        'success', true,
        'id', id,
        'zoom_link', zoom_link,
        'meeting_id', meeting_id
      ) INTO v_result;
    
    WHEN 'one_on_one_sessions' THEN
      UPDATE one_on_one_sessions
      SET zoom_link = p_zoom_link,
          meeting_id = p_meeting_id,
          meeting_password = p_meeting_password,
          updated_at = now()
      WHERE id = p_record_id
      RETURNING jsonb_build_object(
        'success', true,
        'id', id,
        'zoom_link', zoom_link,
        'meeting_id', meeting_id
      ) INTO v_result;
    
    ELSE
      RAISE EXCEPTION 'Invalid table name: %', p_table_name;
  END CASE;

  IF v_result IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Record not found'
    );
  END IF;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execute permission to authenticated users (function checks role internally)
GRANT EXECUTE ON FUNCTION set_zoom_link TO authenticated;

-- Add comment to function
COMMENT ON FUNCTION set_zoom_link IS 'Allows admins and facilitators to manually set Zoom meeting links for bookings, peer groups, and one-on-one sessions';