# Pricing Update - Complete ✓

All pricing has been updated across the frontend and backend. The existing design, styling, navigation, and trauma-informed tone have been maintained.

---

## Updated Pricing Structure

### Free Resources - $0
- All educational information and self-guided resources remain free

### Weekly Membership - $19 AUD per week
**Includes:**
- Access to all interactive tools
- Daily Check-In
- Preparation and Integration Prompts
- Modality Matcher
- Core Belief Finder
- Message Facilitator with 48-hour reply time
- 10% off Peer Groups
- 10% off One-on-One Integration Sessions

**Important:** "This is not a crisis service" is clearly displayed

### Peer Groups - $35 AUD per 60-minute group
**Details:**
- No sign-up required
- Groups run with minimum 4 participants
- If fewer than 4 participants, users can choose refund or transfer
- 12 hours' notice provided if group cannot proceed
- 10% member discount available ($31.50 with membership)

### One-on-One Integration Sessions - $165 AUD for 50 minutes
**Details:**
- Private trauma-informed facilitation
- Tailored to individual journey
- 24-hour cancellation policy
- 10% member discount available ($148.50 with membership)

### 15-Week Program - $17 AUD per week (Best Value)
**Includes:**
- Full membership access for 15 weeks
- All interactive tools
- 3 Peer Group sessions (included)
- 3 One-on-One Integration Sessions (included)
- Message Facilitator support
- **Equivalent value: $56 AUD per week**

---

## What Was Updated

### ✅ Frontend (PricingPage.tsx)
- Changed from 4-column to 3-column layout
- Updated all pricing to new amounts
- Changed plan names from "Option 1/2/3" to descriptive names
- Updated all feature lists to match new offerings
- Added "This is not a crisis service" disclaimer for Weekly Membership
- Updated FAQ section with new pricing information
- Changed individual sessions section to show Peer Groups ($35) and One-on-One ($165)
- Removed challenge purchases (no longer offered individually)
- Maintained all existing styling, colors, and trauma-informed tone

### ✅ Backend Edge Functions

**create-checkout/index.ts:**
- Updated subscription types from 'weekly'/'monthly'/'premium' to 'weekly_membership'/'program_15week'
- Changed Weekly Membership price from $13 to $19 AUD (1900 cents)
- Removed 'monthly' and 'premium' tiers
- Added 15-Week Program at $17 AUD per week (1700 cents)
- Updated purchase types to 'peer_group' and 'one_on_one' only
- Removed 'challenge' and 'challenge_bundle' purchase types
- Updated product descriptions

**stripe-webhook/index.ts:**
- Updated to handle new subscription types
- Changed purchase type handling for 'peer_group' and 'one_on_one'
- Updated admin notification messages with new pricing ($35 AUD, $165 AUD)
- Removed challenge-related logic

### ✅ Database (pricing_products table)
The database already contains the correct pricing:
- weekly_membership: $19 AUD per week
- peer_group: $35 AUD per 60 minutes
- one_on_one: $165 AUD per 50 minutes
- program_15week: $17 AUD per week (15 weeks total)

All products are active and include proper feature lists and terms.

---

## Stripe Configuration Required

You'll need to create two products in your Stripe Dashboard:

### 1. Weekly Membership
- Price: $19 AUD per week
- Recurring: Weekly billing
- Product name: "Weekly Membership"
- Description: "All interactive tools + Message Facilitator + 10% off sessions"

### 2. 15-Week Program
- Price: $17 AUD per week
- Recurring: Weekly billing for 15 weeks
- Product name: "15-Week Program"
- Description: "Full membership + 3 Peer Groups + 3 One-on-One sessions"

**Note:** Peer Groups and One-on-One sessions use dynamic pricing (no Stripe products needed).

Once created, update the `pricing_products` table with the Stripe Product IDs and Price IDs.

---

## Testing Checklist

Before going live:
- [ ] Test Weekly Membership subscription checkout ($19 AUD)
- [ ] Test 15-Week Program subscription checkout ($17 AUD)
- [ ] Test One-on-One session purchase ($165 AUD)
- [ ] Verify peer group navigation works
- [ ] Test member discount (10% off for active members)
- [ ] Verify "This is not a crisis service" message displays
- [ ] Check FAQ answers are accurate
- [ ] Test on mobile and desktop views
- [ ] Verify all pricing displays in AUD
- [ ] Confirm 24-hour cancellation policy mentioned for One-on-One

---

## Files Modified

1. `/src/pages/PricingPage.tsx` - Complete pricing page overhaul
2. `/supabase/functions/create-checkout/index.ts` - Updated and deployed
3. `/supabase/functions/stripe-webhook/index.ts` - Updated and deployed

---

## Summary

All pricing has been updated to reflect:
- **Free Resources** remain free
- **Weekly Membership** at $19 AUD/week with all tools and 10% discounts
- **Peer Groups** at $35 AUD per 60-minute session (minimum 4 participants)
- **One-on-One Sessions** at $165 AUD per 50 minutes (24hr cancellation)
- **15-Week Program** at $17 AUD/week (best value with included sessions)

The pricing page maintains the existing design system with sky-blue/teal colors, trauma-informed language, and clear, accessible information. All backend logic has been updated to handle the new pricing structure through Stripe.
