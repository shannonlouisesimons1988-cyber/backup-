/*
  # Create Demo Test Accounts

  ## Test Accounts Created
  
  1. **Admin Account**
     - Email: demo.admin@mindatlas.com
     - Password: Password123!
     - Full access to admin dashboard
  
  2. **Facilitator Account**
     - Email: demo.facilitator@mindatlas.com
     - Password: Password123!
     - Access to facilitator dashboard
  
  3. **Clinic Account**
     - Email: demo.clinic@mindatlas.com
     - Password: Password123!
     - Access to clinic dashboard
  
  4. **Client Account (Premium)**
     - Email: demo.client@mindatlas.com
     - Password: Password123!
     - Full premium access for testing
  
  ## Security Notes
  - All accounts marked with is_qa_test = true
  - All accounts use predictable UUIDs starting with 30000000
  - Easy to identify and delete before production
*/

-- ================================================================
-- CREATE TEST USER AUTH ACCOUNTS
-- ================================================================

-- Note: Password is 'Password123!' (hashed with bcrypt)
-- This is the bcrypt hash for 'Password123!'
DO $$
DECLARE
  admin_id UUID := '30000000-0000-0000-0000-000000000001';
  facilitator_id UUID := '30000000-0000-0000-0000-000000000002';
  clinic_id UUID := '30000000-0000-0000-0000-000000000003';
  client_id UUID := '30000000-0000-0000-0000-000000000004';
  demo_clinic_id UUID := '00000000-0000-0000-0000-000000000099';
  hashed_password TEXT := '$2a$10$ZYq8rJ2QYXqVPJqZ9gK4m.ZxLqBYBFXJqHj7l.F8KHMvKvL8bqZXK';
BEGIN
  
  -- Admin Account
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
    recovery_token
  ) VALUES (
    admin_id,
    '00000000-0000-0000-0000-000000000000',
    'demo.admin@mindatlas.com',
    hashed_password,
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Demo Admin","role":"admin"}',
    false,
    'authenticated',
    'authenticated',
    '',
    ''
  ) ON CONFLICT (id) DO NOTHING;

  -- Facilitator Account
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
    recovery_token
  ) VALUES (
    facilitator_id,
    '00000000-0000-0000-0000-000000000000',
    'demo.facilitator@mindatlas.com',
    hashed_password,
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Demo Facilitator","role":"facilitator"}',
    false,
    'authenticated',
    'authenticated',
    '',
    ''
  ) ON CONFLICT (id) DO NOTHING;

  -- Clinic Account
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
    recovery_token
  ) VALUES (
    clinic_id,
    '00000000-0000-0000-0000-000000000000',
    'demo.clinic@mindatlas.com',
    hashed_password,
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Demo Clinic Admin","role":"clinic"}',
    false,
    'authenticated',
    'authenticated',
    '',
    ''
  ) ON CONFLICT (id) DO NOTHING;

  -- Client Account (Premium)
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
    recovery_token
  ) VALUES (
    client_id,
    '00000000-0000-0000-0000-000000000000',
    'demo.client@mindatlas.com',
    hashed_password,
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Demo Client","role":"client"}',
    false,
    'authenticated',
    'authenticated',
    '',
    ''
  ) ON CONFLICT (id) DO NOTHING;

END $$;

-- ================================================================
-- CREATE PROFILES FOR TEST ACCOUNTS
-- ================================================================

-- Admin Profile
INSERT INTO profiles (id, email, full_name, role, has_premium_access, is_qa_test, clinic_id)
VALUES (
  '30000000-0000-0000-0000-000000000001',
  'demo.admin@mindatlas.com',
  'Demo Admin',
  'admin',
  true,
  true,
  NULL
) ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  has_premium_access = EXCLUDED.has_premium_access,
  is_qa_test = EXCLUDED.is_qa_test;

-- Facilitator Profile
INSERT INTO profiles (id, email, full_name, role, has_premium_access, is_qa_test, clinic_id)
VALUES (
  '30000000-0000-0000-0000-000000000002',
  'demo.facilitator@mindatlas.com',
  'Demo Facilitator',
  'facilitator',
  true,
  true,
  '00000000-0000-0000-0000-000000000099'
) ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  has_premium_access = EXCLUDED.has_premium_access,
  is_qa_test = EXCLUDED.is_qa_test,
  clinic_id = EXCLUDED.clinic_id;

-- Clinic Profile
INSERT INTO profiles (id, email, full_name, role, has_premium_access, is_qa_test, clinic_id)
VALUES (
  '30000000-0000-0000-0000-000000000003',
  'demo.clinic@mindatlas.com',
  'Demo Clinic Admin',
  'clinic',
  true,
  true,
  '00000000-0000-0000-0000-000000000099'
) ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  has_premium_access = EXCLUDED.has_premium_access,
  is_qa_test = EXCLUDED.is_qa_test,
  clinic_id = EXCLUDED.clinic_id;

-- Client Profile (Premium)
INSERT INTO profiles (id, email, full_name, role, has_premium_access, is_qa_test, clinic_id)
VALUES (
  '30000000-0000-0000-0000-000000000004',
  'demo.client@mindatlas.com',
  'Demo Client',
  'client',
  true,
  true,
  NULL
) ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  has_premium_access = EXCLUDED.has_premium_access,
  is_qa_test = EXCLUDED.is_qa_test;
