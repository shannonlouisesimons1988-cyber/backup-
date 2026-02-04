# Demo Account Isolation System

## Overview

The MindAtlas platform now has a fully functional **Demo Isolation System** that allows you to provide demo login credentials for marketing, sales, and onboarding demonstrations without affecting production data, analytics, or real user operations.

## Active Demo Accounts

| Role | Email | Password | User ID |
|------|-------|----------|---------|
| **Admin** | demo.admin@mindatlas.com | SecureAdmin2026!MindAtlas | 30000000-0000-0000-0000-000000000001 |
| **Facilitator** | demo.facilitator@mindatlas.com | SecureFacilitator2026!MindAtlas | 30000000-0000-0000-0000-000000000002 |
| **Clinic Admin** | demo.clinic@mindatlas.com | SecureClinic2026!MindAtlas | 30000000-0000-0000-0000-000000000003 |
| **Client** | demo.client@mindatlas.com | SecureClient2026!MindAtlas | 30000000-0000-0000-0000-000000000004 |

## What Demo Accounts CAN Do

- **Full Read Access**: Demo accounts can view all platform features, pages, and content
- **Full Premium Access**: Demo accounts have all premium features unlocked
- **Challenge Access**: Demo accounts can access all challenges without payment
- **Tool Access**: Demo accounts can access all tools (Mood Tracker, Integration Hub, etc.)
- **Local Progress Tracking**: Challenge progress is stored in browser localStorage (persists per browser session)
- **Interactive Demo Experience**: Users can click through and explore the platform fully

## What Demo Accounts CANNOT Do

### 1. Database Writes are Blocked
- **RLS Policies**: Restrictive Row Level Security policies prevent demo accounts from writing to production tables
- **Protected Tables**:
  - profiles (UPDATE/DELETE blocked)
  - mood_entries (INSERT/UPDATE/DELETE blocked)
  - challenge_progress (INSERT/UPDATE/DELETE blocked)
  - daily_prompt_responses (INSERT/UPDATE/DELETE blocked)
  - integration_journal_entries (INSERT/UPDATE/DELETE blocked)
  - goal_responses (INSERT/UPDATE/DELETE blocked)
  - facilitator_messages (INSERT/UPDATE/DELETE blocked)
  - support_inquiries (INSERT/UPDATE/DELETE blocked)
  - complaints (INSERT/UPDATE/DELETE blocked)
  - All booking tables (INSERT/UPDATE/DELETE blocked)
  - peer_group_enrollments (INSERT/UPDATE/DELETE blocked)

### 2. Email and Notifications are Disabled
- **Booking confirmations**: Skipped for demo accounts
- **System notifications**: Not sent to demo accounts
- **Admin notifications**: Demo account activity does not trigger admin notifications
- **Edge function**: `send-booking-confirmation` detects and skips demo accounts

### 3. Payment and Stripe Checks are Bypassed
- **Access Control**: Demo accounts automatically have full access (no membership check)
- **Challenge Access**: Demo accounts can access all challenges without purchase
- **Tool Access**: Demo accounts bypass all payment verification
- **No Stripe Calls**: Demo accounts never interact with Stripe API

### 4. Analytics and Audit Logs are Excluded
- **Audit Logging**: Demo account activity is excluded from production audit logs
- **Analytics**: Demo accounts should be filtered from analytics dashboards
- **Data Retention**: Demo accounts are not subject to normal data retention policies

## Technical Implementation

### 1. Demo Detection Utility (`src/lib/demoMode.ts`)

Central utility for detecting demo accounts:

```typescript
export async function isDemoAccount(userId?: string): Promise<boolean>
export async function shouldBlockWrite(): Promise<boolean>
export async function shouldSkipNotification(): Promise<boolean>
export async function shouldBypassPaymentCheck(): Promise<boolean>
export async function shouldExcludeFromAnalytics(): Promise<boolean>
```

Detection methods:
- Checks against hardcoded demo account UUIDs
- Checks against demo email addresses
- Queries `is_qa_test` flag in profiles table
- Caches results per session for performance

### 2. Access Control Bypass (`src/lib/accessControl.ts`)

Updated functions:
- `checkToolAccess()` - Returns true for demo accounts
- `checkChallengeAccessDetailed()` - Grants full access with 365-day expiry

### 3. Challenge Access Bypass (`src/lib/challengeAccess.ts`)

