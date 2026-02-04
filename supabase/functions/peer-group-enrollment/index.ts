import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@^2.39.0";
import Stripe from "npm:stripe@^14.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface EnrollmentRequest {
  groupId: string;
  returnUrl?: string;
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
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the actual app origin from request headers
    const origin = req.headers.get('origin') || 'http://localhost:5173';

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

    const { groupId, returnUrl }: EnrollmentRequest = await req.json();

    if (!groupId) {
      return new Response(
        JSON.stringify({ error: "Group ID is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // First, check if the group exists and get its current capacity
    const { data: groupData, error: groupError } = await supabase
      .from("peer_groups")
      .select("id, name, current_enrollment, max_capacity, status")
      .eq("id", groupId)
      .maybeSingle();

    if (groupError || !groupData) {
      return new Response(
        JSON.stringify({ error: "Group not found" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if group is full
    if (groupData.current_enrollment >= groupData.max_capacity) {
      return new Response(
        JSON.stringify({
          error: "group_full",
          message: "This group is full. Maximum 15 participants allowed.",
          capacity: {
            current: groupData.current_enrollment,
            max: groupData.max_capacity,
          },
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if user already enrolled
    const { data: existingEnrollment } = await supabase
      .from("peer_group_enrollments")
      .select("id")
      .eq("group_id", groupId)
      .eq("user_id", user.id)
      .eq("enrollment_status", "enrolled")
      .maybeSingle();

    if (existingEnrollment) {
      return new Response(
        JSON.stringify({
          error: "already_enrolled",
          message: "You are already enrolled in this group",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Call the database function to check access and enroll
    const { data: enrollmentResult, error: enrollError } = await supabase
      .rpc("enroll_in_peer_group", {
        p_user_id: user.id,
        p_group_id: groupId,
        p_access_type: "subscription",
        p_payment_id: null,
      });

    if (enrollError) {
      console.error("Enrollment error:", enrollError);
      return new Response(
        JSON.stringify({ error: "Enrollment failed", details: enrollError.message }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // If enrollment requires payment
    if (!enrollmentResult.success && enrollmentResult.requires_payment) {
      // Check if Stripe is configured
      if (!stripeSecretKey) {
        return new Response(
          JSON.stringify({
            error: "payment_not_configured",
            message: "Payment system is not configured. Please contact support.",
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      // Create Stripe checkout session for single group access
      const stripe = new Stripe(stripeSecretKey, {
        apiVersion: "2024-11-20.acacia",
      });

      const session = await stripe.checkout.sessions.create({
        customer_email: user.email,
        line_items: [
          {
            price_data: {
              currency: "aud",
              product_data: {
                name: "Single Peer Group Access",
                description: `Access to ${groupData.name}`,
              },
              unit_amount: 2500, // $25 AUD
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${returnUrl || origin}/peer-circles?enrollment=success&group=${groupId}`,
        cancel_url: `${returnUrl || origin}/peer-circles?enrollment=cancelled`,
        metadata: {
          user_id: user.id,
          group_id: groupId,
          access_type: "single_purchase",
          type: "peer_group_enrollment",
        },
      });

      return new Response(
        JSON.stringify({
          success: false,
          requires_payment: true,
          checkout_url: session.url,
          message: "Subscription required. Redirecting to checkout...",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // If enrollment was successful
    if (enrollmentResult.success) {
      return new Response(
        JSON.stringify({
          success: true,
          enrollment_id: enrollmentResult.enrollment_id,
          message: "Successfully enrolled in the peer group!",
          group: groupData,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Handle other errors
    return new Response(
      JSON.stringify({
        error: enrollmentResult.error || "enrollment_failed",
        message: enrollmentResult.message || "Failed to enroll in group",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in peer-group-enrollment:", error);
    return new Response(
      JSON.stringify({
        error: "internal_error",
        message: error.message || "An unexpected error occurred",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
