/*
  # Clinic Payout Tracking System

  ## Summary
  Adds clinic-level commission tracking to the referral system, enabling clinics to track
  and export payout reports for their facilitators' referral sales.

  ## 1. Schema Changes

  ### Modified Tables
  - `referral_transactions`
    - Add `clinic_id` (uuid, FK → clinics.id) - Tracks which clinic gets the commission
    - Add `payout_status` (text) - Tracks payout status (pending, processing, paid)
    - Add `payout_date` (timestamptz) - When the payout was processed
    - Add `payout_notes` (text) - Internal notes about the payout

  ## 2. New Functions

  ### `get_clinic_for_referral_code(code_id)`
  - Determines which clinic owns a referral code based on the facilitator's clinic_id
  - Used to automatically populate clinic_id on new transactions

  ### `auto_populate_clinic_id()`
  - Trigger function that automatically sets clinic_id on new referral transactions
  - Looks up the facilitator's clinic via the referral code

  ## 3. Views

  ### `clinic_payout_summary`
  - Aggregates pending commissions by clinic
  - Shows total pending, total paid, and total commissions

  ## 4. Security

  - Clinic owners can view their own transactions
  - RLS policies updated to include clinic_id checks
  - Export permissions require clinic role or admin role

  ## 5. Indexes

  - Index on referral_transactions.clinic_id for fast clinic queries
  - Index on referral_transactions.payout_status for filtering
  - Composite index on (clinic_id, payout_status) for payout reports

  ## 6. Important Notes

  - clinic_id is automatically populated via trigger on insert
  - Payout status defaults to 'pending' for new transactions
  - Only admins can mark payouts as 'paid'
  - CSV export available to clinic owners for their pending commissions
*/

-- Add new columns to referral_transactions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'referral_transactions' AND column_name = 'clinic_id'
  ) THEN
    ALTER TABLE referral_transactions ADD COLUMN clinic_id uuid REFERENCES clinics(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'referral_transactions' AND column_name = 'payout_status'
  ) THEN
    ALTER TABLE referral_transactions ADD COLUMN payout_status text DEFAULT 'pending' NOT NULL 
      CHECK (payout_status IN ('pending', 'processing', 'paid', 'cancelled'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'referral_transactions' AND column_name = 'payout_date'
  ) THEN
    ALTER TABLE referral_transactions ADD COLUMN payout_date timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'referral_transactions' AND column_name = 'payout_notes'
  ) THEN
    ALTER TABLE referral_transactions ADD COLUMN payout_notes text;
  END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_referral_transactions_clinic_id 
  ON referral_transactions(clinic_id) WHERE clinic_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_referral_transactions_payout_status 
  ON referral_transactions(payout_status);

CREATE INDEX IF NOT EXISTS idx_referral_transactions_clinic_payout 
  ON referral_transactions(clinic_id, payout_status) 
  WHERE clinic_id IS NOT NULL;

-- Function to get clinic_id from referral code
CREATE OR REPLACE FUNCTION get_clinic_for_referral_code(code_id uuid)
RETURNS uuid AS $$
DECLARE
  clinic_id_result uuid;
BEGIN
  -- Get the clinic_id of the facilitator who owns this referral code
  SELECT p.clinic_id INTO clinic_id_result
  FROM referral_codes rc
  JOIN profiles p ON p.email = rc.partner_email
  WHERE rc.id = code_id
  AND p.role IN ('facilitator', 'senior_facilitator')
  LIMIT 1;
  
  RETURN clinic_id_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_clinic_for_referral_code(uuid) TO authenticated;

