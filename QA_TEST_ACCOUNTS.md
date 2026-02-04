# MindAtlas QA Test Accounts - System Validation Guide

## Overview

This document contains all QA test account credentials and comprehensive testing procedures for final system validation before production launch.

## QA Test Accounts

All QA test accounts are pre-configured with appropriate permissions and are clearly flagged in the database (`is_qa_test = true`) for easy identification and deletion before launch.

### Account Credentials

| Role | Email | Password | User ID | Purpose |
|------|-------|----------|---------|---------|
| **Admin** | admin@mindatlas.com | Password123! | `30000000-0000-0000-0000-000000000001` | SuperAdmin access, Referral Inbox, Peer Circle tools |
| **Facilitator** | facilitator@mindatlas.com | Password123! | `30000000-0000-0000-0000-000000000002` | Facilitator Portal, client lists, community alerts |
| **Clinic** | clinic@mindatlas.com | Password123! | `30000000-0000-0000-0000-000000000003` | Clinic Portal, Secure Referral Form |
| **Client** | client@mindatlas.com | Password123! | `30000000-0000-0000-0000-000000000004` | My Hub, I.D. Core Beliefs, Challenges (Premium Access) |

### Additional Test Data

- **Client Premium Access**: client@mindatlas.com has full premium access for testing
  - Has `has_premium_access = true` flag
  - No paywall blocks on challenges
  - No payment required (admin granted)
  - Full access to all premium features

---

## Testing Procedures

### 1. Authentication & Redirection Testing

#### Test 1.1: Admin Login Redirection
**Expected Behavior**: Upon login, admin should automatically redirect to Admin Dashboard

**Steps**:
1. Navigate to homepage
2. Click "Sign In" or "Get Started"
3. Enter credentials:
   - Email: admin@mindatlas.com
   - Password: Password123!
4. Click "Sign In"

**Expected Result**: Automatic redirection to `/admin-dashboard`

**Verify**:
- ✅ Admin Dashboard loads
- ✅ User sees "Admin Dashboard" in navigation
- ✅ Full name "QA Admin Test" displays in header
- ✅ Access to all admin features

---

#### Test 1.2: Facilitator Login Redirection
**Expected Behavior**: Upon login, facilitator should automatically redirect to Facilitator Dashboard

**Steps**:
1. Sign out if logged in
2. Click "Sign In"
3. Enter credentials:
   - Email: facilitator@mindatlas.com
   - Password: Password123!
4. Click "Sign In"

**Expected Result**: Automatic redirection to `/facilitator-dashboard`

**Verify**:
- ✅ Facilitator Dashboard loads
- ✅ User sees "Facilitator Dashboard" in navigation
- ✅ Full name "QA Facilitator Test" displays in header
- ✅ Access to assigned client lists

---

#### Test 1.3: Clinic Login Redirection
**Expected Behavior**: Upon login, clinic should automatically redirect to Clinic Dashboard

**Steps**:
1. Sign out if logged in
2. Click "Sign In"
3. Enter credentials:
   - Email: clinic@mindatlas.com
   - Password: Password123!
4. Click "Sign In"

**Expected Result**: Automatic redirection to `/clinic-dashboard`

**Verify**:
- ✅ Clinic Dashboard loads
- ✅ User sees "Clinic Dashboard" in navigation
- ✅ Full name "QA Clinic Test" displays in header
- ✅ Linked to "QA Test Clinic"

---

#### Test 1.4: Client Login Redirection
**Expected Behavior**: Upon login, client should automatically redirect to My Hub

**Steps**:
1. Sign out if logged in
2. Click "Sign In"
3. Enter credentials:
   - Email: client@mindatlas.com
   - Password: Password123!
4. Click "Sign In"

**Expected Result**: Automatic redirection to `/hub`

**Verify**:
- ✅ Integration Hub loads
- ✅ User sees "My Hub" in navigation
- ✅ Full name "QA Client Test (Premium)" displays in header
- ✅ Premium badge visible

---

### 2. Navigation & Portal Access Testing

#### Test 2.1: Partnerships Dropdown Visibility
**Purpose**: Verify that Partnerships dropdown shows correct portal links

