-- ==========================================
-- MindAtlas QA Verification SQL Queries
-- ==========================================
-- Use these queries to verify QA test accounts
-- and system functionality during testing
-- ==========================================

-- 1. VIEW ALL QA TEST ACCOUNTS
-- Shows all QA test accounts with their roles and access levels
SELECT * FROM qa_test_accounts_view;

-- 2. VERIFY QA TEST FLAGS
-- Confirms all QA accounts are properly flagged
SELECT
  id,
  email,
  full_name,
  role,
  is_qa_test,
  has_premium_access,
  created_at
FROM profiles
WHERE is_qa_test = true
ORDER BY
  CASE role
    WHEN 'admin' THEN 1
    WHEN 'facilitator' THEN 2
    WHEN 'clinic' THEN 3
    WHEN 'client' THEN 4
  END;

-- 3. CHECK CLIENT CHALLENGE ACCESS
-- Verifies client_test has access to all challenges
SELECT
  ca.challenge_id,
  cc.title,
  ca.status,
  ca.purchase_date,
  ca.expiry_date,
  ca.payment_amount,
  ca.discount_applied
FROM challenge_access ca
JOIN challenges_catalogue cc ON ca.challenge_id = cc.challenge_id
WHERE ca.user_id = '10000000-0000-0000-0000-000000000004'
ORDER BY cc.title;

-- 4. VERIFY TEST CLINIC
-- Confirms QA test clinic exists and is linked correctly
SELECT
  c.id,
  c.name,
  c.email,
  c.phone,
  COUNT(p.id) as linked_users
FROM clinics c
LEFT JOIN profiles p ON c.id = p.clinic_id
WHERE c.id = '10000000-0000-0000-0000-000000000005'
GROUP BY c.id, c.name, c.email, c.phone;

-- 5. CHECK REFERRALS FROM TEST CLINIC
-- Shows all referrals submitted by clinic_test
SELECT
  id,
  referring_organization,
  client_first_name,
  client_last_name,
  client_email,
  status,
  created_at
FROM partner_client_referrals
WHERE clinic_id = '10000000-0000-0000-0000-000000000005'
ORDER BY created_at DESC;

-- 6. VIEW PEER GROUP ENROLLMENTS
-- Shows peer group enrollments for client_test
SELECT
  pge.id,
  pg.name as group_name,
  pg.day_of_week,
  pg.time,
  pge.enrollment_status,
  pge.access_type,
  pge.enrolled_at
FROM peer_group_enrollments pge
JOIN peer_groups pg ON pge.group_id = pg.id
WHERE pge.user_id = '10000000-0000-0000-0000-000000000004'
ORDER BY pge.enrolled_at DESC;

-- 7. CHECK ENROLLMENT NOTIFICATIONS
-- Shows notifications generated for enrollments
SELECT
  en.id,
  p.full_name as user_name,
  pg.name as group_name,
  en.notification_type,
  en.payment_type,
  en.read_status,
  en.created_at
FROM enrollment_notifications en
JOIN profiles p ON en.user_id = p.user_id
JOIN peer_groups pg ON en.group_id = pg.id
WHERE p.is_qa_test = true
ORDER BY en.created_at DESC;

-- 8. VERIFY AUTH USERS
-- Confirms QA accounts exist in auth.users table
SELECT
  id,
  email,
  email_confirmed_at,
  created_at
FROM auth.users
WHERE id IN (
  '10000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000002',
  '10000000-0000-0000-0000-000000000003',
  '10000000-0000-0000-0000-000000000004'
)
ORDER BY email;

-- 9. COUNT TOTAL QA TEST DATA
-- Summary of all QA test data in system
SELECT
  'QA Test Accounts' as data_type,
  COUNT(*) as count
FROM profiles
WHERE is_qa_test = true

UNION ALL

SELECT
  'QA Challenge Access',
  COUNT(*)
FROM challenge_access
WHERE user_id = '10000000-0000-0000-0000-000000000004'

UNION ALL

SELECT
  'QA Test Clinic',
  COUNT(*)
FROM clinics
WHERE id = '10000000-0000-0000-0000-000000000005'

UNION ALL

SELECT
  'QA Referrals',
  COUNT(*)
FROM partner_client_referrals
WHERE clinic_id = '10000000-0000-0000-0000-000000000005'

UNION ALL

SELECT
  'QA Peer Enrollments',
  COUNT(*)
FROM peer_group_enrollments
WHERE user_id = '10000000-0000-0000-0000-000000000004';

-- ==========================================
-- CLEANUP QUERIES (USE BEFORE PRODUCTION)
-- ==========================================

-- 10. DELETE ALL QA TEST ACCOUNTS (USE WITH CAUTION!)
-- This is the safe way to delete all QA test data before launch
-- SELECT delete_all_qa_test_accounts();

-- 11. VERIFY CLEANUP COMPLETED
-- After running cleanup, verify no QA test data remains
-- SELECT
--   'Remaining QA Accounts' as check_item,
--   COUNT(*) as count
-- FROM profiles
-- WHERE is_qa_test = true
--
-- UNION ALL
--
-- SELECT
--   'Remaining Test Clinic',
--   COUNT(*)
-- FROM clinics
-- WHERE id = '10000000-0000-0000-0000-000000000005';
-- Expected result: 0 rows for both

-- ==========================================
-- DIAGNOSTIC QUERIES
-- ==========================================

-- 12. CHECK ROLE-BASED ACCESS
-- Verify each role has correct access flags
SELECT
  role,
  COUNT(*) as account_count,
  COUNT(CASE WHEN has_premium_access THEN 1 END) as with_premium_access
FROM profiles
WHERE is_qa_test = true
GROUP BY role
ORDER BY role;

-- 13. FIND POTENTIAL ISSUES
-- Identifies any QA accounts with missing data
SELECT
  p.email,
  p.role,
  CASE
    WHEN p.full_name IS NULL THEN 'Missing full_name'
    WHEN p.role = 'clinic' AND p.clinic_id IS NULL THEN 'Missing clinic_id'
    WHEN au.email_confirmed_at IS NULL THEN 'Email not confirmed'
    ELSE 'OK'
  END as potential_issue
FROM profiles p
LEFT JOIN auth.users au ON p.id = au.id
WHERE p.is_qa_test = true;

-- 14. CHECK AVAILABLE CHALLENGES
-- Shows all challenges available in the system
SELECT
  challenge_id,
  title,
  price,
  duration_days,
  is_active
FROM challenges_catalogue
WHERE is_active = true
ORDER BY title;

-- 15. VIEW AVAILABLE PEER GROUPS
-- Shows all active peer groups for testing enrollment
SELECT
  id,
  name,
  day_of_week,
  time,
  current_enrollment,
  max_capacity,
  status
FROM peer_groups
WHERE status = 'active'
ORDER BY day_of_week, time;
