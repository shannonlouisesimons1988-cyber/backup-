# QA Test Accounts - Quick Reference

## Test Account Credentials

### Admin Account
- **Email**: admin_test@mindatlas.com
- **Password**: QAAdmin2026!
- **Redirects to**: Admin Dashboard
- **Access**: Full system access, referral inbox, peer circle management

### Facilitator Account
- **Email**: facilitator_test@mindatlas.com
- **Password**: QAFacilitator2026!
- **Redirects to**: Facilitator Dashboard
- **Access**: Client lists, community alerts, facilitator portal

### Clinic Account
- **Email**: clinic_test@mindatlas.com
- **Password**: QAClinic2026!
- **Redirects to**: Clinic Dashboard
- **Access**: Secure referral form, clinic portal, clinic data

### Client Account (Premium)
- **Email**: client_test@mindatlas.com
- **Password**: QAClient2026!
- **Redirects to**: My Hub
- **Access**: All challenges unlocked, I.D. Core Beliefs, peer circles, premium features

## Quick Tests

### 1. Test Login Redirection
1. Visit homepage
2. Click "Sign In"
3. Use any test account above
4. Verify automatic redirect to correct dashboard

### 2. Test Paywall
- **client_test**: Should access all challenges WITHOUT paywall
- **New guest account**: Should hit paywall for challenges

### 3. Test Navigation
- Click "Begin Your Journey" dropdown
- Verify "Identify Core Beliefs" matches menu styling (no arrow, consistent color)

### 4. Test Referral Flow
1. Log in as **clinic_test**
2. Go to Partnerships → Submit a Referral
3. Submit test referral
4. Log out, log in as **admin_test**
5. Verify referral appears in Admin Dashboard

### 5. Test Footer
- Scroll to bottom of any page
- Verify "© 2026 MindAtlas. All rights reserved." displays
- Test Privacy Policy, Terms, and FAQ links

## Database Cleanup Before Launch

**CRITICAL**: Run this before production:

```sql
SELECT delete_all_qa_test_accounts();
```

This removes all 4 QA test accounts and associated data.

## Full Documentation

See `QA_TEST_ACCOUNTS.md` for comprehensive testing procedures and troubleshooting.
