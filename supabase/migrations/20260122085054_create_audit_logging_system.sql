/*
  # Create Audit Logging System

  1. New Tables
    - `audit_logs`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users, nullable for system events)
      - `user_email` (text, denormalized for record keeping)
      - `user_role` (text, denormalized for context)
      - `event_type` (text, not null) - category of event
      - `event_action` (text, not null) - specific action taken
      - `resource_type` (text) - type of resource affected (user, assessment, note, etc)
      - `resource_id` (uuid) - ID of affected resource
      - `target_user_id` (uuid) - for actions affecting another user
      - `target_user_email` (text) - denormalized for record keeping
      - `details` (jsonb) - additional contextual information
      - `ip_address` (text) - for security tracking
      - `user_agent` (text) - browser/client information
      - `severity` (text) - info, warning, critical
      - `is_sensitive` (boolean) - marks clinical/sensitive data access
      - `retention_category` (text) - determines retention period
      - `created_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `audit_logs` table
    - Only admins can view audit logs
    - NO ONE can update or delete audit logs (immutable)
    - Insert policies for authenticated users (automated logging)

  3. Event Types
    - authentication (login, logout, failed_login, password_reset)
    - data_access (view_profile, view_assessment, view_notes, download_data)
    - data_modification (update_profile, update_assessment, create_note, delete_note)
    - administrative (role_change, permission_grant, account_disable, account_enable)
    - clinical (risk_flag_created, risk_escalation, facilitator_note_created, concern_reviewed)
    - consent (consent_given, consent_revoked, consent_updated)
    - system (data_export, bulk_operation, integration_sync)

  4. Retention Categories
    - clinical (7 years - clinical governance requirement)
    - administrative (7 years - governance and compliance)
    - authentication (1 year - security monitoring)
    - access (90 days - operational monitoring)

  5. Purpose
    - Clinical governance and accountability
    - Data safety and security monitoring
    - Transparency and auditability
    - Compliance with healthcare regulations
    - Incident investigation and forensics
*/

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text,
  user_role text,
  event_type text NOT NULL CHECK (
    event_type IN (
      'authentication', 
      'data_access', 
      'data_modification', 
      'administrative', 
      'clinical', 
      'consent', 
      'system'
    )
  ),
  event_action text NOT NULL,
  resource_type text,
  resource_id uuid,
  target_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  target_user_email text,
  details jsonb DEFAULT '{}'::jsonb,
  ip_address text,
  user_agent text,
  severity text DEFAULT 'info' NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  is_sensitive boolean DEFAULT false NOT NULL,
  retention_category text DEFAULT 'access' NOT NULL CHECK (
    retention_category IN ('clinical', 'administrative', 'authentication', 'access')
  ),
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Admins can view all audit logs
CREATE POLICY "Admins can view all audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Authenticated users can insert audit logs (for automated logging)
CREATE POLICY "Authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- System can insert audit logs (for system events)
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  TO service_role
  WITH CHECK (true);

-- NO UPDATE OR DELETE POLICIES - audit logs are immutable

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_action ON audit_logs(event_action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_id ON audit_logs(resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target_user_id ON audit_logs(target_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_severity ON audit_logs(severity);
CREATE INDEX IF NOT EXISTS idx_audit_logs_is_sensitive ON audit_logs(is_sensitive);
CREATE INDEX IF NOT EXISTS idx_audit_logs_retention_category ON audit_logs(retention_category);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created ON audit_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_type_created ON audit_logs(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target_created ON audit_logs(target_user_id, created_at DESC);

COMMENT ON TABLE audit_logs IS 'Immutable audit trail for clinical governance, security, and compliance';
COMMENT ON COLUMN audit_logs.is_sensitive IS 'Marks access to clinical or sensitive personal data';
COMMENT ON COLUMN audit_logs.retention_category IS 'Determines retention period: clinical/administrative (7yr), authentication (1yr), access (90d)';
COMMENT ON COLUMN audit_logs.severity IS 'Event severity: info (routine), warning (unusual), critical (security/safety concern)';
COMMENT ON COLUMN audit_logs.details IS 'Additional context about the event (never store sensitive data directly)';
