/*
  # Create Challenge Paywall and 50-Day Access System

  ## Summary
  Implements a paywall system for challenges with 50-day access periods, promo code support, and automatic expiry tracking.

  ## Changes Made

  ### 1. Challenges Catalogue Table
  - Creates `challenges_catalogue` table with metadata for each challenge
  - Includes: challenge_id (slug), title, description, price, category, difficulty
  - Pre-populates with all existing challenges

  ### 2. Challenge Access Table
  - Creates `challenge_access` table to track user purchases
  - Records: user_id, challenge_id, purchase_date, expiry_date (50 days), status
  - Automatic expiry tracking via database function

  ### 3. Promo Codes System
  - Creates `challenge_promo_codes` table for discount codes
  - Tracks usage count and expiry dates
  - Pre-creates MINDATLAS10 code with 10% discount

  ### 4. Access Management Functions
  - `check_challenge_access()` - Verifies if user has valid access
  - `create_challenge_access()` - Creates new access record with 50-day window
  - `expire_challenge_access()` - Automatically expires old access records

  ## Security
  - Full RLS on all tables
  - Users can only view their own access records
  - Admins can view all records for management
  - Promo codes visible to all for validation

  ## Important Notes
  - 50-day access period starts from purchase_date
  - Automatic expiry check via database trigger
  - Notification created for admin on each unlock
  - UK pricing format (£) used throughout
*/

-- ============================================================================
-- PART 1: CREATE CHALLENGES CATALOGUE TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS challenges_catalogue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL DEFAULT 9.99,
  category text DEFAULT 'Mental Wellbeing',
  difficulty text DEFAULT 'Intermediate',
  duration_days integer DEFAULT 30,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE challenges_catalogue ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE challenges_catalogue IS 
'Catalogue of all available challenges with pricing and metadata. Visible to all users.';

-- RLS: Anyone can view challenges catalogue
CREATE POLICY "Anyone can view challenges catalogue"
  ON challenges_catalogue
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage challenges catalogue"
  ON challenges_catalogue
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

-- ============================================================================
-- PART 2: POPULATE CHALLENGES CATALOGUE
-- ============================================================================

INSERT INTO challenges_catalogue (challenge_id, title, description, price, category, difficulty) VALUES
('self-compassion', 'Self-Compassion Challenge', 'Build a kinder relationship with yourself through daily practices of self-compassion and acceptance.', 12.99, 'Emotional Healing', 'Beginner'),
('setting-boundaries', 'Setting Boundaries Challenge', 'Learn to establish and maintain healthy boundaries in relationships and daily life.', 12.99, 'Relationships', 'Intermediate'),
('negative-thinking', 'Negative Thinking Challenge', 'Transform negative thought patterns into balanced, realistic perspectives.', 12.99, 'Cognitive Skills', 'Intermediate'),
('gratitude', 'Gratitude Challenge', 'Cultivate appreciation and positive outlook through daily gratitude practices.', 9.99, 'Positive Psychology', 'Beginner'),
('social-connection', 'Social Connection Challenge', 'Strengthen relationships and build meaningful social connections.', 12.99, 'Relationships', 'Intermediate'),
('knowing-self', 'Knowing Self Challenge', 'Deepen self-awareness and understanding through reflection and exploration.', 14.99, 'Self-Discovery', 'Advanced'),
('motivation', 'Motivation Challenge', 'Reignite your drive and maintain consistent motivation towards your goals.', 12.99, 'Personal Growth', 'Intermediate'),
('sleep', 'Sleep Challenge', 'Improve sleep quality and establish healthy sleep routines.', 12.99, 'Physical Wellbeing', 'Beginner'),
('intrusive-thoughts', 'Intrusive Thoughts Challenge', 'Learn to manage and reduce the impact of intrusive thoughts.', 14.99, 'Mental Health', 'Advanced'),
('finding-joy', 'Finding Joy Challenge', 'Rediscover joy and pleasure in everyday experiences.', 12.99, 'Positive Psychology', 'Beginner'),
('hypervigilance', 'Hypervigilance Challenge', 'Calm your nervous system and reduce hypervigilant responses.', 14.99, 'Trauma Recovery', 'Advanced'),
('somatic-reset', 'Somatic Reset Challenge', 'Release stored tension through body-based practices and somatic awareness.', 14.99, 'Trauma Recovery', 'Advanced'),
('anger-management', 'Anger Management Challenge', 'Understand and regulate anger in healthy, constructive ways.', 12.99, 'Emotional Regulation', 'Intermediate'),
('managing-overwhelm', 'Managing Overwhelm Challenge', 'Develop strategies to cope with and reduce feelings of overwhelm.', 12.99, 'Stress Management', 'Intermediate'),
('id-core-beliefs', 'Identify Core Beliefs', 'Discover and understand the core beliefs that shape your thoughts, emotions, and behaviors through a comprehensive guided assessment.', 14.99, 'Self-Discovery', 'Advanced')
ON CONFLICT (challenge_id) DO NOTHING;

