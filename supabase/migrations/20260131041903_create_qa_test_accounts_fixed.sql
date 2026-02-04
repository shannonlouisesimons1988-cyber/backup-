/*
  # Create QA Test Accounts for Final System Validation
  
  ## Overview
  Creates 4 QA test accounts for comprehensive system audit before launch.
  
  ## QA Test Accounts Created
  
  | Email | Role | Password | Purpose |
  |-------|------|----------|---------|
  | admin_test@mindatlas.com | admin | QAAdmin2026! | SuperAdmin access, Referral Inbox, Peer Circle tools |
  | facilitator_test@mindatlas.com | facilitator | QAFacilitator2026! | Facilitator Portal, client lists, community alerts |
  | clinic_test@mindatlas.com | clinic | QAClinic2026! | Clinic Portal, Secure Referral Form |
  | client_test@mindatlas.com | client | QAClient2026! | My Hub, I.D. Core Beliefs, Peer Circle (Premium) |
  
  ## Key Features
  - All accounts are flagged as QA test accounts (is_qa_test = true)
  - All accounts have full premium access for testing
  - client_test has challenge access for paywall testing
  - Easily identifiable and deletable before launch via is_qa_test flag
  
  ## Security Notes
  - QA accounts are isolated and clearly flagged
  - All accounts have strong test passwords
  - All accounts can be bulk deleted via is_qa_test flag
  - UUIDs start with '10000000' for easy identification
*/

-- Add is_qa_test flag to profiles table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'is_qa_test'
  ) THEN
    ALTER TABLE profiles ADD COLUMN is_qa_test boolean DEFAULT false;
    CREATE INDEX IF NOT EXISTS idx_profiles_is_qa_test ON profiles(is_qa_test) WHERE is_qa_test = true;
  END IF;
END $$;

-- Create function to set up QA test accounts
CREATE OR REPLACE FUNCTION create_qa_test_account(
  p_id uuid,
  p_email text,
  p_password text,
  p_full_name text,
  p_role text,
  p_clinic_id uuid DEFAULT NULL
)
RETURNS void AS $$
DECLARE
  encrypted_pw text;
BEGIN
  -- Delete existing account if it exists
  DELETE FROM auth.users WHERE id = p_id;
  DELETE FROM profiles WHERE id = p_id;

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
      'providers', ARRAY['email']
    ),
    jsonb_build_object(
      'full_name', p_full_name
    ),
    false,
    'authenticated',
    'authenticated',
    '',
    '',
    '',
    ''
  );

  -- Insert profile
  INSERT INTO profiles (
    id,
    email,
    full_name,
    role,
    clinic_id,
    has_premium_access,
    is_qa_test,
    created_at,
    updated_at
  )
  VALUES (
    p_id,
    p_email,
    p_full_name,
    p_role,
    p_clinic_id,
    true, -- All QA accounts have premium access
    true, -- QA test flag
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    role = EXCLUDED.role,
    full_name = EXCLUDED.full_name,
    clinic_id = EXCLUDED.clinic_id,
    has_premium_access = EXCLUDED.has_premium_access,
    is_qa_test = EXCLUDED.is_qa_test,
    updated_at = NOW();

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create test clinic first
INSERT INTO clinics (
  id,
  name,
  description,
  email,
  phone,
  created_at,
  updated_at
)
VALUES (
  '10000000-0000-0000-0000-000000000005'::uuid,
  'QA Test Clinic',
  'Test clinic for QA validation and system audit. This clinic is used for testing referral workflows and clinic portal functionality.',
  'clinic_test@mindatlas.com',
  '+61 400 000 000',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  email = EXCLUDED.email,
  updated_at = NOW();

-- Create QA Test Accounts
SELECT create_qa_test_account(
  '10000000-0000-0000-0000-000000000001'::uuid,
  'admin_test@mindatlas.com',
  'QAAdmin2026!',
  'QA Admin Test',
  'admin'
);

SELECT create_qa_test_account(
  '10000000-0000-0000-0000-000000000002'::uuid,
  'facilitator_test@mindatlas.com',
  'QAFacilitator2026!',
  'QA Facilitator Test',
  'facilitator'
);

SELECT create_qa_test_account(
  '10000000-0000-0000-0000-000000000003'::uuid,
  'clinic_test@mindatlas.com',
  'QAClinic2026!',
  'QA Clinic Test',
  'clinic',
  '10000000-0000-0000-0000-000000000005'::uuid
);

SELECT create_qa_test_account(
  '10000000-0000-0000-0000-000000000004'::uuid,
  'client_test@mindatlas.com',
  'QAClient2026!',
  'QA Client Test (Premium)',
  'client'
);

-- Grant the QA client access to all challenges for paywall testing
INSERT INTO challenge_access (
  user_id,
  challenge_id,
  purchase_date,
  expiry_date,
  status,
  payment_amount,
  discount_applied
)
SELECT 
  '10000000-0000-0000-0000-000000000004'::uuid,
  challenge_id,
  NOW(),
  NOW() + INTERVAL '50 days',
  'active',
  0.00,
  100.00
FROM challenges_catalogue
WHERE is_active = true
ON CONFLICT DO NOTHING;

-- Create helpful view for QA team to see test accounts
CREATE OR REPLACE VIEW qa_test_accounts_view AS
SELECT 
  p.id,
  p.email,
  p.full_name,
  p.role,
  p.has_premium_access,
  p.clinic_id,
  c.name as clinic_name,
  au.email_confirmed_at,
  COUNT(ca.id) as challenge_access_count
FROM profiles p
LEFT JOIN clinics c ON p.clinic_id = c.id
LEFT JOIN auth.users au ON p.id = au.id
LEFT JOIN challenge_access ca ON p.id = ca.user_id AND ca.status = 'active'
WHERE p.is_qa_test = true
GROUP BY p.id, p.email, p.full_name, p.role, p.has_premium_access, p.clinic_id, c.name, au.email_confirmed_at
ORDER BY 
  CASE p.role
    WHEN 'admin' THEN 1
    WHEN 'facilitator' THEN 2
    WHEN 'clinic' THEN 3
    WHEN 'client' THEN 4
  END;

GRANT SELECT ON qa_test_accounts_view TO authenticated;

-- Create function to easily clean up QA accounts before launch
CREATE OR REPLACE FUNCTION delete_all_qa_test_accounts()
RETURNS void AS $$
BEGIN
  -- Delete from auth.users
  DELETE FROM auth.users WHERE id IN (
    SELECT id FROM profiles WHERE is_qa_test = true
  );
  
  -- Delete from profiles
  DELETE FROM profiles WHERE is_qa_test = true;
  
  -- Delete test clinic
  DELETE FROM clinics WHERE id = '10000000-0000-0000-0000-000000000005'::uuid;
  
  RAISE NOTICE 'All QA test accounts have been deleted';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION delete_all_qa_test_accounts IS 'Deletes all QA test accounts and associated data. Run this before production launch.';
COMMENT ON VIEW qa_test_accounts_view IS 'View of all QA test accounts with their roles, premium access status, and challenge access counts.';
