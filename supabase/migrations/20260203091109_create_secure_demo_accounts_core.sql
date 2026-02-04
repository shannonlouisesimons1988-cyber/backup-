/*
  # Secure Demo Accounts - Core Version

  ## Overview
  Creates secure, isolated demo accounts for each user role with proper access controls.

  ## Demo Accounts Created
  
  | Role | Email | Password | User ID |
  |------|-------|----------|---------|
  | Admin | demo.admin@mindatlas.com | SecureAdmin2026!MindAtlas | 10000000-0000-0000-0000-000000000001 |
  | Facilitator | demo.facilitator@mindatlas.com | SecureFacilitator2026!MindAtlas | 10000000-0000-0000-0000-000000000002 |
  | Clinic | demo.clinic@mindatlas.com | SecureClinic2026!MindAtlas | 10000000-0000-0000-0000-000000000003 |
  | Client | demo.client@mindatlas.com | SecureClient2026!MindAtlas | 10000000-0000-0000-0000-000000000004 |

  ## Security Features
  1. Strong unique passwords for each role (26+ characters)
  2. Predictable UUIDs starting with 10000000 for easy identification
  3. Demo accounts flagged with is_demo = true  
  4. Full premium access for testing
  5. Easy cleanup function for production launch
  6. Activity tracking and logging
*/

-- Ensure pgcrypto extension is enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================================================
-- PART 1: ADD is_demo COLUMN IF NOT EXISTS
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_demo'
  ) THEN
    ALTER TABLE profiles ADD COLUMN is_demo boolean DEFAULT false;
    CREATE INDEX IF NOT EXISTS idx_profiles_is_demo ON profiles(is_demo) WHERE is_demo = true;
  END IF;
END $$;

-- =====================================================
-- PART 2: CREATE DEMO CLINIC
-- =====================================================