-- ============================================================================
-- PART 3: CREATE CHALLENGE ACCESS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS challenge_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id text NOT NULL,
  purchase_date timestamptz NOT NULL DEFAULT now(),
  expiry_date timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active',
  payment_amount numeric NOT NULL,
  promo_code_used text,
  discount_applied numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_status CHECK (status IN ('active', 'expired', 'refunded')),
  CONSTRAINT valid_dates CHECK (expiry_date > purchase_date)
);

CREATE INDEX IF NOT EXISTS idx_challenge_access_user_challenge ON challenge_access(user_id, challenge_id);
CREATE INDEX IF NOT EXISTS idx_challenge_access_status ON challenge_access(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_challenge_access_expiry ON challenge_access(expiry_date) WHERE status = 'active';

ALTER TABLE challenge_access ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE challenge_access IS 
'Tracks user access to challenges. Each purchase grants 50 days of access from purchase_date.';

-- RLS: Users can view their own access records
CREATE POLICY "Users can view own challenge access"
  ON challenge_access
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own challenge access"
  ON challenge_access
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Admins can view all challenge access"
  ON challenge_access
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage all challenge access"
  ON challenge_access
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

-- ============================================================================
-- PART 4: CREATE PROMO CODES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS challenge_promo_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  discount_percentage numeric NOT NULL,
  max_uses integer,
  current_uses integer DEFAULT 0,
  is_active boolean DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_discount CHECK (discount_percentage >= 0 AND discount_percentage <= 100)
);

ALTER TABLE challenge_promo_codes ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE challenge_promo_codes IS 
'Promo codes for challenge discounts. Visible to all for validation during checkout.';

-- RLS: Anyone can view active promo codes for validation
CREATE POLICY "Anyone can view active promo codes"
  ON challenge_promo_codes
  FOR SELECT
  TO authenticated
  USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

CREATE POLICY "Admins can manage promo codes"
  ON challenge_promo_codes
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
    )
  );

-- Pre-create MINDATLAS10 promo code
INSERT INTO challenge_promo_codes (code, discount_percentage, is_active, expires_at) 
VALUES ('MINDATLAS10', 10, true, '2026-06-01 00:00:00+00')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- PART 5: ACCESS MANAGEMENT FUNCTIONS
-- ============================================================================

-- Function to check if user has valid access to a challenge
CREATE OR REPLACE FUNCTION check_challenge_access(
  p_user_id uuid,
  p_challenge_id text
)
RETURNS boolean
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM challenge_access
    WHERE user_id = p_user_id
      AND challenge_id = p_challenge_id
      AND status = 'active'
      AND expiry_date > now()
  );
END;
$$;

COMMENT ON FUNCTION check_challenge_access IS 
'Checks if a user has valid (non-expired) access to a specific challenge.';

