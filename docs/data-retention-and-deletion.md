# Automated Data Retention & Deletion System

## Overview

MindAtlas implements an automated data deletion system compliant with GDPR and data protection regulations. This system automatically deletes or anonymizes user data after the retention period expires.

## What Gets Deleted

When a user's data retention period expires, the following data is **permanently deleted**:

### User-Generated Content
- Mood entries (`mood_entries`)
- Goal responses (`goal_responses`)
- Daily prompt responses (`daily_prompt_responses`)
- Integration journal entries (`integration_journal_entries`)
- Core beliefs assessments (`core_beliefs_assessments`)
- Modality matcher results (`modality_matcher_results`)
- Journey data (`journey`)
- Integration quiz results (`integration_quiz_results`)

### Session & Interaction Data
- Facilitator messages (`facilitator_messages`)
- Bookings (`bookings`)
- One-on-one sessions (`one_on_one_sessions`)
- Peer group enrollments (`peer_group_enrollments`)
- Memberships (`memberships`)
- Client facilitator notes (`client_facilitator_notes`)
- Risk flags (`risk_flags`)

### Profile & Auth Data
- Profile is **anonymized** (email changed to `deleted_[id]@anonymized.local`, full_name set to "Deleted User")
- Auth account is **deleted** from Supabase Auth (`auth.users`)
- Clinic associations removed
- Premium access revoked

## When Data Is Deleted

### Retention Periods

1. **Active Accounts**: 12 months from `last_active_date`
   - Users with active subscriptions or recent purchases
   - Data retention period automatically extends with activity

2. **Deactivated Accounts**: 3 months from `deactivated_at`
   - Accounts explicitly deactivated by user or admin
   - Shorter retention period for inactive accounts

### Calculation Logic

The `data_retention_until` date is automatically calculated by a database trigger:

```sql
-- For deactivated accounts
data_retention_until = deactivated_at + 3 months

-- For active accounts
data_retention_until = last_active_date + 12 months
```

## How Deletion Works

### Automated Process

1. **Scheduled Execution**: The deletion job should be scheduled to run daily via cron job or scheduled task
2. **Query Expired Profiles**: Finds all deactivated profiles where `data_retention_until < current_date`
3. **Delete User Data**: Permanently removes all associated data (listed above)
4. **Anonymize Profile**: Replaces identifiable information with anonymized values
5. **Delete Auth Account**: Removes the user from Supabase Auth system
6. **Log Results**: Records deletion events without storing sensitive content

### Edge Function Endpoint

The deletion system is implemented as a Supabase Edge Function:

**Function**: `data-retention-cleanup`
**Path**: `/supabase/functions/data-retention-cleanup/index.ts`

### Security

- Requires service role key or CRON_SECRET for authorization
- Only processes deactivated accounts past retention date
- Deletion is irreversible
- No sensitive content is logged

## Configuration

### Scheduling the Cleanup Job

The edge function should be called on a schedule. Options:

#### Option 1: Supabase Cron (Recommended)
Configure in Supabase Dashboard → Database → Cron Jobs:
```sql
-- Run daily at 2:00 AM UTC
select cron.schedule(
  'data-retention-cleanup',
  '0 2 * * *',
  $$
  select net.http_post(
    url := 'https://[your-project].supabase.co/functions/v1/data-retention-cleanup',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    )
  );
  $$
);
```

#### Option 2: External Cron Service
Use an external cron service (e.g., GitHub Actions, cloud scheduler) to call:
```bash
curl -X POST \
  https://[your-project].supabase.co/functions/v1/data-retention-cleanup \
  -H "Authorization: Bearer [service-role-key]" \
  -H "Content-Type: application/json"
```

#### Option 3: Manual Execution (Testing)
For testing purposes, you can manually trigger via:
```bash
curl -X POST \
  https://[your-project].supabase.co/functions/v1/data-retention-cleanup \
  -H "Authorization: Bearer [service-role-key]"
```

### Environment Variables

The function uses these automatically configured environment variables:
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for admin operations
- `CRON_SECRET` (optional) - Additional secret for cron authentication

## Monitoring & Logs

### Success Response
```json
{
  "message": "Data retention cleanup completed",
  "deleted": 5,
  "anonymized": 5,
  "processedProfiles": 5
}
```

### No Expired Data
```json
{
  "message": "No expired data to clean up",
  "deleted": 0,
  "anonymized": 0
}
```

### Error Response
```json
{
  "message": "Data retention cleanup completed",
  "deleted": 3,
  "anonymized": 3,
  "errors": [
    "Failed to delete auth user abc-123: User not found"
  ],
  "processedProfiles": 4
}
```

### Viewing Logs

Check Supabase Edge Function logs:
1. Go to Supabase Dashboard → Edge Functions
2. Select `data-retention-cleanup`
3. View invocation logs and responses

## Testing

### Test the Function

1. **Create test deactivated account**:
```sql
-- Manually create expired profile for testing
UPDATE profiles
SET
  account_status = 'deactivated',
  deactivated_at = now() - INTERVAL '4 months',
  data_retention_until = now() - INTERVAL '1 day'
WHERE id = '[test-user-id]';
```

2. **Run the cleanup function** (manual trigger)

3. **Verify deletion**:
```sql
-- Check if user data was deleted
SELECT * FROM profiles WHERE id = '[test-user-id]';
-- Should show anonymized profile

SELECT * FROM mood_entries WHERE user_id = '[test-user-id]';
-- Should return no rows
```

## Compliance Notes

### GDPR Compliance
- ✓ Right to erasure implemented (automated deletion)
- ✓ Data minimization (only keeps necessary data)
- ✓ Storage limitation (defined retention periods)
- ✓ Irreversible deletion (cannot be recovered)

### Audit Trail
- Deletion events are logged (without sensitive data)
- Timestamps recorded in function logs
- User IDs logged for accountability

### User Communication
When implementing user-facing features:
- Inform users about retention periods in Privacy Policy
- Provide option to download data before account deletion
- Allow users to manually deactivate accounts

## Troubleshooting

### Function Not Running
1. Check edge function is deployed: `supabase/functions/data-retention-cleanup`
2. Verify cron job is scheduled correctly
3. Check function logs for errors

### Data Not Deleting
1. Verify `data_retention_until` dates are correctly calculated
2. Check that profiles have `account_status = 'deactivated'`
3. Ensure retention date is in the past
4. Review function logs for specific errors

### Partial Deletion
If some data deletes but errors occur:
- Check foreign key constraints
- Verify RLS policies allow deletion
- Review individual error messages in response

## Related Files

- `/supabase/functions/data-retention-cleanup/index.ts` - Edge function implementation
- `/supabase/migrations/20260202110555_add_data_retention_tracking.sql` - Database schema
- `/docs/backup-recovery.md` - Backup and recovery procedures

## Developer Notes

### Extending Retention Rules

To add new tables to deletion:
1. Add delete statement in edge function for the new table
2. Update this documentation
3. Test thoroughly before deploying

### Modifying Retention Periods

To change retention periods, update the trigger function:
```sql
-- In migration file: update_data_retention_date()
-- Change these intervals:
NEW.data_retention_until := NEW.deactivated_at + INTERVAL '3 months';  -- Deactivated
NEW.data_retention_until := ... + INTERVAL '12 months';  -- Active
```

### Important Considerations

- **Irreversible**: Once data is deleted, it CANNOT be recovered
- **Test First**: Always test on staging before production
- **Monitor Logs**: Regularly check deletion logs for errors
- **User Notice**: Ensure users are informed about retention policies
- **Legal Review**: Have retention periods reviewed by legal counsel
