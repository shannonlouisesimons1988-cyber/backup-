# Backup and Recovery Documentation

## Overview

This document describes the backup and recovery procedures for the MindAtlas platform. Understanding these processes is critical for disaster recovery and business continuity.

## Data Storage Architecture

### Primary Data Store: Supabase PostgreSQL

All application data is stored in a Supabase-managed PostgreSQL database, including:

- **User Data**: profiles, auth accounts, subscriptions
- **Content Data**: mood entries, journal entries, goals, assessments
- **Session Data**: bookings, peer group enrollments, messages
- **Administrative Data**: risk flags, notifications, audit logs
- **Reference Data**: clinics, pricing products, peer groups

### File Storage: Supabase Storage (if applicable)

If the platform uses file uploads (e.g., user avatars, documents):
- Files stored in Supabase Storage buckets
- Organized by user ID or purpose
- Access controlled via RLS policies

### Authentication: Supabase Auth

- User authentication managed by Supabase Auth
- User accounts stored in `auth.users` table
- Passwords hashed and managed securely

## Backup Strategy

### Automatic Backups (Supabase Managed)

Supabase provides automatic daily backups for all projects:

**Backup Schedule**:
- Daily automated backups
- Retention period depends on your Supabase plan:
  - Free: 7 days
  - Pro: 30 days
  - Team/Enterprise: Custom retention

**What's Backed Up**:
- Complete database snapshot
- All tables and data
- Database schema and migrations
- RLS policies and functions

**What's NOT Backed Up Automatically**:
- Edge Function code (stored in Git)
- Environment variables (should be documented separately)
- Custom server configurations

### Accessing Supabase Backups

1. **Via Supabase Dashboard**:
   - Navigate to: Dashboard → Settings → Database → Backups
   - View available backup points
   - Download or restore directly from dashboard

2. **Via Supabase CLI**:
   ```bash
   # List available backups
   supabase db remote list-backups

   # Download a specific backup
   supabase db dump --db-url [connection-string] -f backup.sql
   ```

### Manual Backups (Recommended for Critical Events)

Create manual backups before:
- Major schema migrations
- Large data imports/exports
- Production deployments
- System upgrades

**Creating Manual Backup**:

```bash
# Export entire database
pg_dump -h [host] -U postgres -d postgres -F c -b -v -f "mindatlas_backup_$(date +%Y%m%d_%H%M%S).dump"

# Export specific tables
pg_dump -h [host] -U postgres -d postgres -t profiles -t mood_entries -F c -f "user_data_backup.dump"

# Export as SQL (human-readable)
pg_dump -h [host] -U postgres -d postgres -f "backup.sql"
```

**Connection Details**:
- Host: Available in Supabase Dashboard → Settings → Database
- Password: Database password (NOT your Supabase password)
- Port: Usually 5432
- Database: postgres

### Storage Backup (If Applicable)

If using Supabase Storage for files:

1. **List all buckets**: Via Supabase Dashboard → Storage
2. **Download files**: Use Supabase CLI or API to download all files
3. **Store offsite**: Keep copies in separate cloud storage (S3, etc.)

```javascript
// Example: Backup storage bucket
const { data: files } = await supabase.storage
  .from('bucket-name')
  .list();

for (const file of files) {
  const { data } = await supabase.storage
    .from('bucket-name')
    .download(file.name);
  // Save to local or external storage
}
```

## Recovery Procedures

### Scenario 1: Complete Database Loss

**Recovery Steps**:

1. **Restore from Supabase Backup**:
   ```bash
   # Via Supabase Dashboard
   # 1. Go to Settings → Database → Backups
   # 2. Select backup point
   # 3. Click "Restore"
   # 4. Confirm restoration
   ```

2. **Or restore from manual backup**:
   ```bash
   # Restore from .dump file
   pg_restore -h [host] -U postgres -d postgres -v backup.dump

   # Restore from .sql file
   psql -h [host] -U postgres -d postgres -f backup.sql
   ```

3. **Verify data integrity**:
   ```sql
   -- Check row counts
   SELECT COUNT(*) FROM profiles;
   SELECT COUNT(*) FROM mood_entries;

   -- Check recent data
   SELECT * FROM profiles ORDER BY created_at DESC LIMIT 10;
   ```

4. **Redeploy edge functions**:
   ```bash
   supabase functions deploy data-retention-cleanup
   supabase functions deploy create-checkout
   supabase functions deploy stripe-webhook
   supabase functions deploy peer-group-enrollment
   ```

5. **Verify application functionality**:
   - Test user login
   - Test data retrieval
   - Test payment processing
   - Check admin dashboard

**Estimated Recovery Time**: 1-4 hours depending on database size

### Scenario 2: Corrupted Table or Data

**Recovery Steps**:

1. **Identify affected data**:
   ```sql
   -- Example: Check for corrupted entries
   SELECT * FROM mood_entries WHERE created_at IS NULL;
   ```

2. **Restore specific table from backup**:
   ```bash
   # Extract single table from backup
   pg_restore -h [host] -U postgres -d postgres -t mood_entries backup.dump

   # Or restore from SQL backup
   # Extract table from SQL file and apply
   ```

