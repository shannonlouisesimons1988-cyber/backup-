# Marketing Demo Account Credentials

## Quick Access Links

**Total Demo Accounts: 64**
- 4 Original demo accounts (with complex passwords)
- 60 Marketing demo accounts (with simple passwords)

All accounts have:
- Full premium access
- All features unlocked
- Read-only access (cannot modify production data)
- Challenge progress stored locally in browser

---

## Original Demo Accounts (Complex Passwords)

These accounts have strong passwords and are suitable for long-term demonstrations.

| Role | Email | Password |
|------|-------|----------|
| **Admin** | demo.admin@mindatlas.com | SecureAdmin2026!MindAtlas |
| **Facilitator** | demo.facilitator@mindatlas.com | SecureFacilitator2026!MindAtlas |
| **Clinic** | demo.clinic@mindatlas.com | SecureClinic2026!MindAtlas |
| **Client** | demo.client@mindatlas.com | SecureClient2026!MindAtlas |

---

## Marketing Demo Accounts (Simple Passwords)

These accounts have simple, memorable passwords perfect for marketing presentations, sales demos, and allowing prospects to explore the platform.

### Client Accounts (25 Total)

**Password for all:** `Client123!`

| # | Email | # | Email | # | Email |
|---|-------|---|-------|---|-------|
| 1 | client1@mindatlas.com | 10 | client10@mindatlas.com | 19 | client19@mindatlas.com |
| 2 | client2@mindatlas.com | 11 | client11@mindatlas.com | 20 | client20@mindatlas.com |
| 3 | client3@mindatlas.com | 12 | client12@mindatlas.com | 21 | client21@mindatlas.com |
| 4 | client4@mindatlas.com | 13 | client13@mindatlas.com | 22 | client22@mindatlas.com |
| 5 | client5@mindatlas.com | 14 | client14@mindatlas.com | 23 | client23@mindatlas.com |
| 6 | client6@mindatlas.com | 15 | client15@mindatlas.com | 24 | client24@mindatlas.com |
| 7 | client7@mindatlas.com | 16 | client16@mindatlas.com | 25 | client25@mindatlas.com |
| 8 | client8@mindatlas.com | 17 | client17@mindatlas.com | | |
| 9 | client9@mindatlas.com | 18 | client18@mindatlas.com | | |

### Clinic Accounts (25 Total)

**Password for all:** `Clinic123!`

| # | Email | # | Email | # | Email |
|---|-------|---|-------|---|-------|
| 1 | clinic1@mindatlas.com | 10 | clinic10@mindatlas.com | 19 | clinic19@mindatlas.com |
| 2 | clinic2@mindatlas.com | 11 | clinic11@mindatlas.com | 20 | clinic20@mindatlas.com |
| 3 | clinic3@mindatlas.com | 12 | clinic12@mindatlas.com | 21 | clinic21@mindatlas.com |
| 4 | clinic4@mindatlas.com | 13 | clinic13@mindatlas.com | 22 | clinic22@mindatlas.com |
| 5 | clinic5@mindatlas.com | 14 | clinic14@mindatlas.com | 23 | clinic23@mindatlas.com |
| 6 | clinic6@mindatlas.com | 15 | clinic15@mindatlas.com | 24 | clinic24@mindatlas.com |
| 7 | clinic7@mindatlas.com | 16 | clinic16@mindatlas.com | 25 | clinic25@mindatlas.com |
| 8 | clinic8@mindatlas.com | 17 | clinic17@mindatlas.com | | |
| 9 | clinic9@mindatlas.com | 18 | clinic18@mindatlas.com | | |

### Facilitator Accounts (10 Total)

**Password for all:** `Facilitator123!`

