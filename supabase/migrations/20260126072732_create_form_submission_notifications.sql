/*
  # Create Form Submission Notification System

  ## Summary
  Automatically creates admin notifications when users submit peer circle sign-ups or FAQ questions.

  ## Changes Made

  ### 1. Database Triggers
  - Trigger on `peer_circle_signups` table to notify admins
  - Trigger on `faq_submissions` table to notify admins
  - Notifications appear in `admin_notifications` table

  ### 2. Notification Functions
  - `notify_peer_circle_signup()` - Creates notification when someone signs up for peer circle
  - `notify_faq_submission()` - Creates notification when someone submits FAQ question
  - Both functions are SECURITY DEFINER for safe execution

  ## Security
  - Functions run with elevated privileges but are carefully scoped
  - Only insert notifications, no data modification
  - Safe search_path set to prevent injection

  ## Important Notes
  - Admin receives real-time notifications in their dashboard
  - Includes email context: shannonlouisesimons@gmail.com should monitor admin notifications
  - External email integration can be added via Edge Functions if needed
*/

-- ============================================================================
-- PART 1: PEER CIRCLE SIGNUP NOTIFICATION FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION notify_peer_circle_signup()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO admin_notifications (
    notification_type,
    user_id,
    title,
    message,
    metadata
  ) VALUES (
    'peer_circle_signup',
    NEW.user_id,
    'New Peer Circle Interest',
    format('New peer circle sign-up from %s (%s). Preferred day: %s', 
      NEW.full_name, 
      NEW.email,
      NEW.preferred_day
    ),
    jsonb_build_object(
      'signup_id', NEW.id,
      'full_name', NEW.full_name,
      'email', NEW.email,
      'phone', NEW.phone,
      'preferred_day', NEW.preferred_day,
      'message', NEW.message,
      'created_at', NEW.created_at,
      'action_required', 'Contact this person to discuss peer circle availability',
      'admin_email', 'shannonlouisesimons@gmail.com'
    )
  );
  
  RETURN NEW;
END;
$$;

-- ============================================================================
-- PART 2: FAQ SUBMISSION NOTIFICATION FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION notify_faq_submission()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO admin_notifications (
    notification_type,
    user_id,
    title,
    message,
    metadata
  ) VALUES (
    'faq_submission',
    NEW.user_id,
    'New FAQ Question Submitted',
    format('New FAQ question in category: %s. Question: %s', 
      COALESCE(NEW.category, 'General'),
      LEFT(NEW.question, 100) || CASE WHEN LENGTH(NEW.question) > 100 THEN '...' ELSE '' END
    ),
    jsonb_build_object(
      'faq_id', NEW.id,
      'name', NEW.name,
      'email', NEW.email,
      'category', NEW.category,
      'question', NEW.question,
      'is_anonymous', NEW.is_anonymous,
      'created_at', NEW.created_at,
      'action_required', 'Review and answer this FAQ question',
      'admin_email', 'shannonlouisesimons@gmail.com'
    )
  );
  
  RETURN NEW;
END;
$$;

-- ============================================================================
-- PART 3: CREATE TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_notify_peer_circle_signup ON peer_circle_signups;
CREATE TRIGGER trigger_notify_peer_circle_signup
  AFTER INSERT ON peer_circle_signups
  FOR EACH ROW
  EXECUTE FUNCTION notify_peer_circle_signup();

DROP TRIGGER IF EXISTS trigger_notify_faq_submission ON faq_submissions;
CREATE TRIGGER trigger_notify_faq_submission
  AFTER INSERT ON faq_submissions
  FOR EACH ROW
  EXECUTE FUNCTION notify_faq_submission();

-- ============================================================================
-- PART 4: CREATE NOTIFICATION SUMMARY VIEW
-- ============================================================================

CREATE OR REPLACE VIEW pending_form_submissions_view AS
SELECT 
  'peer_circle' as form_type,
  pcs.id,
  pcs.full_name as name,
  pcs.email,
  pcs.preferred_day as detail,
  pcs.status,
  pcs.created_at,
  pcs.message as notes
FROM peer_circle_signups pcs
WHERE pcs.status = 'pending'

UNION ALL

SELECT 
  'faq' as form_type,
  faq.id,
  COALESCE(faq.name, 'Anonymous') as name,
  COALESCE(faq.email, 'anonymous') as email,
  faq.category as detail,
  faq.status,
  faq.created_at,
  faq.question as notes
FROM faq_submissions faq
WHERE faq.status = 'pending'

ORDER BY created_at DESC;

COMMENT ON VIEW pending_form_submissions_view IS 
'Admin dashboard view combining all pending form submissions for easy review.';