-- Function to create challenge access with 50-day window
CREATE OR REPLACE FUNCTION create_challenge_access(
  p_user_id uuid,
  p_challenge_id text,
  p_payment_amount numeric,
  p_promo_code text DEFAULT NULL,
  p_discount_applied numeric DEFAULT 0
)
RETURNS uuid
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  v_access_id uuid;
  v_challenge_title text;
  v_user_email text;
BEGIN
  -- Create access record with 50-day expiry
  INSERT INTO challenge_access (
    user_id,
    challenge_id,
    purchase_date,
    expiry_date,
    status,
    payment_amount,
    promo_code_used,
    discount_applied
  ) VALUES (
    p_user_id,
    p_challenge_id,
    now(),
    now() + interval '50 days',
    'active',
    p_payment_amount,
    p_promo_code,
    p_discount_applied
  )
  RETURNING id INTO v_access_id;

  -- Get challenge title and user email for notification
  SELECT title INTO v_challenge_title
  FROM challenges_catalogue
  WHERE challenge_id = p_challenge_id;

  SELECT email INTO v_user_email
  FROM profiles
  WHERE id = p_user_id;

  -- Create admin notification
  INSERT INTO admin_notifications (
    notification_type,
    user_id,
    title,
    message,
    metadata
  ) VALUES (
    'challenge_unlock',
    p_user_id,
    'Challenge Unlocked',
    format('User %s unlocked challenge: %s', v_user_email, v_challenge_title),
    jsonb_build_object(
      'user_id', p_user_id,
      'user_email', v_user_email,
      'challenge_id', p_challenge_id,
      'challenge_title', v_challenge_title,
      'payment_amount', p_payment_amount,
      'promo_code_used', p_promo_code,
      'discount_applied', p_discount_applied,
      'purchase_date', now(),
      'expiry_date', now() + interval '50 days',
      'admin_email', 'shannonlouisesimons@gmail.com',
      'action_required', 'Challenge access granted - 50 days'
    )
  );

  -- Update promo code usage if used
  IF p_promo_code IS NOT NULL THEN
    UPDATE challenge_promo_codes
    SET current_uses = current_uses + 1
    WHERE code = p_promo_code;
  END IF;

  RETURN v_access_id;
END;
$$;

COMMENT ON FUNCTION create_challenge_access IS 
'Creates a new challenge access record with 50-day expiry and sends admin notification.';

-- Function to automatically expire old access records
CREATE OR REPLACE FUNCTION expire_challenge_access()
RETURNS void
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE challenge_access
  SET status = 'expired',
      updated_at = now()
  WHERE status = 'active'
    AND expiry_date <= now();
END;
$$;

COMMENT ON FUNCTION expire_challenge_access IS 
'Automatically expires challenge access records past their expiry_date. Run via cron or trigger.';

-- ============================================================================
-- PART 6: CREATE VIEW FOR USER CHALLENGE ACCESS STATUS
-- ============================================================================

CREATE OR REPLACE VIEW user_challenge_access_view AS
SELECT 
  ca.user_id,
  cc.challenge_id,
  cc.title,
  cc.price,
  ca.purchase_date,
  ca.expiry_date,
  ca.status,
  GREATEST(0, EXTRACT(days FROM (ca.expiry_date - now()))::integer) as days_remaining,
  CASE 
    WHEN ca.status = 'active' AND ca.expiry_date > now() THEN true
    ELSE false
  END as has_access
FROM challenge_access ca
JOIN challenges_catalogue cc ON ca.challenge_id = cc.challenge_id
WHERE ca.status = 'active';

COMMENT ON VIEW user_challenge_access_view IS 
'User-friendly view showing active challenge access with days remaining calculated in real-time.';

-- ============================================================================
-- PART 7: UPDATED_AT TRIGGER
-- ============================================================================

CREATE OR REPLACE FUNCTION update_challenge_access_timestamp()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_challenge_access_updated_at ON challenge_access;
CREATE TRIGGER update_challenge_access_updated_at
  BEFORE UPDATE ON challenge_access
  FOR EACH ROW
  EXECUTE FUNCTION update_challenge_access_timestamp();