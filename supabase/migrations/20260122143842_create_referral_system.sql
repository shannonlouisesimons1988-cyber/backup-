/*
  # Referral System Implementation

  ## Summary
  Implements a comprehensive referral system allowing partners to refer clients with tracked commissions and discounts.

  ## 1. New Tables
    - `referral_codes`
      - `id` (uuid, primary key) - Unique identifier for the referral code
      - `code` (text, unique, not null) - The actual referral code (e.g., "PARTNER2024")
      - `partner_email` (text, not null) - Email address of the referring partner
      - `partner_name` (text) - Display name of the partner
      - `rolling_count` (integer, default 0) - Count of successful referrals
      - `commission_rate` (numeric, default 0.20) - Commission rate (0.20 = 20%)
      - `is_active` (boolean, default true) - Whether the code is currently active
      - `created_at` (timestamptz, default now()) - Creation timestamp
      - `created_by` (uuid, FK → profiles.id) - Admin who created the code
      - `notes` (text) - Internal notes about the partnership

    - `referral_transactions`
      - `id` (uuid, primary key) - Unique transaction identifier
      - `referral_code_id` (uuid, FK → referral_codes.id) - The referral code used
      - `referred_user_id` (uuid, FK → profiles.id) - User who was referred
      - `commission_amount` (numeric) - Commission amount for this transaction
      - `stripe_payment_intent_id` (text) - Stripe payment intent ID
      - `transaction_date` (timestamptz, default now()) - When the transaction occurred
      - `status` (text) - Transaction status (pending, completed, refunded)

  ## 2. Modified Tables
    - `profiles`
      - Add `referred_by_code` (text, FK → referral_codes.code) - Referral code used at signup
      - Add `subscription_status` (text, default 'inactive') - Subscription status
      - Add `referral_discount_applied` (boolean, default false) - Whether discount was applied

  ## 3. Security
    - Enable RLS on all new tables
    - Admins can manage referral codes
    - Partners can view their own referral statistics
    - Referred users can view their referral info

  ## 4. Indexes
    - Index on referral_codes.code for fast lookups
    - Index on referral_codes.partner_email for partner queries
    - Index on referral_transactions.referral_code_id for reporting
    - Index on profiles.referred_by_code for analytics

  ## 5. Important Notes
    - rolling_count is incremented atomically via database triggers
    - Commission rates are configurable per partner
    - All monetary values use numeric type for precision
    - Referral codes are case-insensitive (normalized to uppercase)
*/

-- Create referral_codes table
CREATE TABLE IF NOT EXISTS referral_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  partner_email text NOT NULL,
  partner_name text,
  rolling_count integer DEFAULT 0 NOT NULL,
  commission_rate numeric(5,4) DEFAULT 0.20 NOT NULL CHECK (commission_rate >= 0 AND commission_rate <= 1),
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  notes text,
  CONSTRAINT code_format CHECK (code ~ '^[A-Z0-9_-]+$')
);

-- Create referral_transactions table
CREATE TABLE IF NOT EXISTS referral_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id uuid NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  referred_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  commission_amount numeric(10,2),
  stripe_payment_intent_id text,
  transaction_date timestamptz DEFAULT now() NOT NULL,
  status text DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'completed', 'refunded')),
  UNIQUE(referred_user_id, stripe_payment_intent_id)
);

-- Add referral columns to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'referred_by_code'
  ) THEN
    ALTER TABLE profiles ADD COLUMN referred_by_code text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'subscription_status'
  ) THEN
    ALTER TABLE profiles ADD COLUMN subscription_status text DEFAULT 'inactive' NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'referral_discount_applied'
  ) THEN
    ALTER TABLE profiles ADD COLUMN referral_discount_applied boolean DEFAULT false NOT NULL;
  END IF;
END $$;

-- Add foreign key constraint for referred_by_code
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'profiles_referred_by_code_fkey'
  ) THEN
    ALTER TABLE profiles
    ADD CONSTRAINT profiles_referred_by_code_fkey
    FOREIGN KEY (referred_by_code) REFERENCES referral_codes(code) ON DELETE SET NULL;
  END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_referral_codes_code ON referral_codes(code);
CREATE INDEX IF NOT EXISTS idx_referral_codes_partner_email ON referral_codes(partner_email);
CREATE INDEX IF NOT EXISTS idx_referral_codes_is_active ON referral_codes(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_referral_transactions_code_id ON referral_transactions(referral_code_id);
CREATE INDEX IF NOT EXISTS idx_referral_transactions_user_id ON referral_transactions(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_referral_transactions_date ON referral_transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_referred_by_code ON profiles(referred_by_code) WHERE referred_by_code IS NOT NULL;

-- Enable RLS
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for referral_codes

-- Admins can view all referral codes
CREATE POLICY "Admins can view all referral codes"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can insert referral codes
CREATE POLICY "Admins can insert referral codes"
  ON referral_codes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can update referral codes
CREATE POLICY "Admins can update referral codes"
  ON referral_codes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can delete referral codes
CREATE POLICY "Admins can delete referral codes"
  ON referral_codes FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Partners can view their own referral code stats
CREATE POLICY "Partners can view own referral codes"
  ON referral_codes FOR SELECT
  TO authenticated
  USING (
    partner_email = (SELECT email FROM profiles WHERE id = auth.uid())
  );

-- RLS Policies for referral_transactions

-- Admins can view all transactions
CREATE POLICY "Admins can view all referral transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Partners can view transactions from their referral codes
CREATE POLICY "Partners can view own referral transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM referral_codes
      WHERE referral_codes.id = referral_transactions.referral_code_id
      AND referral_codes.partner_email = (SELECT email FROM profiles WHERE id = auth.uid())
    )
  );

-- Referred users can view their own referral transactions
CREATE POLICY "Users can view own referral transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (referred_user_id = auth.uid());

-- Admins can insert referral transactions (for manual adjustments)
CREATE POLICY "Admins can insert referral transactions"
  ON referral_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Function to increment rolling_count atomically
CREATE OR REPLACE FUNCTION increment_referral_count()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referred_by_code IS NOT NULL AND OLD.referred_by_code IS NULL THEN
    UPDATE referral_codes
    SET rolling_count = rolling_count + 1
    WHERE code = NEW.referred_by_code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-increment rolling_count when a user is referred
DROP TRIGGER IF EXISTS trigger_increment_referral_count ON profiles;
CREATE TRIGGER trigger_increment_referral_count
  AFTER UPDATE OF referred_by_code ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION increment_referral_count();

-- Also increment on insert if referred_by_code is set
CREATE OR REPLACE FUNCTION increment_referral_count_on_insert()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referred_by_code IS NOT NULL THEN
    UPDATE referral_codes
    SET rolling_count = rolling_count + 1
    WHERE code = NEW.referred_by_code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_increment_referral_count_on_insert ON profiles;
CREATE TRIGGER trigger_increment_referral_count_on_insert
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION increment_referral_count_on_insert();

-- Function to validate referral code (can be called from client)
CREATE OR REPLACE FUNCTION validate_referral_code(code_input text)
RETURNS TABLE(
  is_valid boolean,
  code text,
  partner_name text,
  commission_rate numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    true AS is_valid,
    rc.code,
    rc.partner_name,
    rc.commission_rate
  FROM referral_codes rc
  WHERE UPPER(rc.code) = UPPER(code_input)
    AND rc.is_active = true
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::text, NULL::text, NULL::numeric;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission on validation function
GRANT EXECUTE ON FUNCTION validate_referral_code(text) TO authenticated, anon;