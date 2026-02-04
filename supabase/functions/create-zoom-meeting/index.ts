import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@^2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ZoomMeetingRequest {
  tableName: 'bookings' | 'peer_groups' | 'one_on_one_sessions';
  recordId: string;
  topic: string;
  startTime?: string;
  duration?: number;
  isRecurring?: boolean;
}

interface ZoomMeetingResponse {
  id: string;
  join_url: string;
  password?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const zoomAccountId = Deno.env.get("ZOOM_ACCOUNT_ID");
    const zoomClientId = Deno.env.get("ZOOM_CLIENT_ID");
    const zoomClientSecret = Deno.env.get("ZOOM_CLIENT_SECRET");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if Zoom is configured
    if (!zoomAccountId || !zoomClientId || !zoomClientSecret) {
      return new Response(
        JSON.stringify({
          error: "Zoom API not configured",
          message: "Please configure Zoom API credentials in your environment variables"
        }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Get user from JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if user is admin or facilitator
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || !['admin', 'super_admin', 'facilitator', 'senior_facilitator'].includes(profile.role)) {
      return new Response(
        JSON.stringify({ error: "Only administrators and facilitators can create Zoom meetings" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const requestData: ZoomMeetingRequest = await req.json();
    const { tableName, recordId, topic, startTime, duration = 60, isRecurring = false } = requestData;

    // Get Zoom OAuth token using Server-to-Server OAuth
    const tokenResponse = await fetch(
      `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${zoomAccountId}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`${zoomClientId}:${zoomClientSecret}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Zoom OAuth error:', errorText);
      return new Response(
        JSON.stringify({
          error: "Failed to authenticate with Zoom",
          details: errorText
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { access_token } = await tokenResponse.json();

    // Create Zoom meeting
    const meetingPayload: any = {
      topic,
      type: isRecurring ? 8 : 2, // 2 = scheduled, 8 = recurring with no fixed time
      duration,
      settings: {
        host_video: true,
        participant_video: true,
        join_before_host: false,
        mute_upon_entry: true,
        waiting_room: true,
        audio: 'voip',
        auto_recording: 'none',
      },
    };

    // Add start time if provided
    if (startTime && !isRecurring) {
      meetingPayload.start_time = startTime;
      meetingPayload.timezone = 'Australia/Sydney';
    }

    // For recurring meetings
    if (isRecurring) {
      meetingPayload.recurrence = {
        type: 2, // Weekly
        repeat_interval: 1,
      };
    }

    const meetingResponse = await fetch(
      'https://api.zoom.us/v2/users/me/meetings',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(meetingPayload),
      }
    );

    if (!meetingResponse.ok) {
      const errorText = await meetingResponse.text();
      console.error('Zoom meeting creation error:', errorText);
      return new Response(
        JSON.stringify({
          error: "Failed to create Zoom meeting",
          details: errorText
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const meeting: ZoomMeetingResponse = await meetingResponse.json();

    // Update the database record with the Zoom meeting link
    const { data, error } = await supabase.rpc('set_zoom_link', {
      p_table_name: tableName,
      p_record_id: recordId,
      p_zoom_link: meeting.join_url,
      p_meeting_id: meeting.id.toString(),
      p_meeting_password: meeting.password || null,
    });

    if (error) {
      console.error('Database update error:', error);
      return new Response(
        JSON.stringify({
          error: "Failed to save Zoom meeting link",
          details: error.message
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        meeting: {
          id: meeting.id,
          join_url: meeting.join_url,
          password: meeting.password,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error('Error:', error);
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
