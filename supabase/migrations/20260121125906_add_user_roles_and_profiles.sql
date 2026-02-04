/*
  # User Roles and Profiles System
  
  ## Overview
  Adds comprehensive role-based access control for MindAtlas platform with four user types:
  admin, clinic, facilitator, and client.
  
  ## Changes to Existing Tables
  
  ### `profiles` (existing - adding columns)
  - `role` (text) - User role: admin, clinic, facilitator, or client (NEW)
  - `clinic_id` (uuid, nullable) - Links staff/clients to their clinic (NEW)
  - `bio` (text, nullable) - User biography (NEW)
  - `avatar_url` (text, nullable) - Profile picture URL (NEW)
  - `phone` (text, nullable) - Contact phone number (NEW)
  
  ## New Tables
  
  ### `clinics`
  - `id` (uuid, primary key) - Unique clinic identifier
  - `name` (text) - Clinic name
  - `description` (text, nullable) - Clinic description
  - `address` (text, nullable) - Physical address
  - `phone` (text, nullable) - Contact phone
  - `email` (text, nullable) - Contact email
  - `website` (text, nullable) - Clinic website
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  
  ### Row Level Security (RLS)
  - Clinics table has RLS enabled
  - Authenticated users can view all clinics
  - Only admins can create/modify clinics
  - Profile policies updated to support role-based access
  - Admins can view and manage all profiles
  - Clinic staff can view profiles within their clinic
*/

-- Create clinics table
CREATE TABLE IF NOT EXISTS clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  address text,
  phone text,
  email text,
  website text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add new columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN role text NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'clinic', 'facilitator', 'client'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'clinic_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN clinic_id uuid REFERENCES clinics(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'bio'
  ) THEN
    ALTER TABLE profiles ADD COLUMN bio text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN avatar_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE profiles ADD COLUMN phone text;
  END IF;
END $$;

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_clinic_id ON profiles(clinic_id);

-- Function to update updated_at timestamp (if not exists)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for clinics updated_at
DROP TRIGGER IF EXISTS on_clinic_updated ON clinics;
CREATE TRIGGER on_clinic_updated
  BEFORE UPDATE ON clinics
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS on clinics
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;

-- Clinics policies
CREATE POLICY "Authenticated users can view clinics"
  ON clinics FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage clinics"
  ON clinics FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Additional profiles policies for role-based access
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'admin'
    )
  );

CREATE POLICY "Clinic staff can view clinic profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    clinic_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('clinic', 'facilitator')
      AND p.clinic_id = profiles.clinic_id
    )
  );

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );
