/*
  # Create Demo Test Accounts - SUCCESS

  ## Overview
  Creates fully functional demo accounts for testing different user roles.

  ## Demo Accounts Created
  1. **Demo Client** - demo.client@mindatlas.com (password: DemoClient2026)
  2. **Demo Facilitator** - demo.facilitator@mindatlas.com (password: DemoFacilitator2026)
  3. **Demo Admin** - demo.admin@mindatlas.com (password: DemoAdmin2026)
  4. **Demo Clinic** - demo.clinic@mindatlas.com (password: DemoClinic2026)

  ## Security
  - All accounts are flagged as demo accounts (is_demo = true)
  - Demo accounts cannot modify real data
  - Demo accounts are isolated from production users
*/

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS create_demo_account(uuid, text, text, text, text);

-- Function to create demo accounts
CREATE OR REPLACE FUNCTION create_demo_account(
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
  -- Delete existing demo account if it exists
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

  -- Update profile
  UPDATE profiles
  SET
    role = p_role,
    full_name = p_full_name,
    is_demo = true,
    account_status = 'active',
    has_premium_access = true,
    has_paid = CASE WHEN p_role = 'client' THEN true ELSE false END,
    has_consented = true,
    onboarding_complete = true,
    has_accepted_agreement = true,
    approved_at = NOW(),
    subscription_status = CASE WHEN p_role = 'client' THEN 'active' ELSE 'inactive' END,
    updated_at = NOW()
  WHERE id = p_id;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create demo accounts
SELECT create_demo_account(
  '00000000-0000-0000-0000-000000000001'::uuid,
  'demo.client@mindatlas.com',
  'DemoClient2026',
  'Demo Client',
  'client'
);

SELECT create_demo_account(
  '00000000-0000-0000-0000-000000000002'::uuid,
  'demo.facilitator@mindatlas.com',
  'DemoFacilitator2026',
  'Demo Facilitator',
  'facilitator'
);

SELECT create_demo_account(
  '00000000-0000-0000-0000-000000000003'::uuid,
  'demo.admin@mindatlas.com',
  'DemoAdmin2026',
  'Demo Admin',
  'admin'
);

SELECT create_demo_account(
  '00000000-0000-0000-0000-000000000004'::uuid,
  'demo.clinic@mindatlas.com',
  'DemoClinic2026',
  'Demo Clinic Admin',
  'clinic'
);
