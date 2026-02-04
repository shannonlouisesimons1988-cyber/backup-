# Auth DB Connection Strategy Fix

## Issue
Your project's Auth server is currently configured to use a fixed number of connections (10), which doesn't scale with database instance size increases.

## Required Fix
Switch to percentage-based connection allocation strategy to enable proper scaling.

## How to Fix (Supabase Dashboard)

1. **Log into Supabase Dashboard**
   - Go to https://app.supabase.com
   - Select your project

2. **Navigate to Database Settings**
   - Click on "Database" in the left sidebar
   - Go to the "Connection pooling" section

3. **Update Auth Connection Strategy**
   - Find "Auth server connection strategy"
   - Change from "Fixed number" to "Percentage"
   - Set to **5%** (recommended default)
   - Click "Save"

## What This Does
- Allows the auth server to automatically scale connections based on instance size
- Prevents auth server bottlenecks when upgrading database instances
- Recommended setting: 5% of total available connections
- Minimum: 10 connections
- Maximum: 100 connections

## Verification
After making the change:
1. The auth server will automatically adjust its connection pool
2. No application restart required
3. Changes take effect immediately

## Technical Details
- Percentage-based pooling calculates: `max_connections * percentage`
- For a database with 100 connections: 5% = 5 connections (minimum 10 applied)
- For a database with 500 connections: 5% = 25 connections
- This ensures auth scales proportionally with your infrastructure

## Alternative: SQL Configuration (Not Recommended)
While some pooling settings can be configured via SQL, the auth server connection strategy is best managed through the Supabase dashboard for consistency and proper application of settings.

## Support
If you cannot access these settings in your dashboard, contact Supabase support or check your project's plan tier, as some settings may require specific plan levels.
