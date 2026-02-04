import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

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

    const authHeader = req.headers.get("Authorization");
    const isAuthorized =
      authHeader === `Bearer ${supabaseServiceKey}` ||
      authHeader === `Bearer ${Deno.env.get("CRON_SECRET")}`;

    if (!isAuthorized) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = (await import("npm:@supabase/supabase-js@2.57.4")).createClient(
      supabaseUrl,
      supabaseServiceKey
    );

    const deletedUsers: string[] = [];
    const anonymizedUsers: string[] = [];
    let errors: string[] = [];

    const { data: expiredProfiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, email, full_name, data_retention_until")
      .lt("data_retention_until", new Date().toISOString())
      .eq("account_status", "deactivated");

    if (profileError) {
      throw new Error(`Error fetching expired profiles: ${profileError.message}`);
    }

    if (!expiredProfiles || expiredProfiles.length === 0) {
      return new Response(
        JSON.stringify({
          message: "No expired data to clean up",
          deleted: 0,
          anonymized: 0,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    for (const profile of expiredProfiles) {
      try {
        const userId = profile.id;

        await supabase.from("mood_entries").delete().eq("user_id", userId);
        await supabase.from("goal_responses").delete().eq("user_id", userId);
        await supabase.from("daily_prompt_responses").delete().eq("user_id", userId);
        await supabase.from("integration_journal_entries").delete().eq("user_id", userId);
        await supabase.from("core_beliefs_assessments").delete().eq("user_id", userId);
        await supabase.from("modality_matcher_results").delete().eq("user_id", userId);
        await supabase.from("journey").delete().eq("user_id", userId);
        await supabase.from("integration_quiz_results").delete().eq("user_id", userId);
        await supabase.from("facilitator_messages").delete().eq("user_id", userId);
        await supabase.from("bookings").delete().eq("user_id", userId);
        await supabase.from("one_on_one_sessions").delete().eq("user_id", userId);
        await supabase.from("peer_group_enrollments").delete().eq("user_id", userId);
        await supabase.from("memberships").delete().eq("user_id", userId);
        await supabase.from("client_facilitator_notes").delete().eq("client_id", userId);
        await supabase.from("risk_flags").delete().eq("user_id", userId);

        const anonymizedEmail = `deleted_${userId.substring(0, 8)}@anonymized.local`;
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            email: anonymizedEmail,
            full_name: "Deleted User",
            clinic_id: null,
            has_premium_access: false,
          })
          .eq("id", userId);

        if (updateError) {
          errors.push(`Failed to anonymize profile ${userId}: ${updateError.message}`);
        } else {
          anonymizedUsers.push(userId);
        }

        const { error: authError } = await supabase.auth.admin.deleteUser(userId);
        if (authError) {
          errors.push(`Failed to delete auth user ${userId}: ${authError.message}`);
        } else {
          deletedUsers.push(userId);
        }

        console.log(`Successfully processed deletion for user ${userId} (${profile.email})`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        errors.push(`Error processing user ${profile.id}: ${errorMessage}`);
        console.error(`Error processing user ${profile.id}:`, error);
      }
    }

    return new Response(
      JSON.stringify({
        message: "Data retention cleanup completed",
        deleted: deletedUsers.length,
        anonymized: anonymizedUsers.length,
        errors: errors.length > 0 ? errors : undefined,
        processedProfiles: expiredProfiles.length,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Data retention cleanup error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
