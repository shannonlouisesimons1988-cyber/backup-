/*
  # Create Core User Management Tables

  ## Tables Created
  1. **clinics** - Partner clinic organizations
  2. **profiles** - User profile data with roles
  
  ## Roles Supported
  - client, facilitator, clinic, admin, super_admin
*/

-- ================================================================
-- CREATE CLINICS TABLE
-- ================================================================

CREATE TABLE IF NOT EXISTS clinics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- CREATE PROFILES TABLE
-- ================================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'client',
  has_premium_access BOOLEAN DEFAULT false,
  clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
  is_qa_test BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT valid_role CHECK (role IN ('client', 'facilitator', 'clinic', 'admin', 'super_admin'))
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- CREATE INDEXES
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_clinic_id ON profiles(clinic_id);
CREATE INDEX IF NOT EXISTS idx_profiles_is_qa_test ON profiles(is_qa_test);

-- ================================================================
-- CREATE RLS POLICIES
-- ================================================================

-- Clinics policies
CREATE POLICY "Public can view clinic names"
  ON clinics FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage clinics"
  ON clinics FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
    )
  );

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can manage profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('admin', 'super_admin')
    )
  );

-- ================================================================
-- CREATE TRIGGER FOR AUTO PROFILE CREATION
-- ================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'client')
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ================================================================
-- INSERT DEMO CLINIC
-- ================================================================

INSERT INTO clinics (id, name, contact_email, contact_phone, address)
VALUES (
  '00000000-0000-0000-0000-000000000099',
  'Demo Clinic',
  'contact@democlinic.com',
  '555-0100',
  '123 Demo Street, Demo City, DC 12345'
)
ON CONFLICT (id) DO NOTHING;
