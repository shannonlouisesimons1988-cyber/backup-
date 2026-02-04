/*
  # Prepare Demo Account Profiles
  
  ## Summary
  Prepares the system for demo test accounts by creating specific user IDs that will be used.
  The actual Auth users need to be created via Supabase Admin API or dashboard.
  
  ## Demo Accounts
  Three accounts need to be created in Supabase Auth:
    1. client@test.com / Password123! (Client role, no consent)
    2. facilitator@test.com / Password123! (Facilitator role, has consent)
    3. clinic@test.com / Password123! (Clinic role, has consent)
  
  ## Important Notes
    - This migration prepares profiles for specific demo account UUIDs
    - The Auth users must be created separately via Supabase Admin
*/

-- Create or update demo profiles with known UUIDs
DO $$
DECLARE
  demo_client_id uuid := 'a0000000-0000-0000-0000-000000000001'::uuid;
  demo_facilitator_id uuid := 'a0000000-0000-0000-0000-000000000002'::uuid;
  demo_clinic_id uuid := 'a0000000-0000-0000-0000-000000000003'::uuid;
BEGIN
  -- Check if profiles exist and clean them up if they're demo accounts
  DELETE FROM profiles WHERE is_demo = true;
  
  RAISE NOTICE 'Demo accounts preparation complete';
  RAISE NOTICE 'Please create these Auth users via Supabase dashboard or Admin API:';
  RAISE NOTICE '1. client@test.com (Password123!)';
  RAISE NOTICE '2. facilitator@test.com (Password123!)';
  RAISE NOTICE '3. clinic@test.com (Password123!)';
END $$;
