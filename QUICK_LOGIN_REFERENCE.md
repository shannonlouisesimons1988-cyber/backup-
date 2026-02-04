# Quick Login Reference - Test Accounts

## All Test Accounts Use The Same Password: `Password123!`

### Test Account Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | demo.admin@mindatlas.com | Password123! |
| **Facilitator** | demo.facilitator@mindatlas.com | Password123! |
| **Clinic** | demo.clinic@mindatlas.com | Password123! |
| **Client (Premium)** | demo.client@mindatlas.com | Password123! |

### What Each Account Does

**Admin Account** (demo.admin@mindatlas.com)
- Full system access
- Redirects to Admin Dashboard on login
- Can view all referrals, enrollments, and system data
- Can access facilitator and clinic features

**Facilitator Account** (demo.facilitator@mindatlas.com)
- Redirects to Facilitator Dashboard on login
- Linked to "Demo Clinic"
- Can view assigned clients and bookings
- Access to community alerts and risk flags
- Can submit facilitator notes

**Clinic Account** (demo.clinic@mindatlas.com)
- Redirects to Clinic Dashboard on login
- Linked to "Demo Clinic" organization
- Can submit referrals
- View clinic-specific data (facilitators, clients, commissions)
- Can view clinic referrals and earnings

**Client Account** (demo.client@mindatlas.com)
- Redirects to My Hub on login
- Has FULL PREMIUM ACCESS
- Can access ALL challenges without paywall
- Can use Mood Tracker, Modality Matcher, I.D. Core Beliefs
- Can book sessions and join peer circles

### Quick Testing Notes

1. All accounts have `is_qa_test = true` flag in database
2. All accounts have UUIDs starting with `30000000`
3. Client account has `has_premium_access = true` for testing paywall features
4. These accounts can be easily deleted before production launch

### Database Verification

To verify accounts exist:
```sql
SELECT id, email, full_name, role, has_premium_access, is_qa_test
FROM profiles
WHERE is_qa_test = true
ORDER BY role;
```

To delete all test accounts before production:
```sql
-- Delete demo clinic and associated data
DELETE FROM clinics WHERE id = '00000000-0000-0000-0000-000000000099';

-- Delete demo profiles
DELETE FROM profiles WHERE email LIKE 'demo.%@mindatlas.com';

-- Delete demo auth users
DELETE FROM auth.users WHERE email IN (
  'demo.admin@mindatlas.com',
  'demo.facilitator@mindatlas.com',
  'demo.clinic@mindatlas.com',
  'demo.client@mindatlas.com'
);
```

---

**Last Updated**: 2026-02-02
**Status**: Active and Working - Partnership Dashboards Fixed