**Steps** (for each role):
1. Log in with test account
2. Click "Partnerships" in main navigation
3. Verify dropdown menu items

**Expected Results by Role**:

**Admin** (admin@mindatlas.com):
- ✅ "Partner With Us"
- ✅ "Submit a Referral"
- ✅ "Facilitator Portal" (clickable)
- ✅ "Clinic Portal" (clickable)
- ✅ "Admin Portal" (clickable)

**Facilitator** (facilitator@mindatlas.com):
- ✅ All portal links visible
- ✅ "Facilitator Portal" redirects to Facilitator Dashboard

**Clinic** (clinic@mindatlas.com):
- ✅ All portal links visible
- ✅ "Clinic Portal" redirects to Clinic Dashboard

**Client** (client@mindatlas.com):
- ✅ All portal links visible
- ✅ Portal links prompt appropriate access messages

---

#### Test 2.2: Begin Your Journey Dropdown
**Purpose**: Verify all menu items are correctly labeled

**Steps**:
1. Click "Begin Your Journey" in navigation
2. Verify all menu items

**Expected Items**:
- ✅ "Getting Started Guide"
- ✅ Preparation
- ✅ Integration
- ✅ Meet My Facilitators
- ✅ Mood Tracker
- ✅ Modality Matcher
- ✅ **Identify Core Beliefs** (formerly "I.D. Core Beliefs" - UPDATED)
- ✅ Pricing
- ✅ FAQ
- ✅ About
- ✅ Legal & Privacy

**Note**: "Identify Core Beliefs" should now match the rest of the menu styling (no arrow prefix, same text color and styling)

---

### 3. Paywall Functionality Testing

#### Test 3.1: Premium Client Challenge Access
**Purpose**: Verify client can access all challenges without paywall

**Steps**:
1. Log in as client@mindatlas.com
2. Navigate to "Challenges" page
3. Click on any challenge (e.g., "Self-Compassion Challenge")
4. Observe access behavior

**Expected Result**:
- ✅ NO paywall displays
- ✅ Challenge content loads immediately
- ✅ All challenge days accessible
- ✅ Progress can be tracked

**Test with**: Self-Compassion, Setting Boundaries, Negative Thinking, Gratitude, etc.

---

#### Test 3.2: Guest User Paywall
**Purpose**: Verify paywall blocks non-premium users

**Steps**:
1. Sign out completely
2. Create a new test account (guest_test@example.com)
3. Navigate to "Challenges"
4. Click on any challenge

**Expected Result**:
- ✅ Paywall overlay displays
- ✅ Challenge pricing shown ($9.99)
- ✅ "Unlock Challenge" button visible
- ✅ Cannot access challenge content

---

#### Test 3.3: I.D. Core Beliefs Paywall
**Purpose**: Verify I.D. Core Beliefs is behind paywall for non-premium users

**Steps**:
1. As guest user (no premium access)
2. Navigate: Begin Your Journey → Identify Core Beliefs
3. Observe access behavior

**Expected Result**:
- ✅ Paywall displays for non-premium users
- ✅ client@mindatlas.com can access without paywall

---

### 4. Referral & Notification Flow Testing

#### Test 4.1: Clinic Referral Submission
**Purpose**: Verify clinic referral flow and admin notification

**Steps**:
1. Log in as clinic@mindatlas.com
2. Navigate to Partnerships → Submit a Referral
3. Fill out referral form:
   - Referring Organization: QA Test Clinic
   - Contact Name: QA Tester
   - Contact Email: clinic@mindatlas.com
   - Client First Name: Test
   - Client Last Name: Referral
   - Client Email: test.referral@example.com
   - Consent Provided: Yes
4. Submit form

**Expected Result**:
- ✅ Form submits successfully
- ✅ Confirmation message displays
- ✅ Referral saved to database

---

#### Test 4.2: Admin Referral Notification
**Purpose**: Verify admin receives referral notification

**Steps**:
1. Log out and log in as admin@mindatlas.com
2. Navigate to Admin Dashboard
3. Check for new referral notification

