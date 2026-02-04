// Utility to help migrate from alert() to toast notifications
// This file documents the replacement pattern for all alert() calls

export const ALERT_REPLACEMENTS = {
  // PricingPage.tsx
  'Failed to start checkout. Please try again.': { type: 'error' as const },

  // PromptsPage.tsx
  'Failed to submit. Please try again or contact shannonlouisesimons@gmail.com': { type: 'error' as const },

  // BookingsPage.tsx
  'Failed to book session. Please try again.': { type: 'error' as const },

  // DownloadsPage.tsx
  'This resource requires premium access. Please upgrade to download.': { type: 'warning' as const },

  // MoodTrackerPage.tsx
  'Failed to save entry. Please try again.': { type: 'error' as const },
  'Your mood history has been cleared.': { type: 'success' as const },
  'Failed to clear history. Please try again.': { type: 'error' as const },

  // LegalPrivacyPage.tsx
  'Failed to submit complaint. Please try again or contact us directly at shannonlouisesimons@gmail.com': { type: 'error' as const },
  'Please type "DELETE MY ACCOUNT" exactly to confirm.': { type: 'warning' as const },
  'Your account deletion request has been submitted. An administrator will process your request and all data will be permanently erased.': { type: 'success' as const },
  'Failed to process account deletion. Please contact shannonlouisesimons@gmail.com for assistance.': { type: 'error' as const },

  // IntegrationHubPage.tsx
  'Failed to submit note. Please try again.': { type: 'error' as const },

  // ShannonBookingsPage.tsx
  'Session booked successfully! You will receive a confirmation email shortly.': { type: 'success' as const },

  // DailyPromptInput.tsx & InteractivePrompt.tsx
  'Please sign in to save your responses': { type: 'warning' as const },
  'Failed to save response. Please try again.': { type: 'error' as const },
};