| # | Email | # | Email |
|---|-------|---|-------|
| 1 | facilitator1@mindatlas.com | 6 | facilitator6@mindatlas.com |
| 2 | facilitator2@mindatlas.com | 7 | facilitator7@mindatlas.com |
| 3 | facilitator3@mindatlas.com | 8 | facilitator8@mindatlas.com |
| 4 | facilitator4@mindatlas.com | 9 | facilitator9@mindatlas.com |
| 5 | facilitator5@mindatlas.com | 10 | facilitator10@mindatlas.com |

---

## What These Accounts Can Do

### Full Read Access
- View all platform features and content
- Access all challenges without payment
- Use all tools (Mood Tracker, Integration Hub, Core Beliefs, etc.)
- View appropriate dashboards based on role
- Explore entire platform functionality

### Interactive Experience
- Challenge progress tracked in browser localStorage
- Progress persists during browser session
- Fully interactive demonstration experience
- No paywalls or restrictions

---

## What These Accounts CANNOT Do

### Database Protection
- Cannot modify profile information
- Cannot create bookings (blocked at database level)
- Cannot submit forms to production database
- Cannot create support tickets or complaints
- All write operations blocked by RLS policies

### Notifications Disabled
- No email notifications sent
- No booking confirmations sent
- Admin notifications not triggered
- Demo activity excluded from analytics

### User Experience
- Friendly error messages when attempting to save data
- Platform appears fully functional
- No confusion about blocked features

---

## Use Cases

### For Marketing
- Share credentials in marketing materials
- Allow prospects to explore independently
- Demonstrate platform in videos/tutorials
- No risk of data contamination

### For Sales
- Quick demo setup for sales calls
- Multiple concurrent demos possible
- No cleanup required after demos
- Professional, polished experience

### For Onboarding
- New team members can explore safely
- Training sessions with multiple participants
- Learn platform without affecting production
- Risk-free environment

### For Partnerships
- Share with potential clinic partners
- Allow evaluation without commitment
- Demonstrate clinic dashboard features
- Show facilitator capabilities

---

## Security Features

### Database Level
- RLS policies block all write operations
- Demo accounts flagged with `is_qa_test = true`
- Predictable UUIDs for easy identification:
  - Clients: `40000000-0000-0000-0000-0000000000XX`
  - Clinics: `50000000-0000-0000-0000-0000000000XX`
  - Facilitators: `60000000-0000-0000-0000-0000000000XX`

### Application Level
- Demo detection in access control functions
- Payment checks bypassed automatically
- Challenge access granted by default
- Notification blocking in edge functions

### Data Isolation
- Demo activity excluded from analytics
- No impact on production metrics
- Progress stored in browser only
- No database pollution

---

## Quick Copy-Paste Credentials

### For Client Demos
```
Email: client1@mindatlas.com
Password: Client123!
```

### For Clinic Demos
```
Email: clinic1@mindatlas.com
Password: Clinic123!
```

### For Facilitator Demos
```
Email: facilitator1@mindatlas.com
Password: Facilitator123!
```

---

## Maintenance

### Checking Demo Accounts
```sql
-- View all demo accounts
SELECT id, email, full_name, role, has_premium_access
FROM profiles
WHERE is_qa_test = true
ORDER BY role, email;

-- Count by role
SELECT role, COUNT(*)
FROM profiles
WHERE is_qa_test = true
GROUP BY role;
```

### Adding More Accounts
If you need additional demo accounts, follow the same pattern:
- Increment the number: `client26@mindatlas.com`
- Use same password: `Client123!`
- Set `is_qa_test = true`
- Generate predictable UUID

### Resetting Demo Data
Demo accounts don't write to production, but if needed to clear localStorage:
- Users can clear browser data
- Or log out and back in
- Challenge progress resets per browser

---

## Support

For questions about demo accounts:
- All accounts are active and ready to use
- No additional setup required
- All features automatically enabled
- Contact system administrator for issues

---

## Notes

- Demo accounts never expire (365-day access)
- No email verification required
- Accounts work immediately after login
- Progress is private to each browser session
- Multiple people can use same account simultaneously (different browsers)
- No limit on number of concurrent demo sessions