**Expected Result**:
- ✅ Referral appears in Admin Dashboard
- ✅ Shows "QA Test Clinic" as referring organization
- ✅ Status: "Pending"
- ✅ All referral details visible
- ✅ Admin can update status

---

#### Test 4.3: Peer Circle Enrollment Notification
**Purpose**: Verify enrollment notifications for admin and facilitator

**Steps**:
1. Log in as client@mindatlas.com
2. Navigate to "Peer Circles" or "Join Peer Circle"
3. Select a peer group (Thursday or Friday)
4. Complete enrollment

**Expected Result**:
- ✅ Enrollment confirmation displays
- ✅ Client added to peer group

**Then verify**:
1. Log in as admin@mindatlas.com
2. Check Admin Dashboard for enrollment notification

**Expected**:
- ✅ New enrollment notification visible
- ✅ Shows client name "QA Client Test (Premium)"
- ✅ Shows enrolled peer group
- ✅ Payment type indicated

---

### 5. Global Branding & Footer Audit

#### Test 5.1: Footer Visibility Across All Pages
**Purpose**: Verify footer appears on all pages with correct branding

**Pages to Check**:
- ✅ Homepage
- ✅ Getting Started
- ✅ About
- ✅ Challenges
- ✅ Integration Hub (client_test)
- ✅ Admin Dashboard (admin_test)
- ✅ Facilitator Dashboard (facilitator_test)
- ✅ Clinic Dashboard (clinic_test)
- ✅ Peer Circles Info
- ✅ Pricing

**Expected Footer Elements**:
- ✅ "Stay Connected" email signup section
- ✅ Acknowledgement of Country
- ✅ Commitment to Inclusivity
- ✅ Privacy Policy link (functional)
- ✅ Terms of Service link (functional)
- ✅ FAQ link (functional)
- ✅ **"© 2026 MindAtlas. All rights reserved."**

---

#### Test 5.2: Legal Link Functionality
**Purpose**: Verify all footer legal links work correctly

**Steps**:
1. From any page, scroll to footer
2. Click each legal link:
   - Privacy Policy
   - Terms of Service
   - FAQ

**Expected Result**:
- ✅ Privacy Policy → navigates to Legal & Privacy page
- ✅ Terms of Service → navigates to Legal & Privacy page
- ✅ FAQ → navigates to FAQ page
- ✅ All links function without errors

---

### 6. Role-Based Access Control Testing

#### Test 6.1: Admin Access Verification
**Purpose**: Verify admin has full system access

**Login**: admin@mindatlas.com

**Expected Access**:
- ✅ Admin Dashboard
- ✅ View all referrals
- ✅ View all peer circle enrollments
- ✅ Access facilitator features
- ✅ Access clinic features
- ✅ Manage users
- ✅ View system notifications

---

#### Test 6.2: Facilitator Access Verification
**Purpose**: Verify facilitator has appropriate limited access

**Login**: facilitator@mindatlas.com

**Expected Access**:
- ✅ Facilitator Dashboard
- ✅ View assigned clients
- ✅ Access community alerts
- ✅ Submit facilitator notes

**Blocked Access**:
- ❌ Cannot access Admin Dashboard
- ❌ Cannot view all referrals
- ❌ Cannot access Clinic Dashboard

---

#### Test 6.3: Clinic Access Verification
**Purpose**: Verify clinic has appropriate limited access

**Login**: clinic@mindatlas.com

**Expected Access**:
- ✅ Clinic Dashboard
- ✅ Submit referrals
- ✅ View own clinic data

**Blocked Access**:
- ❌ Cannot access Admin Dashboard
- ❌ Cannot view other clinics' data
- ❌ Cannot access Facilitator Dashboard

---

#### Test 6.4: Client Access Verification
**Purpose**: Verify client has appropriate user-level access

**Login**: client@mindatlas.com

**Expected Access**:
- ✅ My Hub
- ✅ All challenges (premium access)
- ✅ Mood Tracker
- ✅ Modality Matcher
- ✅ I.D. Core Beliefs
- ✅ Join Peer Circles
- ✅ Book 1:1 sessions

