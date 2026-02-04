# Zoom Meeting Integration Setup Guide

This guide explains how to integrate Zoom meetings with MindAtlas for virtual peer circles and one-on-one sessions.

## Overview

The MindAtlas platform supports two methods for adding Zoom meeting links:

1. **Manual Entry** (Recommended for most cases) - Manually create meetings in Zoom and paste the links
2. **Automated API Integration** (Optional) - Automatically generate Zoom meetings via API

## Method 1: Manual Zoom Link Entry (Recommended)

This is the simplest and most reliable method. No API configuration required.

### Steps:

1. **Create Meetings in Your Zoom Account**
   - Log in to your Zoom account at https://zoom.us
   - For weekly peer circles, create recurring meetings:
     - Click "Schedule a Meeting"
     - Set the topic (e.g., "Thursday Evening Peer Circle")
     - Choose "Recurring meeting"
     - Set recurrence to "Weekly" on the appropriate day
     - Enable "Waiting Room" for security
     - Save the meeting

2. **Copy the Meeting Join URL**
   - After creating the meeting, copy the join URL
   - It will look like: `https://zoom.us/j/1234567890?pwd=...`

3. **Add to MindAtlas**
   - Log in to MindAtlas as an admin or facilitator
   - Navigate to **Admin Dashboard → Manage Zoom Links**
   - Find the peer group or session
   - Click "Add Zoom Link"
   - Paste the join URL
   - Optionally add the Meeting ID and password
   - Click "Save Link"

### Best Practices for Manual Entry:

- Use **recurring meetings** for weekly peer circles to maintain the same link
- Enable **Waiting Room** in Zoom for participant security
- Include the **Meeting ID** so facilitators can reference it easily
- Store meeting passwords separately if required by your security policy
- Update links in MindAtlas if you change meeting details in Zoom

---

## Method 2: Automated Zoom API Integration (Optional)

For organizations wanting to automate meeting creation, you can integrate with the Zoom API.

### Prerequisites:

- A Zoom Pro, Business, or Enterprise account
- Admin access to your Zoom account
- Access to Supabase environment variables

### Setup Steps:

#### 1. Create a Server-to-Server OAuth App in Zoom

1. Go to https://marketplace.zoom.us/
2. Sign in with your Zoom admin account
3. Click "Develop" → "Build App"
4. Select "Server-to-Server OAuth"
5. Fill in the app information:
   - **App Name**: MindAtlas Integration
   - **Short Description**: Automatically create Zoom meetings for MindAtlas
   - **Company Name**: Your organization name
6. Click "Create"

#### 2. Configure App Credentials

1. On the "App Credentials" tab, you'll see:
   - **Account ID**
   - **Client ID**
   - **Client Secret**
2. Copy these values - you'll need them for the next step

#### 3. Add Scopes

1. Go to the "Scopes" tab
2. Add the following scopes:
   - `meeting:write:admin` - Create meetings
   - `meeting:read:admin` - Read meeting details
3. Click "Continue"

#### 4. Activate the App

1. Go to the "Activation" tab
2. Review the information
3. Click "Activate"

#### 5. Configure Supabase Environment Variables

1. Log in to your Supabase project at https://supabase.com
2. Go to **Project Settings → Edge Functions → Secrets**
3. Add the following secrets:
   ```
   ZOOM_ACCOUNT_ID=your_account_id_here
   ZOOM_CLIENT_ID=your_client_id_here
   ZOOM_CLIENT_SECRET=your_client_secret_here
   ```

#### 6. Using the API Integration

Once configured, you can use the automated Zoom meeting creation:

1. The system will automatically create meetings when needed
2. Admins and facilitators can still manually override links via the Zoom Management page
3. The API will create meetings with these default settings:
   - Host video: ON
   - Participant video: ON
   - Join before host: OFF
   - Mute upon entry: ON
   - Waiting room: ON
   - Audio: VoIP only

---

## Managing Zoom Links

### For Admins and Facilitators:

Access Zoom link management through:
- **Admin Dashboard → "Manage Zoom Links" button**
- Direct URL: `/admin/zoom-management`

### Updating Existing Links:

1. Navigate to Zoom Management page
2. Find the peer group or session
3. Click "Edit" on the existing Zoom link
4. Update the URL, Meeting ID, or password
5. Click "Save Link"

### Viewing Zoom Links:

- **Participants** see Zoom links only after enrolling in a peer group
- Links appear on:
  - Peer Circles page (for enrolled participants)
  - Bookings page (for scheduled sessions)
  - Email confirmations (after enrollment)

---

## Security Considerations

### Important Security Notes:

1. **Waiting Rooms**: Always enable Waiting Room in Zoom to screen participants
2. **Link Privacy**: Zoom links are only visible to enrolled participants via RLS policies
3. **Meeting Passwords**: Store passwords if your organization requires them
4. **Access Control**: Only admins, super_admins, facilitators, and senior_facilitators can set Zoom links
5. **Link Rotation**: Consider rotating meeting links periodically for security

### Database Security:

- Zoom links are stored in PostgreSQL with encryption at rest
- Row Level Security (RLS) ensures only authorized users see meeting links
- Meeting passwords are stored separately from join URLs

---

## Troubleshooting

### Common Issues:

**Issue**: Participants can't see Zoom links
- **Solution**: Ensure they are enrolled in the peer group
- Check that the link has been added via Zoom Management page
- Verify RLS policies are functioning correctly

**Issue**: Zoom API returns authentication errors
- **Solution**: Verify all three environment variables are set correctly
- Ensure the Server-to-Server OAuth app is activated
- Check that required scopes are granted

**Issue**: Meeting link doesn't work
- **Solution**: Verify the URL was copied correctly from Zoom
- Check that the meeting hasn't been deleted in Zoom
- Ensure the meeting is scheduled for the correct time

---

## Support

For technical support:
- Check the Supabase Edge Functions logs for API errors
- Review the browser console for client-side errors
- Contact your system administrator for access issues

---

## Reference

### Database Tables with Zoom Support:
- `peer_groups` - Recurring Zoom links for weekly circles
- `bookings` - One-time session links
- `one_on_one_sessions` - Individual session links

### Functions:
- `set_zoom_link()` - Manually set Zoom link for any supported table
- Edge Function: `create-zoom-meeting` - Automated Zoom meeting creation (optional)

### API Endpoints:
- POST `/functions/v1/create-zoom-meeting` - Create new Zoom meeting via API