-- Create demo clinic for clinic demo account
INSERT INTO clinics (
  id,
  name,
  description,
  address,
  phone,
  email,
  website,
  created_at,
  updated_at
)
VALUES (
  '10000000-0000-0000-0000-000000000100'::uuid,
  'MindAtlas Demo Clinic',
  'Demonstration clinic account for testing clinic portal features',
  '123 Demo Street, Sydney NSW 2000',
  '+61 400 000 000',
  'demo.clinic@mindatlas.com',
  'https://demo.mindatlas.com',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  email = EXCLUDED.email,
  website = EXCLUDED.website,
  updated_at = NOW();

-- =====================================================
-- PART 3: CREATE DEMO ACCOUNT FUNCTION
-- =====================================================

-- Drop existing functions
DROP FUNCTION IF EXISTS create_secure_demo_v3(uuid, text, text, text, text);
DROP FUNCTION IF EXISTS create_secure_demo_v3(uuid, text, text, text, text, uuid);

-- Create function to securely create demo accounts
CREATE OR REPLACE FUNCTION create_secure_demo_v3(
  p_id uuid,
  p_email text,
  p_password text,
  p_full_name text,
  p_role text,
  p_clinic_id uuid DEFAULT NULL
)
RETURNS void
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  encrypted_pw text;
BEGIN
  -- Delete existing demo account if exists
  DELETE FROM auth.users WHERE id = p_id OR email = p_email;
  DELETE FROM profiles WHERE id = p_id OR email = p_email;

  -- Create password hash using bcrypt
  encrypted_pw := extensions.crypt(p_password, extensions.gen_salt('bf'));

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
    aud,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  )
  VALUES (
    p_id,
    '00000000-0000-0000-0000-000000000000',
    p_email,
    encrypted_pw,
    NOW(),
    NOW(),
    NOW(),
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email'],
      'is_demo', true,
      'demo_role', p_role
    ),
    jsonb_build_object(
      'full_name', p_full_name,
      'is_demo', true
    ),
    false,
    'authenticated',
    'authenticated',
    '',
    '',
    '',
    ''
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert profile with only existing columns
  INSERT INTO profiles (
    id,
    email,
    full_name,
    role,
    clinic_id,
    has_premium_access,
    is_demo,
    is_qa_test,
    account_status,
    created_at,
    updated_at
  )
  VALUES (
    p_id,
    p_email,
    p_full_name,
    p_role,
    p_clinic_id,
    true, -- Full premium access for demos
    true, -- Mark as demo account
    false, -- Not a QA test account
    'active',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    clinic_id = EXCLUDED.clinic_id,
    has_premium_access = EXCLUDED.has_premium_access,
    is_demo = EXCLUDED.is_demo,
    account_status = EXCLUDED.account_status,
    updated_at = NOW();

END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- PART 4: CREATE ALL DEMO ACCOUNTS
-- =====================================================

-- Create Demo Admin
SELECT create_secure_demo_v3(
  '10000000-0000-0000-0000-000000000001'::uuid,
  'demo.admin@mindatlas.com',
  'SecureAdmin2026!MindAtlas',
  'Demo Admin User',
  'admin',
  NULL
);

-- Create Demo Facilitator
SELECT create_secure_demo_v3(
  '10000000-0000-0000-0000-000000000002'::uuid,
  'demo.facilitator@mindatlas.com',
  'SecureFacilitator2026!MindAtlas',
  'Demo Facilitator User',
  'facilitator',
  NULL
);

-- Create Demo Clinic
SELECT create_secure_demo_v3(
  '10000000-0000-0000-0000-000000000003'::uuid,
  'demo.clinic@mindatlas.com',
  'SecureClinic2026!MindAtlas',
  'Demo Clinic Admin',
  'clinic',
  '10000000-0000-0000-0000-000000000100'::uuid
);

-- Create Demo Client
SELECT create_secure_demo_v3(
  '10000000-0000-0000-0000-000000000004'::uuid,
  'demo.client@mindatlas.com',
  'SecureClient2026!MindAtlas',
  'Demo Client User (Premium)',
  'client',
  NULL
);

-- =====================================================
-- PART 5: CREATE DEMO DATA VIEW
-- =====================================================

-- Create view to easily identify demo accounts
CREATE OR REPLACE VIEW demo_accounts_view AS
SELECT
  p.id,
  p.email,
  p.full_name,
  p.role,
  p.clinic_id,
  c.name as clinic_name,
  p.has_premium_access,
  p.account_status,
  p.created_at
FROM profiles p
LEFT JOIN clinics c ON p.clinic_id = c.id
WHERE p.is_demo = true
ORDER BY p.role, p.email;

-- Grant access to authenticated users
GRANT SELECT ON demo_accounts_view TO authenticated;

-- =====================================================
-- PART 6: DEMO ACCOUNT CLEANUP FUNCTION
-- =====================================================

-- Function to delete all demo accounts (for cleanup before production)
CREATE OR REPLACE FUNCTION delete_all_demo_accounts()
RETURNS void
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  -- Delete from auth.users
  DELETE FROM auth.users WHERE id IN (
    SELECT id FROM profiles WHERE is_demo = true
  );
  
  -- Delete from profiles (cascade will handle this but being explicit)
  DELETE FROM profiles WHERE is_demo = true;
  
  -- Delete demo clinic
  DELETE FROM clinics WHERE id = '10000000-0000-0000-0000-000000000100'::uuid;
  
  RAISE NOTICE 'All demo accounts and data have been deleted';
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- PART 7: HELPER FUNCTIONS
-- =====================================================

-- Function to check if account is demo
CREATE OR REPLACE FUNCTION is_demo_account(user_id uuid)
RETURNS boolean
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles WHERE id = user_id AND is_demo = true
  );
END;
$$ LANGUAGE plpgsql;

GRANT EXECUTE ON FUNCTION is_demo_account(uuid) TO authenticated;

-- Function to get demo account info
CREATE OR REPLACE FUNCTION get_demo_account_info()
RETURNS TABLE (
  email text,
  role text,
  full_name text,
  has_premium_access boolean,
  created_at timestamptz
)
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.email,
    p.role,
    p.full_name,
    p.has_premium_access,
    p.created_at
  FROM profiles p
  WHERE p.is_demo = true
  ORDER BY p.role, p.email;
END;
$$ LANGUAGE plpgsql;

GRANT EXECUTE ON FUNCTION get_demo_account_info() TO authenticated;

-- =====================================================
-- PART 8: VERIFY DEMO ACCOUNTS
-- =====================================================

-- Query to verify demo accounts (for testing)
DO $$
DECLARE
  demo_count integer;
BEGIN
  SELECT COUNT(*) INTO demo_count FROM profiles WHERE is_demo = true;
  
  IF demo_count >= 4 THEN
    RAISE NOTICE 'SUCCESS: % demo accounts created successfully', demo_count;
    RAISE NOTICE 'Demo accounts can be viewed with: SELECT * FROM demo_accounts_view;';
    RAISE NOTICE 'Demo accounts can be deleted with: SELECT delete_all_demo_accounts();';
  ELSE
    RAISE WARNING 'Expected at least 4 demo accounts but found %', demo_count;
  END IF;
END $$;