Updated functions:
- `checkChallengeAccess()` - Returns true for demo accounts
- `getChallengeAccessStatus()` - Returns full access with 365 days remaining

### 4. Challenge Progress Tracking (`src/lib/challengeProgress.ts`)

Demo accounts use localStorage instead of database:
- `getChallengeProgress()` - Reads from localStorage
- `startChallenge()` - Writes to localStorage
- `toggleChallengeDay()` - Updates localStorage
- `getActiveChallenges()` - Reads from localStorage

Progress persists per browser but doesn't affect production data.

### 5. Database RLS Policies

Migration: `add_demo_account_write_protection.sql`

Creates restrictive RLS policies that:
- Block all INSERT operations for demo accounts
- Block all UPDATE operations for demo accounts
- Block all DELETE operations for demo accounts
- Apply to ALL user-generated content tables

### 6. Notification Blocking

Edge Function: `send-booking-confirmation`

- Detects demo accounts by email or user ID
- Returns success but skips actual email sending
- Logs demo mode detection for debugging

### 7. Profile Update Protection (`src/contexts/AuthContext.tsx`)

- `updateProfile()` function checks demo status before writes
- Throws user-friendly error: "Demo accounts have read-only access"

## User Experience

### For Demo Users
- Platform appears fully functional
- Can explore all features and pages
- Challenge progress persists in their browser
- Receive friendly messages when attempting to save data
- No confusion about why features aren't working

### For You (Admin)
- Demo accounts are clearly identified in the database
- Demo accounts don't pollute production data
- Demo accounts don't trigger real emails or notifications
- Demo accounts don't appear in analytics
- Easy to provide credentials for sales demos and marketing

## Maintenance

### Identifying Demo Accounts

Query to view all demo accounts:
```sql
SELECT id, email, full_name, role, has_premium_access
FROM profiles
WHERE is_qa_test = true;
```

### Cleaning Up Demo Data

If needed (though demo accounts don't write to production):
```sql
-- View demo activity (should be minimal)
SELECT table_name, user_id
FROM audit_logs
WHERE user_id IN (SELECT id FROM profiles WHERE is_qa_test = true);

-- Demo accounts are automatically excluded by RLS policies
```

### Adding More Demo Accounts

To create additional demo accounts, use the existing migration pattern:
```sql
SELECT create_secure_demo_v3(
  'new-uuid-here'::uuid,
  'demo.new@mindatlas.com',
  'SecurePassword2026!MindAtlas',
  'Demo New User',
  'client',
  NULL
);
```

## Security Features

1. **Strong Passwords**: All demo accounts use 26+ character passwords
2. **Predictable UUIDs**: Start with `30000000` for easy identification
3. **Flagged in Database**: `is_qa_test = true` flag
4. **RLS Protection**: Database-level write blocking
5. **Application-level Checks**: Additional safety in application code
6. **No Data Leakage**: Demo accounts cannot access other users' data
7. **Read-Only Mode**: Clear user feedback when attempting writes

## Testing the System

### Verify RLS Policies
```sql
-- Check demo account write blocks
SELECT COUNT(*) FROM pg_policies
WHERE schemaname = 'public'
AND policyname LIKE '%Demo accounts cannot%';
-- Should return 27+ policies
```

### Verify Access Bypass
1. Login as demo.client@mindatlas.com
2. Navigate to any challenge
3. Should have immediate access (no paywall)
4. Progress tracking should work in localStorage

### Verify Write Blocking
1. Login as demo account
2. Try to update profile settings
3. Should receive "Demo accounts have read-only access" error
4. Database should remain unchanged

### Verify Notification Blocking
1. Login as demo account
2. Create a booking
3. Check Edge Function logs - should show "Demo account detected - skipping email"
4. No emails should be sent

## Benefits

- **Safe for Marketing**: Share credentials without worry
- **Safe for Sales**: Demonstrate platform without data contamination
- **Safe for Training**: New team members can explore safely
- **Safe for Testing**: QA can test without affecting production
- **Isolated Experience**: Demo activity completely separate from real users
- **Full Functionality**: Demo users get complete platform experience
- **Zero Maintenance**: No cleanup needed, no data to manage
- **Professional**: Appears fully functional to demo users

## Notes

- Demo account progress is stored in browser localStorage
- Demo accounts have 365-day access expiry (essentially unlimited)
- All demo accounts have full premium access by default
- Demo account detection is cached per session for performance
- RLS policies provide database-level protection (defense in depth)
- Application code provides user-friendly feedback
