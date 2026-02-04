/*
  # Add Senior Facilitator Role

  1. Changes
    - Adds 'senior_facilitator' to the allowed roles in profiles table
    - Updates CHECK constraint to include the new role
    - Senior facilitator sits between clinic admin and facilitator in hierarchy
    - Provides enhanced clinical oversight and supervision capabilities

  2. Role Hierarchy (highest to lowest)
    - admin: Platform-wide administration
    - clinic: Clinic-level administration
    - senior_facilitator: Clinical leadership and supervision (NEW)
    - facilitator: Direct client support
    - client: Service recipient

  3. Rationale
    - Supports clinical supervision and quality assurance
    - Enables team leadership without full administrative access
    - Provides career progression path for facilitators
    - Maintains separation between clinical and administrative duties
    - Allows larger clinics to have tiered clinical staff structure

  4. Migration Safety
    - Existing data is not modified
    - Constraint is updated to include new role
    - No breaking changes to existing roles
*/

-- Drop the existing CHECK constraint
DO $$
BEGIN
  -- Drop the old constraint if it exists
  IF EXISTS (
    SELECT 1
    FROM information_schema.constraint_column_usage
    WHERE table_name = 'profiles' AND constraint_name = 'profiles_role_check'
  ) THEN
    ALTER TABLE profiles DROP CONSTRAINT profiles_role_check;
  END IF;
END $$;

-- Add updated CHECK constraint with senior_facilitator role
ALTER TABLE profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'clinic', 'senior_facilitator', 'facilitator', 'client'));

-- Update any RLS policies that reference specific roles to include senior_facilitator
-- Most policies use role IN ('facilitator', ...) so they'll automatically include senior_facilitator
-- But we should explicitly update them for clarity

-- Update "Clinic staff can view clinic profiles" to explicitly include senior_facilitator
DROP POLICY IF EXISTS "Clinic staff can view clinic profiles" ON profiles;
CREATE POLICY "Clinic staff can view clinic profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    clinic_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('clinic', 'senior_facilitator', 'facilitator')
      AND p.clinic_id = profiles.clinic_id
    )
  );

COMMENT ON CONSTRAINT profiles_role_check ON profiles IS 
  'Enforces valid roles: admin (platform), clinic (clinic admin), senior_facilitator (clinical supervisor), facilitator (therapist), client (service user)';
