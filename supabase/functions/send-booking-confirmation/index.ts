import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@^2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface BookingConfirmationData {
  userEmail: string;
  userName: string;
  bookingType: string;
  sessionDate: string;
  sessionTime?: string;
  zoomLink?: string;
  meetingPassword?: string;
  notes?: string;
  eventType: 'booking' | 'cancellation' | 'reschedule';
  userId?: string;
}

const DEMO_EMAILS = [
  'demo.admin@mindatlas.com',
  'demo.facilitator@mindatlas.com',
  'demo.clinic@mindatlas.com',
  'demo.client@mindatlas.com',
];

function isDemoEmail(email: string): boolean {
  const lowerEmail = email.toLowerCase();

  if (DEMO_EMAILS.includes(lowerEmail)) {
    return true;
  }

  const demoPatterns = [
    /^client\d+@mindatlas\.com$/,
    /^clinic\d+@mindatlas\.com$/,
    /^facilitator\d+@mindatlas\.com$/,
  ];

  return demoPatterns.some(pattern => pattern.test(lowerEmail));
}

async function isDemoAccount(email: string, userId?: string): Promise<boolean> {
  if (isDemoEmail(email)) {
    return true;
  }

  if (userId) {
    try {
      const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data } = await supabase
        .from('profiles')
        .select('is_qa_test')
        .eq('id', userId)
        .maybeSingle();

      return data?.is_qa_test === true;
    } catch {
      return false;
    }
  }

  return false;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const data: BookingConfirmationData = await req.json();

    if (await isDemoAccount(data.userEmail, data.userId)) {
      console.log('Demo account detected - skipping email notification');
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Demo account - email notification skipped',
          demo_mode: true,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const adminEmail = "shannonlouiseimons@gmail.com";

    const crisisDisclaimer = `
IMPORTANT SAFETY INFORMATION:
This is not a crisis service. If you are experiencing a mental health emergency:
• Lifeline: 13 11 14 (24/7)
• Beyond Blue: 1300 22 4636
• Emergency: 000

Your safety is our priority. Please reach out to these services if you need immediate support.
`;

    const consentAcknowledgement = `
By attending this session, you acknowledge that:
• You have read and understood our terms of service
• You consent to participate in this therapeutic session
• You understand this is not a crisis intervention service
• You agree to the session being conducted via secure video conferencing
`;

    let emailSubject = "";
    let emailBody = "";

    if (data.eventType === 'booking') {
      emailSubject = `Booking Confirmation - ${data.bookingType}`;
      emailBody = `
Dear ${data.userName},

Your booking has been confirmed!

SESSION DETAILS:
Type: ${data.bookingType}
Date: ${data.sessionDate}
${data.sessionTime ? `Time: ${data.sessionTime}` : ''}
${data.notes ? `Notes: ${data.notes}` : ''}

${data.zoomLink ? `
ZOOM MEETING INFORMATION:
Join URL: ${data.zoomLink}
${data.meetingPassword ? `Password: ${data.meetingPassword}` : ''}

Please join the session a few minutes early to ensure your audio and video are working properly.
` : 'Zoom meeting link will be sent to you closer to the session date.'}

${crisisDisclaimer}

${consentAcknowledgement}

NEED TO CANCEL OR RESCHEDULE?
Please contact us as soon as possible if you need to make changes to your booking.

Looking forward to supporting you on your journey,
The MindAtlas Team

---
This email was sent to: ${data.userEmail}
`;
    } else if (data.eventType === 'cancellation') {
      emailSubject = `Cancellation Confirmation - ${data.bookingType}`;
      emailBody = `
Dear ${data.userName},

Your session has been cancelled as requested.

CANCELLED SESSION:
Type: ${data.bookingType}
Date: ${data.sessionDate}
${data.sessionTime ? `Time: ${data.sessionTime}` : ''}

You can book a new session anytime through your MindAtlas account.

${crisisDisclaimer}

If you cancelled due to a crisis or urgent need, please contact the emergency services listed above.

Best regards,
The MindAtlas Team

---
This email was sent to: ${data.userEmail}
`;
    } else if (data.eventType === 'reschedule') {
      emailSubject = `Session Rescheduled - ${data.bookingType}`;
      emailBody = `
Dear ${data.userName},

Your session has been rescheduled.

NEW SESSION DETAILS:
Type: ${data.bookingType}
Date: ${data.sessionDate}
${data.sessionTime ? `Time: ${data.sessionTime}` : ''}

${data.zoomLink ? `
ZOOM MEETING INFORMATION:
Join URL: ${data.zoomLink}
${data.meetingPassword ? `Password: ${data.meetingPassword}` : ''}
` : 'Zoom meeting link will be sent to you closer to the session date.'}

${crisisDisclaimer}

${consentAcknowledgement}

Best regards,
The MindAtlas Team

---
This email was sent to: ${data.userEmail}
`;
    }

    console.log('Email notification prepared:', {
      to: [data.userEmail, adminEmail],
      subject: emailSubject,
      eventType: data.eventType,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Email notification logged. Integration with email service required.',
        details: {
          recipients: [data.userEmail, adminEmail],
          subject: emailSubject,
          eventType: data.eventType,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error('Error processing booking confirmation:', error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
