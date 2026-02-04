/*
  # Add Stripe integration support to existing tables

  1. Modifications to existing tables
    - Add columns to `purchases` table for Stripe payment tracking
    - Create new `subscriptions` table for recurring payments
    
  2. New columns in purchases table
    - `stripe_payment_intent_id` (text) - Stripe payment intent ID
    - `stripe_customer_id` (text) - Stripe customer ID
    - `user_email` (text) - Email for guest purchases
    - `purchase_metadata` (jsonb) - Store booking details
    
  3. New subscriptions table
    - Complete table for managing Stripe subscriptions
    
  4. Security
    - Maintain existing RLS policies
    - Add new policies for subscriptions table
*/

-- Add Stripe-related columns to purchases table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'purchases' AND column_name = 'stripe_payment_intent_id'
  ) THEN
    ALTER TABLE purchases ADD COLUMN stripe_payment_intent_id text UNIQUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'purchases' AND column_name = 'stripe_customer_id'
  ) THEN
    ALTER TABLE purchases ADD COLUMN stripe_customer_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'purchases' AND column_name = 'user_email'
  ) THEN
    ALTER TABLE purchases ADD COLUMN user_email text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'purchases' AND column_name = 'purchase_metadata'
  ) THEN
    ALTER TABLE purchases ADD COLUMN purchase_metadata jsonb DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  stripe_subscription_id text UNIQUE NOT NULL,
  stripe_customer_id text NOT NULL,
  plan_type text NOT NULL CHECK (plan_type IN ('weekly', 'monthly', 'premium')),
  status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz NOT NULL,
  current_period_end timestamptz NOT NULL,
  cancel_at_period_end boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- Create index for stripe_payment_intent_id in purchases
CREATE INDEX IF NOT EXISTS idx_purchases_stripe_payment_intent_id ON purchases(stripe_payment_intent_id);

-- Enable RLS on subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Subscriptions policies
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscriptions"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);