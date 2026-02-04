/*
  # Fix Consent and Risk RLS Policies Infinite Recursion

  1. Problem
    - consent_records and risk_flags policies query the profiles table
    - This creates infinite recursion with profiles RLS
    - Errors appear when checking consent records

  2. Solution
    - Update policies to use SECURITY DEFINER helper functions
    - Remove direct queries to profiles table from RLS policies
    - Use is_admin() helper function instead

  3. Changes
    - Update consent_records admin policy
    - Update risk_flags policies to use helper functions

  4. Security
    - Maintains same permission structure
    - Uses safe SECURITY DEFINER functions
    - Eliminates circular dependencies
*/

-- Create helper function to check if user is facilitator (if not exists)
CREATE OR REPLACE FUNCTION public.is_facilitator()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() 
    AND role IN ('facilitator', 'senior_facilitator', 'admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Update consent_records policies
DROP POLICY IF EXISTS "Admins can view all consent records" ON public.consent_records;
CREATE POLICY "Admins can view all consent records" 
  ON public.consent_records FOR SELECT 
  TO authenticated
  USING (is_admin());

-- Update risk_flags policies  
DROP POLICY IF EXISTS "Facilitators can create risk flags" ON public.risk_flags;
CREATE POLICY "Facilitators can create risk flags" 
  ON public.risk_flags FOR INSERT 
  TO authenticated
  WITH CHECK (is_facilitator());

DROP POLICY IF EXISTS "Facilitators can view their own risk flags" ON public.risk_flags;
CREATE POLICY "Facilitators can view their own risk flags" 
  ON public.risk_flags FOR SELECT 
  TO authenticated
  USING (is_facilitator() AND flagged_by = auth.uid());

DROP POLICY IF EXISTS "Admins can view all risk flags" ON public.risk_flags;
CREATE POLICY "Admins can view all risk flags" 
  ON public.risk_flags FOR SELECT 
  TO authenticated
  USING (is_admin());

DROP POLICY IF EXISTS "Facilitators can update own risk flags" ON public.risk_flags;
CREATE POLICY "Facilitators can update own risk flags" 
  ON public.risk_flags FOR UPDATE 
  TO authenticated
  USING (is_facilitator() AND flagged_by = auth.uid());