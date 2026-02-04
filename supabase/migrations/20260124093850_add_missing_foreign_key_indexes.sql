/*
  # Add Missing Foreign Key Indexes

  1. Performance Optimization
    - Add indexes for all unindexed foreign keys to improve query performance
    - Foreign keys without indexes can cause significant slowdowns on JOIN operations
    
  2. Indexes Added
    - admin_notifications.user_id
    - assessment_responses.template_id and user_id
    - complaints.user_id
    - concerns.reviewed_by
    - consent_records.user_id
    - facilitator_notes.client_id and created_by
    - integration_pathway_assessments.facilitator_id and user_id
    - profiles.approved_by
    - referral_codes.created_by
    - risk_flag_notifications.recipient_id
    - risk_flags.flagged_by and user_id
    - subscriptions.user_id
    
  3. Important Notes
    - These indexes significantly improve JOIN performance
    - Essential for tables with foreign key relationships
    - No data changes, only performance improvements
*/

-- Add index for admin_notifications foreign key
CREATE INDEX IF NOT EXISTS idx_admin_notifications_user_id_fk 
ON admin_notifications(user_id);

-- Add indexes for assessment_responses foreign keys
CREATE INDEX IF NOT EXISTS idx_assessment_responses_template_id_fk 
ON assessment_responses(template_id);

CREATE INDEX IF NOT EXISTS idx_assessment_responses_user_id_fk 
ON assessment_responses(user_id);

-- Add index for complaints foreign key
CREATE INDEX IF NOT EXISTS idx_complaints_user_id_fk 
ON complaints(user_id);

-- Add index for concerns foreign key
CREATE INDEX IF NOT EXISTS idx_concerns_reviewed_by_fk 
ON concerns(reviewed_by);

-- Add index for consent_records foreign key
CREATE INDEX IF NOT EXISTS idx_consent_records_user_id_fk 
ON consent_records(user_id);

-- Add indexes for facilitator_notes foreign keys
CREATE INDEX IF NOT EXISTS idx_facilitator_notes_client_id_fk 
ON facilitator_notes(client_id);

CREATE INDEX IF NOT EXISTS idx_facilitator_notes_created_by_fk 
ON facilitator_notes(created_by);

-- Add indexes for integration_pathway_assessments foreign keys
CREATE INDEX IF NOT EXISTS idx_integration_pathway_assessments_facilitator_id_fk 
ON integration_pathway_assessments(facilitator_id);

CREATE INDEX IF NOT EXISTS idx_integration_pathway_assessments_user_id_fk 
ON integration_pathway_assessments(user_id);

-- Add index for profiles foreign key
CREATE INDEX IF NOT EXISTS idx_profiles_approved_by_fk 
ON profiles(approved_by);

-- Add index for referral_codes foreign key
CREATE INDEX IF NOT EXISTS idx_referral_codes_created_by_fk 
ON referral_codes(created_by);

-- Add index for risk_flag_notifications foreign key
CREATE INDEX IF NOT EXISTS idx_risk_flag_notifications_recipient_id_fk 
ON risk_flag_notifications(recipient_id);

-- Add indexes for risk_flags foreign keys
CREATE INDEX IF NOT EXISTS idx_risk_flags_flagged_by_fk 
ON risk_flags(flagged_by);

CREATE INDEX IF NOT EXISTS idx_risk_flags_user_id_fk 
ON risk_flags(user_id);

-- Add index for subscriptions foreign key
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id_fk 
ON subscriptions(user_id);