3. **Or restore from point-in-time** (if available on your plan):
   - Supabase Pro+ plans support point-in-time recovery
   - Can restore to any point within retention period

4. **Verify restoration**:
   ```sql
   SELECT COUNT(*) FROM mood_entries;
   SELECT * FROM mood_entries WHERE user_id = '[test-user]';
   ```

**Estimated Recovery Time**: 30 minutes - 2 hours

### Scenario 3: Accidental Data Deletion

**Recovery Steps**:

1. **Immediate Action**:
   - Stop any automated processes that might compound the issue
   - Document what was deleted (tables, user IDs, time range)

2. **Check if soft-delete is available**:
   - Some tables may have `deleted_at` column
   - If so, restore by setting `deleted_at = NULL`

3. **Restore from most recent backup**:
   ```bash
   # If only specific users affected, extract their data
   pg_restore -h [host] -U postgres -d postgres \
     --data-only \
     -t profiles \
     -t mood_entries \
     backup.dump
   ```

4. **Manually merge data if needed**:
   - If recent data exists post-deletion
   - Carefully merge old backup data with new data
   - Avoid duplicates

**Estimated Recovery Time**: 1-3 hours

### Scenario 4: Schema Migration Failure

**Recovery Steps**:

1. **Do NOT attempt to fix forward immediately**
   - Rollback is safer than fixing broken state

2. **Restore database to pre-migration state**:
   ```bash
   # Use backup from before migration
   pg_restore -h [host] -U postgres -d postgres backup_pre_migration.dump
   ```

3. **Fix migration script**:
   - Identify and correct the error
   - Test on development environment first

4. **Re-run migration**:
   ```bash
   supabase migration up
   ```

5. **Verify application**:
   - Test all functionality
   - Check logs for errors

**Estimated Recovery Time**: 2-6 hours

## Disaster Recovery Plan

### Critical Systems Priority

1. **Database** (Highest Priority)
   - Contains all user data
   - Recovery time objective (RTO): 4 hours
   - Recovery point objective (RPO): 24 hours

2. **Authentication** (High Priority)
   - Managed by Supabase
   - Recovery time objective (RTO): 2 hours

3. **Edge Functions** (Medium Priority)
   - Redeployable from Git
   - Recovery time objective (RTO): 1 hour

4. **Frontend Application** (Medium Priority)
   - Redeployable from Git
   - Recovery time objective (RTO): 30 minutes

### Emergency Contacts

Document these internally:
- Supabase Support: support@supabase.io
- Technical Lead: [Contact information]
- Database Administrator: [Contact information]
- Emergency Response Team: [Contact information]

### Recovery Testing

**Schedule regular disaster recovery drills**:

1. **Monthly**: Verify backups are being created
2. **Quarterly**: Test backup restoration on staging environment
3. **Annually**: Full disaster recovery simulation

## Backup Best Practices

### DO

✓ **Test backups regularly** - Verify they can be restored
✓ **Automate where possible** - Use Supabase automatic backups
✓ **Document procedures** - Keep this document updated
✓ **Create manual backups** before major changes
✓ **Store backups offsite** - Don't rely only on Supabase
✓ **Monitor backup success** - Set up alerts
✓ **Encrypt backups** - Protect sensitive user data
✓ **Version control code** - Keep edge functions and migrations in Git

### DON'T

✗ **Don't skip pre-deployment backups**
✗ **Don't assume backups work without testing**
✗ **Don't store only one copy**
✗ **Don't share backup files insecurely**
✗ **Don't delay recovery procedures**
✗ **Don't panic - follow documented procedures**

## Backup Monitoring

### Verify Backups Are Working

```sql
-- Check Supabase backup status via API or dashboard
-- Set up monitoring alerts for:
-- - Backup failures
-- - Backup age (alert if > 48 hours old)
-- - Database size anomalies
```

### Backup Size Monitoring

Track backup sizes over time:
- Sudden increases may indicate data issues
- Sudden decreases may indicate data loss
- Set alerts for ±20% size changes

## Additional Safeguards

### Database Replication

- Supabase Pro+ includes read replicas
- Consider enabling for critical production data
- Provides additional failure protection

### Point-in-Time Recovery (PITR)

- Available on Supabase Pro+ plans
- Allows recovery to any point in time
- Invaluable for fine-grained recovery

### Off-Site Backups

Recommended external backup storage:
- AWS S3 with versioning enabled
- Google Cloud Storage
- Azure Blob Storage
- Encrypted, geographically distributed

## Related Documentation

- `/docs/data-retention-and-deletion.md` - Data retention policies
- `/supabase/migrations/` - Database schema migrations
- `/.env.example` - Environment variables template

## Maintenance Schedule

- **Daily**: Automated Supabase backups
- **Weekly**: Verify backup creation logs
- **Monthly**: Test restoration on staging
- **Quarterly**: Full disaster recovery drill
- **Annually**: Review and update procedures

## Version History

- **2026-02-02**: Initial documentation created
- Document should be updated whenever backup/recovery procedures change
