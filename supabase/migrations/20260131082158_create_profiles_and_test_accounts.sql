/*
  # Create Profiles Table and Test Accounts for RBAC

  ## Overview
  1. Creates profiles table with RBAC roles
  2. Creates 4 test accounts with simplified credentials
  3. Sets up proper RLS policies

  ## Test Accounts Created
  
  | Email | Role | Password | Dashboard Redirect |
  |-------|------|----------|-------------------|
  | admin@mindatlas.com | admin | Password123! | /admin-dashboard |
  | facilitator@mindatlas.com | facilitator | Password123! | /facilitator-dashboard |
  | clinic@mindatlas.com | clinic | Password123! | /clinic-dashboard |
  | client@mindatlas.com | client | Password123! | /hub (My Hub) |

  ## Security
  - RLS enabled on profiles table
  - Users can read their own profile
  - Admin can read all profiles
  - Test accounts flagged for easy cleanup
*/

-- Create profiles table if not exists
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'clinic', 'facilitator', 'client')),
  clinic_id uuid,
  has_premium_access boolean DEFAULT false,
  is_qa_test boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_qa_test ON profiles(is_qa_test) WHERE is_qa_test = true;

-- RLS Policies
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "System can insert profiles" ON profiles;
CREATE POLICY "System can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Function to create test accounts
CREATE OR REPLACE FUNCTION create_test_account_v3(
  p_id uuid,
  p_email text,
  p_password text,
  p_full_name text,
  p_role text
)
RETURNS void AS $$
DECLARE
  encrypted_pw text;
BEGIN
  -- Delete existing test account
  DELETE FROM auth.users WHERE email = p_email;

  -- Create password hash
  encrypted_pw := crypt(p_password, gen_salt('bf'));

  -- Insert into auth.users
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role,
    aud
  )
  VALUES (
    p_id,
    '00000000-0000-0000-0000-000000000000',
    p_email,
    encrypted_pw,
    NOW(),
    NOW(),
    NOW(),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email']),
    jsonb_build_object('full_name', p_full_name),
    false,
    'authenticated',
    'authenticated'
  );

  -- Insert profile
  INSERT INTO profiles (id, email, full_name, role, has_premium_access, is_qa_test, created_at, updated_at)
  VALUES (p_id, p_email, p_full_name, p_role, true, true, NOW(), NOW())
  ON CONFLICT (id) DO UPDATE
  SET role = EXCLUDED.role, full_name = EXCLUDED.full_name, has_premium_access = true, is_qa_test = true, updated_at = NOW();

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create test accounts
SELECT create_test_account_v3(
  '30000000-0000-0000-0000-000000000001'::uuid,
  'admin@mindatlas.com',
  'Password123!',
  'Admin Test User',
  'admin'
);

SELECT create_test_account_v3(
  '30000000-0000-0000-0000-000000000002'::uuid,
  'facilitator@mindatlas.com',
  'Password123!',
  'Facilitator Test User',
  'facilitator'
);

SELECT create_test_account_v3(
  '30000000-0000-0000-0000-000000000003'::uuid,
  'clinic@mindatlas.com',
  'Password123!',
  'Clinic Test User',
  'clinic'
);

SELECT create_test_account_v3(
  '30000000-0000-0000-0000-000000000004'::uuid,
  'client@mindatlas.com',
  'Password123!',
  'Client Test User',
  'client'
);

-- Cleanup
DROP FUNCTION IF EXISTS create_test_account_v3;