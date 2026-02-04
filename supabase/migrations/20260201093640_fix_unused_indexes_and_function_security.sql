/*
  # Fix Security Issues - Unused Indexes and Function Search Path

  ## Overview
  This migration addresses security and performance issues identified in the database audit:
  1. Removes unused indexes that add maintenance overhead without providing value
  2. Fixes function search_path vulnerability to prevent SQL injection attacks

  ## Changes Made

  ### 1. Dropped Unused Indexes
  - `idx_peer_groups_status` - Not being used for queries
  - `idx_mood_entries_entry_date` - Not being used for queries
  - `idx_peer_group_enrollments_group_id` - Not being used for queries
  - `idx_peer_group_enrollments_user_id` - Not being used for queries
  - `idx_peer_group_enrollments_status` - Not being used for queries
  - `idx_modality_matcher_results_user_id` - Not being used for queries
  - `idx_modality_matcher_results_completed_at` - Not being used for queries
  - `idx_mood_entries_user_id` - Not being used for queries
  - `idx_core_beliefs_user_id` - Not being used for queries
  - `idx_core_beliefs_completed_at` - Not being used for queries
  - `idx_core_beliefs_user_completed` - Not being used for queries
  - `idx_profiles_is_qa_test` - Not being used for queries

  ### 2. Fixed Function Security
  - Dropped `create_demo_account_simple` if it exists (mutable search path)
  - Fixed `create_demo_account` to use immutable search_path
  - Added explicit schema qualification to prevent SQL injection

  ## Security Notes
  - Unused indexes consume storage and slow down INSERT/UPDATE operations
  - Functions with mutable search_path can be exploited for privilege escalation
  - Setting search_path in function definition prevents namespace manipulation attacks
*/

-- ============================================================================
-- DROP UNUSED INDEXES
-- ============================================================================

-- Peer Groups indexes
DROP INDEX IF EXISTS idx_peer_groups_status;

-- Mood Entries indexes
DROP INDEX IF EXISTS idx_mood_entries_entry_date;
DROP INDEX IF EXISTS idx_mood_entries_user_id;

-- Peer Group Enrollments indexes
DROP INDEX IF EXISTS idx_peer_group_enrollments_group_id;
DROP INDEX IF EXISTS idx_peer_group_enrollments_user_id;
DROP INDEX IF EXISTS idx_peer_group_enrollments_status;

-- Modality Matcher Results indexes
DROP INDEX IF EXISTS idx_modality_matcher_results_user_id;
DROP INDEX IF EXISTS idx_modality_matcher_results_completed_at;

-- Core Beliefs Assessments indexes
DROP INDEX IF EXISTS idx_core_beliefs_user_id;
DROP INDEX IF EXISTS idx_core_beliefs_completed_at;
DROP INDEX IF EXISTS idx_core_beliefs_user_completed;

-- Profiles indexes
DROP INDEX IF EXISTS idx_profiles_is_qa_test;

-- ============================================================================
-- FIX FUNCTION SECURITY - SEARCH PATH VULNERABILITY
-- ============================================================================

-- Drop potentially vulnerable functions
DROP FUNCTION IF EXISTS create_demo_account_simple;
DROP FUNCTION IF EXISTS public.create_demo_account_simple;

-- Recreate create_demo_account with secure search_path
DROP FUNCTION IF EXISTS create_demo_account(uuid, text, text, text, text);

CREATE OR REPLACE FUNCTION create_demo_account(
  p_id uuid,
  p_email text,
  p_password text,
  p_full_name text,
  p_role text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  encrypted_pw text;
BEGIN
  -- Delete existing demo account if it exists
  DELETE FROM auth.users WHERE id = p_id;
  DELETE FROM public.profiles WHERE id = p_id;

  -- Create password hash using explicit schema
  encrypted_pw := pg_catalog.crypt(p_password, pg_catalog.gen_salt('bf'));

  -- Insert into auth.users with explicit schema
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role,
    aud,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  )
  VALUES (
    p_id,
    '00000000-0000-0000-0000-000000000000',
    p_email,
    encrypted_pw,
    pg_catalog.now(),
    pg_catalog.now(),
    pg_catalog.now(),
    pg_catalog.jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    ),
    pg_catalog.jsonb_build_object(
      'full_name', p_full_name
    ),
    false,
    'authenticated',
    'authenticated',
    '',
    '',
    '',
    ''
  );

  -- Update profile with explicit schema
  UPDATE public.profiles
  SET
    role = p_role,
    full_name = p_full_name,
    is_demo = true,
    account_status = 'active',
    has_premium_access = true,
    has_paid = CASE WHEN p_role = 'client' THEN true ELSE false END,
    has_consented = true,
    onboarding_complete = true,
    has_accepted_agreement = true,
    approved_at = pg_catalog.now(),
    subscription_status = CASE WHEN p_role = 'client' THEN 'active' ELSE 'inactive' END,
    updated_at = pg_catalog.now()
  WHERE id = p_id;

END;
$$;
