import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'npm:stripe@14.11.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, stripe-signature',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!stripeKey || !webhookSecret || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables');
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2024-12-18.acacia',
    });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      throw new Error('No stripe-signature header');
    }

    const body = await req.text();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    console.log('Webhook event:', event.type);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.mode === 'subscription' && session.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          );

          const { error: subError } = await supabase.from('subscriptions').insert({
            stripe_subscription_id: subscription.id,
            stripe_customer_id: subscription.customer as string,
            plan_type: session.metadata?.planType || 'monthly',
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          });

          if (subError) {
            console.error('Error creating subscription:', subError);
          }

          // Update user profile with subscription access
          if (session.customer_email) {
            const planType = session.metadata?.planType || 'monthly';
            const isPremium = planType === 'premium';

            const { error: profileError } = await supabase
              .from('profiles')
              .update({
                subscription_status: 'active',
                has_premium_access: isPremium,
                has_paid: true,
              })
              .eq('email', session.customer_email);

            if (profileError) {
              console.error('Error updating profile:', profileError);
            }

            // Create admin notification
            await supabase.from('admin_notifications').insert({
              notification_type: 'subscription_created',
              title: 'New Subscription',
              message: `New ${planType} subscription from ${session.customer_email}`,
              metadata: {
                email: session.customer_email,
                plan_type: planType,
                subscription_id: subscription.id,
              },
            });
          }
        } else if (session.mode === 'payment' && session.payment_intent) {
          const { error: purchaseError } = await supabase.from('purchases').insert({
            stripe_payment_intent_id: session.payment_intent as string,
            stripe_customer_id: session.customer as string | null,
            user_email: session.customer_email,
            payment_status: 'succeeded',
            amount_paid: (session.amount_total || 0) / 100,
            purchase_metadata: session.metadata || {},
          });

          if (purchaseError) {
            console.error('Error creating purchase:', purchaseError);
          }

          // Update user profile and grant access based on purchase type
          if (session.customer_email && session.metadata?.purchaseType) {
            const purchaseType = session.metadata.purchaseType;

            // Mark user as having paid
            const { error: profileError } = await supabase
              .from('profiles')
              .update({
                has_paid: true,
              })
              .eq('email', session.customer_email);

            if (profileError) {
              console.error('Error updating profile:', profileError);
            }

            // Handle booking creation for one-on-one sessions
            if (purchaseType === 'one_on_one' && session.metadata) {
              const { error: bookingError } = await supabase
                .from('one_on_one_bookings')
                .insert({
                  name: session.metadata.name,
                  email: session.customer_email,
                  booking_date: session.metadata.booking_date,
                  booking_time: session.metadata.booking_time + ':00',
                  day_of_week: session.metadata.day_of_week,
                  notes: session.metadata.notes || '',
                  status: 'confirmed',
                });

              if (bookingError) {
                console.error('Error creating one-on-one booking:', bookingError);
              }
            }

            // Handle booking creation for Shannon sessions
            if (purchaseType === 'shannon_session' && session.metadata) {
              const { error: shannonBookingError } = await supabase
                .from('shannon_bookings')
                .insert({
                  name: session.metadata.name,
                  email: session.customer_email,
                  booking_date: session.metadata.booking_date,
                  booking_time: session.metadata.booking_time + ':00',
                  day_of_week: session.metadata.day_of_week,
                  notes: session.metadata.notes || '',
                  status: 'confirmed',
                });

              if (shannonBookingError) {
                console.error('Error creating Shannon booking:', shannonBookingError);
              }
            }

            // Handle challenge access after payment
            if (purchaseType === 'challenge' && session.metadata?.user_id) {
              const { data: userData } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', session.metadata.user_id)
                .maybeSingle();

              if (userData) {
                const { error: challengeError } = await supabase
                  .from('challenge_credits')
                  .insert({
                    user_id: session.metadata.user_id,
                    credits_remaining: 1,
                    credits_purchased: 1,
                    purchase_type: 'single',
                    payment_id: session.payment_intent as string,
                  })
                  .select()
                  .maybeSingle();

                if (challengeError) {
                  console.error('Error creating challenge credit:', challengeError);
                } else {
                  console.log('Successfully granted single challenge access');
                }
              }
            }

            // Handle challenge bundle access after payment
            if (purchaseType === 'challenge_bundle' && session.metadata?.user_id) {
              const { data: userData } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', session.metadata.user_id)
                .maybeSingle();

              if (userData) {
                const { error: bundleError } = await supabase
                  .from('challenge_credits')
                  .insert({
                    user_id: session.metadata.user_id,
                    credits_remaining: 10,
                    credits_purchased: 10,
                    purchase_type: 'bundle',
                    payment_id: session.payment_intent as string,
                  })
                  .select()
                  .maybeSingle();

                if (bundleError) {
                  console.error('Error creating challenge bundle:', bundleError);
                } else {
                  console.log('Successfully granted 10 challenge credits');
                }
              }
            }

            // Handle peer group enrollment after payment
            if (purchaseType === 'peer_group' && session.metadata.user_id) {
              // Store peer group purchase - actual enrollment happens when user selects a specific group
              const { error: peerGroupError } = await supabase
                .from('purchases')
                .update({
                  metadata: {
                    ...session.metadata,
                    purchase_type: 'peer_group',
                    available_sessions: 1,
                  }
                })
                .eq('stripe_payment_intent_id', session.payment_intent as string);

              if (peerGroupError) {
                console.error('Error updating peer group purchase:', peerGroupError);
              } else {
                console.log('Successfully recorded peer group purchase');
              }
            }

            // Create admin notification
            let notificationMessage = '';
            let notificationTitle = 'New Purchase';
            switch (purchaseType) {
              case 'peer_group':
                notificationMessage = `Peer Group session purchased by ${session.customer_email} ($35 AUD)`;
                notificationTitle = 'Peer Group Purchase';
                break;
              case 'one_on_one':
                notificationMessage = `One-on-One Integration session purchased by ${session.customer_email} ($165 AUD)`;
                notificationTitle = 'One-on-One Session Purchase';
                break;
              default:
                notificationMessage = `Purchase completed by ${session.customer_email}`;
                notificationTitle = 'New Purchase';
            }

            await supabase.from('admin_notifications').insert({
              notification_type: 'purchase_completed',
              title: notificationTitle,
              message: notificationMessage,
              metadata: {
                email: session.customer_email,
                purchase_type: purchaseType,
                amount: (session.amount_total || 0) / 100,
                payment_intent_id: session.payment_intent,
                user_id: session.metadata?.user_id,
              },
            });
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error updating subscription:', error);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error deleting subscription:', error);
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        const { error } = await supabase
          .from('purchases')
          .update({
            payment_status: 'succeeded',
          })
          .eq('stripe_payment_intent_id', paymentIntent.id);

        if (error) {
          console.error('Error updating payment intent:', error);
        }
        break;
      }

      default:
        console.log('Unhandled event type:', event.type);
    }

    return new Response(
      JSON.stringify({ received: true }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Webhook error:', error);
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