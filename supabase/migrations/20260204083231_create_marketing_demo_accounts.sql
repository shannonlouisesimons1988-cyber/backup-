/*
  # Create Marketing Demo Accounts

  ## Overview
  Creates 60 additional demo accounts for marketing, sales, and onboarding purposes.
  These accounts have simple, memorable credentials and full read-only access.

  ## Accounts Created
  1. **25 Client Accounts**
     - Emails: client1@mindatlas.com through client25@mindatlas.com
     - Password: Client123!
     - Role: client
     - Full premium access, read-only

  2. **25 Clinic Accounts**
     - Emails: clinic1@mindatlas.com through clinic25@mindatlas.com
     - Password: Clinic123!
     - Role: clinic
     - Full dashboard access, read-only

  3. **10 Facilitator Accounts**
     - Emails: facilitator1@mindatlas.com through facilitator10@mindatlas.com
     - Password: Facilitator123!
     - Role: facilitator
     - Full facilitator dashboard access, read-only

  ## Security Features
  - All accounts flagged with is_qa_test = true
  - Protected by RLS policies (read-only)
  - Cannot write to database
  - Cannot trigger notifications
  - Excluded from analytics
  - Challenge progress stored in localStorage

  ## Purpose
  These accounts are for marketing demonstrations, sales presentations,
  and allowing prospects to explore the platform safely.
*/

-- =====================================================
-- PART 1: CREATE CLIENT DEMO ACCOUNTS (25)
-- =====================================================

DO $$
DECLARE
  i INTEGER;
  new_user_id UUID;
  email_address TEXT;
  full_name_text TEXT;
  user_meta_json JSONB;
BEGIN
  FOR i IN 1..25 LOOP
    new_user_id := ('40000000-0000-0000-0000-0000000000' || LPAD(i::TEXT, 2, '0'))::UUID;
    email_address := 'client' || i || '@mindatlas.com';
    full_name_text := 'Demo Client ' || i;
    user_meta_json := jsonb_build_object('full_name', full_name_text);
    
    INSERT INTO auth.users (
      id,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      role
    ) VALUES (
      new_user_id,
      email_address,
      crypt('Client123!', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      user_meta_json,
      false,
      'authenticated'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      has_premium_access,
      is_qa_test,
      created_at,
      updated_at
    ) VALUES (
      new_user_id,
      email_address,
      full_name_text,
      'client',
      true,
      true,
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_qa_test = true,
      has_premium_access = true;

  END LOOP;
  
  RAISE NOTICE '✓ Created 25 client demo accounts (client1-25@mindatlas.com)';
END $$;

-- =====================================================
-- PART 2: CREATE CLINIC DEMO ACCOUNTS (25)
-- =====================================================

DO $$
DECLARE
  i INTEGER;
  new_user_id UUID;
  email_address TEXT;
  full_name_text TEXT;
  user_meta_json JSONB;
BEGIN
  FOR i IN 1..25 LOOP
    new_user_id := ('50000000-0000-0000-0000-0000000000' || LPAD(i::TEXT, 2, '0'))::UUID;
    email_address := 'clinic' || i || '@mindatlas.com';
    full_name_text := 'Demo Clinic ' || i;
    user_meta_json := jsonb_build_object('full_name', full_name_text);
    
    INSERT INTO auth.users (
      id,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      role
    ) VALUES (
      new_user_id,
      email_address,
      crypt('Clinic123!', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      user_meta_json,
      false,
      'authenticated'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      has_premium_access,
      is_qa_test,
      created_at,
      updated_at
    ) VALUES (
      new_user_id,
      email_address,
      full_name_text,
      'clinic',
      true,
      true,
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_qa_test = true,
      has_premium_access = true,
      role = 'clinic';

  END LOOP;
  
  RAISE NOTICE '✓ Created 25 clinic demo accounts (clinic1-25@mindatlas.com)';
END $$;

-- =====================================================
-- PART 3: CREATE FACILITATOR DEMO ACCOUNTS (10)
-- =====================================================

DO $$
DECLARE
  i INTEGER;
  new_user_id UUID;
  email_address TEXT;
  full_name_text TEXT;
  user_meta_json JSONB;
BEGIN
  FOR i IN 1..10 LOOP
    new_user_id := ('60000000-0000-0000-0000-0000000000' || LPAD(i::TEXT, 2, '0'))::UUID;
    email_address := 'facilitator' || i || '@mindatlas.com';
    full_name_text := 'Demo Facilitator ' || i;
    user_meta_json := jsonb_build_object('full_name', full_name_text);
    
    INSERT INTO auth.users (
      id,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      role
    ) VALUES (
      new_user_id,
      email_address,
      crypt('Facilitator123!', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      user_meta_json,
      false,
      'authenticated'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      has_premium_access,
      is_qa_test,
      created_at,
      updated_at
    ) VALUES (
      new_user_id,
      email_address,
      full_name_text,
      'facilitator',
      true,
      true,
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      is_qa_test = true,
      has_premium_access = true,
      role = 'facilitator';

  END LOOP;
  
  RAISE NOTICE '✓ Created 10 facilitator demo accounts (facilitator1-10@mindatlas.com)';
END $$;

-- =====================================================
-- PART 4: ENSURE ALL DEMO ACCOUNTS ACTIVE & VERIFY
-- =====================================================

DO $$
DECLARE
  total_demos INTEGER;
  client_count INTEGER;
  clinic_count INTEGER;
  facilitator_count INTEGER;
BEGIN
  UPDATE profiles
  SET has_premium_access = true
  WHERE is_qa_test = true;

  SELECT COUNT(*) INTO total_demos
  FROM profiles
  WHERE is_qa_test = true;
  
  SELECT COUNT(*) INTO client_count
  FROM profiles
  WHERE is_qa_test = true AND role = 'client';
  
  SELECT COUNT(*) INTO clinic_count
  FROM profiles
  WHERE is_qa_test = true AND role = 'clinic';
  
  SELECT COUNT(*) INTO facilitator_count
  FROM profiles
  WHERE is_qa_test = true AND role = 'facilitator';
  
  RAISE NOTICE '==========================================';
  RAISE NOTICE 'DEMO ACCOUNT SUMMARY';
  RAISE NOTICE '==========================================';
  RAISE NOTICE 'Total Demo Accounts: %', total_demos;
  RAISE NOTICE 'Clients: %', client_count;
  RAISE NOTICE 'Clinics: %', clinic_count;
  RAISE NOTICE 'Facilitators: %', facilitator_count;
  RAISE NOTICE '==========================================';
  
  IF total_demos < 60 THEN
    RAISE WARNING 'Expected at least 60 demo accounts, found %', total_demos;
  ELSE
    RAISE NOTICE '✓ All demo accounts created and activated successfully!';
  END IF;
END $$;
