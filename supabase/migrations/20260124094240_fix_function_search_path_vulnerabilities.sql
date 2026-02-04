/*
  # Fix Function Search Path Security Vulnerabilities

  1. Security Enhancement
    - Set explicit search_path for all functions to prevent SQL injection attacks
    - Functions with mutable search_path can be exploited through malicious schemas
    - Setting search_path to 'public, pg_catalog' prevents this
    
  2. Functions Updated (23 functions)
    All functions now have explicit search_path set to prevent manipulation
    
  3. Important Notes
    - CRITICAL security fix
    - Prevents search_path manipulation attacks
    - No functional changes to function behavior
*/

-- Set explicit search_path for all public functions
ALTER FUNCTION sync_profile_consent_status() SET search_path = public, pg_catalog;

ALTER FUNCTION sync_profile_onboarding_status() SET search_path = public, pg_catalog;

ALTER FUNCTION approve_user_account(target_user_id uuid, new_role text, assigned_clinic_id uuid) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION validate_referral_code(code_input text) SET search_path = public, pg_catalog;

ALTER FUNCTION get_referral_discount_rate() SET search_path = public, pg_catalog;

ALTER FUNCTION user_belongs_to_clinic(user_id_param uuid, clinic_id_param uuid) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION get_user_clinic_id() SET search_path = public, pg_catalog;

ALTER FUNCTION get_clinic_for_referral_code(code_id uuid) SET search_path = public, pg_catalog;

ALTER FUNCTION auto_populate_clinic_id() SET search_path = public, pg_catalog;

ALTER FUNCTION get_clinic_payout_report(clinic_id_param uuid) SET search_path = public, pg_catalog;

ALTER FUNCTION increment_referral_count() SET search_path = public, pg_catalog;

ALTER FUNCTION increment_referral_count_on_insert() SET search_path = public, pg_catalog;

ALTER FUNCTION validate_multi_tenant_isolation() SET search_path = public, pg_catalog;

ALTER FUNCTION get_facilitator_client_ids(facilitator_id uuid) SET search_path = public, pg_catalog;

ALTER FUNCTION facilitator_can_access_client(facilitator_id uuid, client_id uuid) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION cleanup_old_webhook_events() SET search_path = public, pg_catalog;

ALTER FUNCTION toggle_challenge_day(p_challenge_id text, p_day integer) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION get_active_challenges() SET search_path = public, pg_catalog;

ALTER FUNCTION apply_referral_to_profile(p_user_id uuid, p_code text) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION create_initial_consent_records(p_user_id uuid) SET search_path = public, pg_catalog;

ALTER FUNCTION validate_facilitator_client_access(p_facilitator_id uuid, p_client_id uuid) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION check_user_permission(p_user_id uuid, p_required_role text, OUT has_permission boolean, OUT user_role text) 
  SET search_path = public, pg_catalog;

ALTER FUNCTION validate_clinic_access(p_user_id uuid, p_clinic_id uuid) 
  SET search_path = public, pg_catalog;