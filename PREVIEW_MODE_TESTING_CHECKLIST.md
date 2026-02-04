# Preview Mode Testing Checklist

## Quick Test Guide

### Test 1: Logged Out User
**Pages to test:**
- `/mood-tracker`
- `/id-core-beliefs`
- `/modality-matcher`
- `/hub`
- `/challenge-gratitude`
- `/challenge-self-compassion`

**Expected behavior:**
✅ Preview card displays
✅ "Sign In to Unlock" button visible
✅ Click opens sign-in modal
✅ No tool functionality or data loads
✅ No console errors

---

### Test 2: Logged In, No Membership
**Account:** Create a new account or use one without active membership

**Expected behavior:**
✅ Preview card displays
✅ "Upgrade to Unlock" button visible
✅ Click opens paywall modal
✅ No tool functionality or data loads
✅ No console errors

---

### Test 3: Active Membership
**Account:** Use demo.client@mindatlas.com or account with active membership

**Expected behavior:**
✅ Full tool displays (no preview)
✅ All interactive elements work
✅ User data loads correctly
✅ No preview card visible
✅ No console errors

---

### Test 4: Sign-In Flow
1. Visit any tool page while logged out
2. Click "Sign In to Unlock"
3. Complete sign-in

**Expected behavior:**
✅ Modal opens correctly
✅ Sign-in completes successfully
✅ Access rechecks automatically
✅ Tool unlocks if membership exists
✅ Shows "Upgrade" button if no membership

---

### Test 5: Upgrade Flow
1. Sign in to account without membership
2. Visit any tool page
3. Click "Upgrade to Unlock"
4. View pricing options

**Expected behavior:**
✅ Paywall modal opens
✅ Shows correct pricing
✅ Membership options displayed
✅ Can proceed to purchase

---

## Security Verification

### No Data Leaks
✅ Preview mode makes zero API calls
✅ No user data in preview card
✅ No database queries in preview
✅ Console shows no unauthorized requests

### Access Control
✅ Tools only render after access granted
✅ Preview and tool are mutually exclusive
✅ No bypass possible via URL manipulation
✅ RLS policies remain enforced

---

## Tools with Preview Mode

### Fully Implemented:
1. ✅ Mood Tracker
2. ✅ Core Beliefs Identifier
3. ✅ Core Belief Results
4. ✅ Modality Matcher
5. ✅ Integration Hub
6. ✅ All 14 Challenges (auto-generated previews)

### Other Protected Tools:
- Daily Check-In (wrapped, no custom preview yet)
- Interactive Journalling (wrapped, no custom preview yet)
- Message Facilitator (wrapped, no custom preview yet)
- Goals (wrapped, no custom preview yet)

---

## Build Verification

✅ **Build Status:** PASSED
✅ **TypeScript:** No errors
✅ **Bundle Size:** 774.67 kB (1.88 kB increase)
✅ **No Breaking Changes:** Backward compatible

---

## Quick Demo Flow

### Best way to see preview mode:
1. Open incognito window
2. Visit: `/mood-tracker`
3. See preview card with features
4. Click "Sign In to Unlock"
5. Sign in as demo.client@mindatlas.com
6. Watch tool unlock automatically
7. See full Mood Tracker functionality

---

## Common Issues to Watch For

### If preview doesn't show:
- Check user is actually logged out / has no membership
- Check browser console for errors
- Verify ToolAccessWrapper is wrapping the page
- Verify previewComponent prop is passed

### If tool doesn't unlock after sign-in:
- Check membership is actually active
- Check access control function returns true
- Force refresh to clear cached access state
- Check console for access check errors

### If CTA buttons don't work:
- Check AuthModal/PaywallModal state
- Check onSignIn/onUpgrade props are passed
- Verify modal z-index isn't blocked
- Check for JavaScript errors

---

## Test Priority

### High Priority (Must Test):
1. Logged out user sees previews
2. Active membership user sees full tools
3. Sign-in flow works from preview
4. No data loads in preview mode

### Medium Priority (Should Test):
1. Upgrade flow opens correctly
2. Challenge previews show correct info
3. All tool previews display properly
4. Design matches existing system

### Low Priority (Nice to Test):
1. Mobile responsiveness
2. Loading states
3. Error states
4. Analytics tracking

---

## Success Criteria

All tests pass if:
- ✅ Preview cards display correctly for unauthorized users
- ✅ Full tools display correctly for authorized users
- ✅ No security vulnerabilities (data leaks)
- ✅ Sign-in and upgrade flows work smoothly
- ✅ Design is consistent with existing platform
- ✅ No regressions in existing functionality
- ✅ Build completes without errors