**Blocked Access**:
- ❌ Cannot access Admin Dashboard
- ❌ Cannot access Facilitator Dashboard
- ❌ Cannot access Clinic Dashboard
- ❌ Cannot view other users' data

---

## Database Verification Queries

### View All QA Test Accounts
```sql
SELECT * FROM qa_test_accounts_view;
```

### Check Premium Access for client
```sql
SELECT
  id,
  email,
  full_name,
  role,
  has_premium_access
FROM profiles
WHERE id = '30000000-0000-0000-0000-000000000004';
```

### Verify QA Test Flag
```sql
SELECT id, email, full_name, role, is_qa_test, has_premium_access
FROM profiles
WHERE is_qa_test = true
ORDER BY role;
```

---

## Cleanup Before Production Launch

### CRITICAL: Delete All QA Test Accounts

**Before production launch**, run this SQL command to remove all QA test accounts and data:

```sql
-- This function deletes all QA test accounts safely
SELECT delete_all_qa_test_accounts();
```

**This will remove**:
- All 4 QA test user accounts from auth.users
- All QA test profiles
- QA Test Clinic
- All associated challenge access records
- All associated bookings and data

**Verification after deletion**:
```sql
-- Should return 0 rows
SELECT COUNT(*) FROM profiles WHERE is_qa_test = true;
```

---

## Security Notes

1. **QA Account Isolation**: All QA test accounts have `is_qa_test = true` flag for easy identification
2. **Predictable UUIDs**: QA accounts use UUIDs starting with `30000000` for easy identification
3. **Simple Passwords**: All test passwords are `Password123!` for ease of testing
4. **Premium Access**: client@mindatlas.com has full premium access (`has_premium_access = true`) to test paywall functionality
5. **Role-Based Access**: Each account has proper role assignment for RBAC testing

---

## Troubleshooting

### Issue: Cannot log in with test account
**Solution**: Verify account exists in database:
```sql
SELECT * FROM auth.users WHERE email IN ('admin@mindatlas.com', 'facilitator@mindatlas.com', 'clinic@mindatlas.com', 'client@mindatlas.com');
```

### Issue: Redirection not working after login
**Solution**: Clear browser cache and cookies, try again

### Issue: Paywall blocking client
**Solution**: Verify premium access is granted:
```sql
SELECT has_premium_access FROM profiles
WHERE user_id = '30000000-0000-0000-0000-000000000004';
```

### Issue: Footer not visible
**Solution**: Scroll to bottom of page, check browser console for errors

---

## Testing Checklist

Use this checklist to track testing progress:

### Authentication & Redirection
- [ ] Admin login redirects to Admin Dashboard
- [ ] Facilitator login redirects to Facilitator Dashboard
- [ ] Clinic login redirects to Clinic Dashboard
- [ ] Client login redirects to My Hub

### Navigation & Access
- [ ] Partnerships dropdown shows all portal links
- [ ] Begin Your Journey dropdown items correctly labeled
- [ ] "Identify Core Beliefs" matches menu styling
- [ ] Role-based menu items display correctly

### Paywall Functionality
- [ ] client_test accesses all challenges without paywall
- [ ] Guest users hit paywall for challenges
- [ ] I.D. Core Beliefs paywall works correctly
- [ ] Challenge pricing displays correctly

### Notifications
- [ ] Clinic referral submits successfully
- [ ] Admin receives referral notification
- [ ] Peer circle enrollment creates notification
- [ ] Notifications display in dashboards

### Branding & Footer
- [ ] Footer visible on all pages
- [ ] "© 2026 MindAtlas. All rights reserved." displays
- [ ] All legal links functional
- [ ] Footer styling consistent across site

### Role-Based Access
- [ ] Admin has full access
- [ ] Facilitator access properly limited
- [ ] Clinic access properly limited
- [ ] Client access properly limited

### Pre-Launch Cleanup
- [ ] All QA test accounts deleted
- [ ] QA test clinic deleted
- [ ] Database verified clean of test data

---

## Contact

For questions about QA testing or issues with test accounts, contact the development team.

**Last Updated**: 2026-01-31
**Version**: 1.0
**Status**: Active QA Testing Phase
