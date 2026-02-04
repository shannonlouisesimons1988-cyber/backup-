import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@^2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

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

    const exportData: any = {
      export_date: new Date().toISOString(),
      user_id: user.id,
      email: user.email,
      data: {}
    };

    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name, role, created_at, updated_at')
      .eq('id', user.id)
      .maybeSingle();

    if (profile) {
      exportData.data.profile = profile;
    }

    const { data: moodEntries } = await supabase
      .from('mood_entries')
      .select('entry_date, mood_rating, energy_level, window_of_tolerance, emotion_tags, notes, created_at')
      .eq('user_id', user.id)
      .order('entry_date', { ascending: false });

    if (moodEntries) {
      exportData.data.mood_entries = moodEntries;
    }

    const { data: journalEntries } = await supabase
      .from('integration_journal_entries')
      .select('framework, prompt_text, response, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (journalEntries) {
      exportData.data.journal_entries = journalEntries;
    }

    const { data: goals } = await supabase
      .from('goal_responses')
      .select('timeframe, prompt_text, response, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false});

    if (goals) {
      exportData.data.goals = goals;
    }

    const { data: challengeProgress } = await supabase
      .from('challenge_progress')
      .select('challenge_slug, challenge_name, days_completed, created_at, updated_at')
      .eq('user_id', user.id);

    if (challengeProgress) {
      exportData.data.challenge_progress = challengeProgress;
    }

    const { data: peerGroupEnrollments } = await supabase
      .from('peer_group_enrollments')
      .select(`
        enrollment_status,
        access_type,
        enrolled_at,
        peer_groups (name, day_of_week, time)
      `)
      .eq('user_id', user.id);

    if (peerGroupEnrollments) {
      exportData.data.peer_group_enrollments = peerGroupEnrollments;
    }

    const { data: oneOnOneSessions } = await supabase
      .from('one_on_one_sessions')
      .select('session_date, status, access_type, created_at')
      .eq('user_id', user.id)
      .order('session_date', { ascending: false });

    if (oneOnOneSessions) {
      exportData.data.one_on_one_sessions = oneOnOneSessions;
    }

    const { data: modalityResults } = await supabase
      .from('modality_matcher_results')
      .select('top_match, scores, completed_at')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });

    if (modalityResults) {
      exportData.data.modality_results = modalityResults;
    }

    const { data: coreBeliefAssessments } = await supabase
      .from('core_beliefs_assessments')
      .select('assessment_type, protective_scores, adaptive_scores, completed_at')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });

    if (coreBeliefAssessments) {
      exportData.data.core_belief_assessments = coreBeliefAssessments;
    }

    const { data: integrationQuizResults } = await supabase
      .from('integration_quiz_results')
      .select('quiz_type, responses, score, result_category, completed_at')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });

    if (integrationQuizResults) {
      exportData.data.integration_quiz_results = integrationQuizResults;
    }

    const { data: memberships } = await supabase
      .from('memberships')
      .select('membership_type, status, start_date, end_date, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (memberships) {
      exportData.data.memberships = memberships;
    }

    const { data: dailyPromptResponses } = await supabase
      .from('daily_prompts_responses')
      .select('prompt_text, response, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (dailyPromptResponses) {
      exportData.data.daily_prompt_responses = dailyPromptResponses;
    }

    return new Response(
      JSON.stringify(exportData, null, 2),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="mindatlas-data-export-${user.id}-${Date.now()}.json"`,
        },
      }
    );
  } catch (error) {
    console.error('Error exporting user data:', error);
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
