import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from 'npm:stripe@14.11.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) {
      throw new Error('Stripe secret key not configured');
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2024-12-18.acacia',
    });

    const { type, email, metadata, successUrl, cancelUrl } = await req.json();

    const origin = req.headers.get('origin') || 'http://localhost:5173';

    let sessionConfig: Stripe.Checkout.SessionCreateParams;

    if (type === 'subscription') {
      const { planType } = metadata;

      let priceData: { currency: string; unit_amount: number; recurring: { interval: 'week' }; product_data: { name: string; description: string } };

      switch (planType) {
        case 'weekly_membership':
          priceData = {
            currency: 'aud',
            unit_amount: 1900,
            recurring: { interval: 'week' },
            product_data: {
              name: 'Weekly Membership',
              description: 'All interactive tools + Message Facilitator + 10% off sessions (AUD, Inc. GST)',
            },
          };
          break;
        case 'program_15week':
          priceData = {
            currency: 'aud',
            unit_amount: 1700,
            recurring: { interval: 'week' },
            product_data: {
              name: '15-Week Program',
              description: 'Full membership + 3 Peer Groups + 3 One-on-One sessions (AUD, Inc. GST)',
            },
          };
          break;
        default:
          throw new Error('Invalid plan type');
      }

      sessionConfig = {
        customer_email: email,
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [
          {
            price_data: priceData,
            quantity: 1,
          },
        ],
        success_url: successUrl || `${origin}/pricing?success=true`,
        cancel_url: cancelUrl || `${origin}/pricing?canceled=true`,
        metadata: {
          type: 'subscription',
          planType,
        },
      };
    } else {
      const { purchaseType, amount, name } = metadata;

      let description = '';
      switch (purchaseType) {
        case 'peer_group':
          description = 'Peer Group Session (60 minutes)';
          break;
        case 'one_on_one':
          description = 'One-on-One Integration Session (50 minutes)';
          break;
        default:
          throw new Error('Invalid purchase type');
      }

      sessionConfig = {
        customer_email: email,
        payment_method_types: ['card'],
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'aud',
              product_data: {
                name: description,
                description: name || description,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        success_url: successUrl || `${origin}/bookings?success=true`,
        cancel_url: cancelUrl || `${origin}/bookings?canceled=true`,
        metadata: {
          type: 'purchase',
          purchaseType,
          ...metadata,
        },
      };
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    return new Response(
      JSON.stringify({ sessionId: session.id, url: session.url }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});