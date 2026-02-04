/*
  # Create Complete RBAC System for MindAtlas

  ## Overview
  Creates the complete database schema for the MindAtlas partnership portal with
  role-based access control (RBAC) for admin, clinic, facilitator, and client users.

  ## New Tables

  ### `profiles`
  - `id` (uuid, primary key, references auth.users) - User ID
  - `email` (text) - User email
  - `full_name` (text, nullable) - User full name
  - `role` (text) - User role: admin, clinic, facilitator, or client
  - `clinic_id` (uuid, nullable) - Links user to their clinic
  - `has_premium_access` (boolean) - Premium subscription status
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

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

  ### Updates to `partner_client_referrals`
  - `clinic_id` (uuid, nullable) - Links referrals to specific clinics

  ## Security

  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Profiles: Users can view own profile, admins/clinic staff can view team profiles
  - Clinics: All authenticated users can view, only admins can manage
  - Referrals: Clinics only see their own referrals, admins see all

  ## Notes
  - Uses gen_random_uuid() for primary keys
  - Includes proper indexes for performance
  - Cascading deletes handled appropriately
*/

-- Create clinics table first (no dependencies)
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

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'clinic', 'facilitator', 'client')),
  clinic_id uuid REFERENCES clinics(id) ON DELETE SET NULL,
  has_premium_access boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS on_clinic_updated ON clinics;
CREATE TRIGGER on_clinic_updated
  BEFORE UPDATE ON clinics
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS on_profile_updated ON profiles;
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, has_premium_access)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'client',
    false
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Add clinic_id to partner_client_referrals if table exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'partner_client_referrals'
  ) THEN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_name = 'partner_client_referrals' AND column_name = 'clinic_id'
    ) THEN
      ALTER TABLE partner_client_referrals 
      ADD COLUMN clinic_id uuid REFERENCES clinics(id) ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_clinic_id ON profiles(clinic_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'partner_client_referrals'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_partner_client_referrals_clinic_id ON partner_client_referrals(clinic_id);
    CREATE INDEX IF NOT EXISTS idx_partner_client_referrals_status ON partner_client_referrals(status);
  END IF;
END $$;

-- Enable RLS
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Clinics RLS policies
DROP POLICY IF EXISTS "Authenticated users can view clinics" ON clinics;
CREATE POLICY "Authenticated users can view clinics"
  ON clinics FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage clinics" ON clinics;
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

-- Profiles RLS policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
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

DROP POLICY IF EXISTS "Clinic staff can view clinic profiles" ON profiles;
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

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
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

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Partner referrals RLS policies (if table exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'partner_client_referrals'
  ) THEN
    ALTER TABLE partner_client_referrals ENABLE ROW LEVEL SECURITY;
    
    DROP POLICY IF EXISTS "Anyone can submit referrals" ON partner_client_referrals;
    CREATE POLICY "Anyone can submit referrals"
      ON partner_client_referrals FOR INSERT
      TO public
      WITH CHECK (true);
    
    DROP POLICY IF EXISTS "Admins can view all referrals" ON partner_client_referrals;
    CREATE POLICY "Admins can view all referrals"
      ON partner_client_referrals FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role = 'admin'
        )
      );
    
    DROP POLICY IF EXISTS "Clinics can view own referrals" ON partner_client_referrals;
    CREATE POLICY "Clinics can view own referrals"
      ON partner_client_referrals FOR SELECT
      TO authenticated
      USING (
        clinic_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role IN ('clinic', 'facilitator')
          AND profiles.clinic_id = partner_client_referrals.clinic_id
        )
      );
    
    DROP POLICY IF EXISTS "Admins can update referrals" ON partner_client_referrals;
    CREATE POLICY "Admins can update referrals"
      ON partner_client_referrals FOR UPDATE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role = 'admin'
        )
      );
    
    DROP POLICY IF EXISTS "Clinic staff can update own referrals" ON partner_client_referrals;
    CREATE POLICY "Clinic staff can update own referrals"
      ON partner_client_referrals FOR UPDATE
      TO authenticated
      USING (
        clinic_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role IN ('clinic', 'facilitator')
          AND profiles.clinic_id = partner_client_referrals.clinic_id
        )
      )
      WITH CHECK (
        clinic_id IS NOT NULL
        AND EXISTS (
          SELECT 1 FROM profiles
          WHERE profiles.id = auth.uid()
          AND profiles.role IN ('clinic', 'facilitator')
          AND profiles.clinic_id = partner_client_referrals.clinic_id
        )
      );
  END IF;
END $$;