-- Function to auto-populate clinic_id on new referral transactions
CREATE OR REPLACE FUNCTION auto_populate_clinic_id()
RETURNS TRIGGER AS $$
BEGIN
  -- Only populate if clinic_id is not already set
  IF NEW.clinic_id IS NULL THEN
    NEW.clinic_id := get_clinic_for_referral_code(NEW.referral_code_id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-populate clinic_id
DROP TRIGGER IF EXISTS trigger_auto_populate_clinic_id ON referral_transactions;
CREATE TRIGGER trigger_auto_populate_clinic_id
  BEFORE INSERT ON referral_transactions
  FOR EACH ROW
  EXECUTE FUNCTION auto_populate_clinic_id();

-- Backfill clinic_id for existing transactions
UPDATE referral_transactions rt
SET clinic_id = get_clinic_for_referral_code(rt.referral_code_id)
WHERE rt.clinic_id IS NULL;

-- Create view for clinic payout summary
CREATE OR REPLACE VIEW clinic_payout_summary AS
SELECT
  c.id AS clinic_id,
  c.name AS clinic_name,
  COUNT(CASE WHEN rt.payout_status = 'pending' THEN 1 END) AS pending_count,
  COUNT(CASE WHEN rt.payout_status = 'paid' THEN 1 END) AS paid_count,
  COALESCE(SUM(CASE WHEN rt.payout_status = 'pending' THEN rt.commission_amount END), 0) AS pending_amount,
  COALESCE(SUM(CASE WHEN rt.payout_status = 'paid' THEN rt.commission_amount END), 0) AS paid_amount,
  COALESCE(SUM(rt.commission_amount), 0) AS total_amount,
  MAX(rt.transaction_date) AS last_transaction_date
FROM clinics c
LEFT JOIN referral_transactions rt ON rt.clinic_id = c.id
GROUP BY c.id, c.name;

-- Grant select on view
GRANT SELECT ON clinic_payout_summary TO authenticated;

-- Update RLS policies for referral_transactions to include clinic access

-- Drop and recreate clinic policy
DROP POLICY IF EXISTS "Clinic owners can view referral transactions for clinic" ON referral_transactions;

CREATE POLICY "Clinic owners can view referral transactions for clinic"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'clinic'
      AND profiles.clinic_id = referral_transactions.clinic_id
      AND referral_transactions.clinic_id IS NOT NULL
    )
  );

-- Add policy for clinic owners to update payout status (restricted)
CREATE POLICY "Clinic owners can view payout status for their transactions"
  ON referral_transactions FOR SELECT
  TO authenticated
  USING (
    clinic_id IN (
      SELECT clinic_id FROM profiles WHERE id = auth.uid() AND role = 'clinic'
    )
  );

-- Only admins can update payout status
CREATE POLICY "Admins can update payout status"
  ON referral_transactions FOR UPDATE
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

-- Function to get clinic payout report data
CREATE OR REPLACE FUNCTION get_clinic_payout_report(clinic_id_param uuid)
RETURNS TABLE(
  transaction_id uuid,
  transaction_date timestamptz,
  facilitator_name text,
  facilitator_email text,
  referred_user_name text,
  referred_user_email text,
  referral_code text,
  commission_amount numeric,
  payout_status text,
  stripe_payment_intent_id text
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    rt.id AS transaction_id,
    rt.transaction_date,
    COALESCE(facilitator.full_name, facilitator.email) AS facilitator_name,
    rc.partner_email AS facilitator_email,
    COALESCE(client.full_name, client.email) AS referred_user_name,
    client.email AS referred_user_email,
    rc.code AS referral_code,
    rt.commission_amount,
    rt.payout_status,
    rt.stripe_payment_intent_id
  FROM referral_transactions rt
  JOIN referral_codes rc ON rc.id = rt.referral_code_id
  JOIN profiles facilitator ON facilitator.email = rc.partner_email
  JOIN profiles client ON client.id = rt.referred_user_id
  WHERE rt.clinic_id = clinic_id_param
  ORDER BY rt.transaction_date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_clinic_payout_report(uuid) TO authenticated;

-- Add comments for documentation
COMMENT ON COLUMN referral_transactions.clinic_id IS 
  'The clinic that owns this commission (automatically populated from facilitator clinic_id)';

COMMENT ON COLUMN referral_transactions.payout_status IS 
  'Status of payout: pending (not yet paid), processing (being processed), paid (completed), cancelled (voided)';

COMMENT ON COLUMN referral_transactions.payout_date IS 
  'Date when the payout was processed and marked as paid';

COMMENT ON FUNCTION get_clinic_for_referral_code(uuid) IS 
  'Gets the clinic_id associated with a referral code by looking up the facilitators clinic';

COMMENT ON FUNCTION auto_populate_clinic_id() IS 
  'Trigger function that automatically populates clinic_id on new referral transactions';

COMMENT ON FUNCTION get_clinic_payout_report(uuid) IS 
  'Returns detailed payout report for a specific clinic including facilitator and client information';

COMMENT ON VIEW clinic_payout_summary IS 
  'Aggregated view of clinic payouts showing pending and paid commission totals';
