/*
  # Wellbeing Assessments System

  1. New Tables
    - `assessment_templates`
      - `id` (uuid, primary key)
      - `title` (text, assessment name)
      - `description` (text, assessment description)
      - `questions` (jsonb, array of question objects)
      - `category` (text, type of assessment)
      - `is_active` (boolean, whether available to users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `assessment_responses`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `template_id` (uuid, references assessment_templates)
      - `responses` (jsonb, user's answers)
      - `completed_at` (timestamptz)
      - `shared_with_facilitator` (boolean, default false)
      - `facilitator_notes` (text, optional notes from facilitator)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can view and create their own assessment responses
    - Users can update sharing preferences
    - Facilitators can view responses where shared_with_facilitator = true
    - Admins can manage assessment templates
    - Admins can view all responses

  3. Indexes
    - Fast lookups by user_id
    - Fast lookups by template_id
    - Filter by shared_with_facilitator for facilitator views
*/

CREATE TABLE IF NOT EXISTS assessment_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  category text NOT NULL DEFAULT 'general',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessment_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  template_id uuid NOT NULL REFERENCES assessment_templates(id) ON DELETE CASCADE,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz DEFAULT now(),
  shared_with_facilitator boolean DEFAULT false,
  facilitator_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE assessment_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active assessment templates"
  ON assessment_templates
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage assessment templates"
  ON assessment_templates
  FOR ALL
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

CREATE POLICY "Users can view own assessment responses"
  ON assessment_responses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessment responses"
  ON assessment_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assessment responses"
  ON assessment_responses
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Facilitators can view shared assessment responses"
  ON assessment_responses
  FOR SELECT
  TO authenticated
  USING (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
    )
  );

CREATE POLICY "Facilitators can add notes to shared responses"
  ON assessment_responses
  FOR UPDATE
  TO authenticated
  USING (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
    )
  )
  WITH CHECK (
    shared_with_facilitator = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'facilitator'
    )
  );

CREATE POLICY "Admins can view all assessment responses"
  ON assessment_responses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_assessment_responses_user_id ON assessment_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_responses_template_id ON assessment_responses(template_id);
CREATE INDEX IF NOT EXISTS idx_assessment_responses_shared ON assessment_responses(shared_with_facilitator) WHERE shared_with_facilitator = true;
CREATE INDEX IF NOT EXISTS idx_assessment_templates_active ON assessment_templates(is_active) WHERE is_active = true;

INSERT INTO assessment_templates (title, description, category, questions) VALUES
(
  'Wellbeing Check-In',
  'A gentle exploration of how you''re doing across different areas of your life. Take your time and answer honestly—there are no right or wrong responses.',
  'wellbeing',
  '[
    {
      "id": "1",
      "question": "How have you been feeling emotionally over the past week?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Very difficult", "maxLabel": "Mostly stable" }
    },
    {
      "id": "2",
      "question": "How would you describe your energy levels lately?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Very low", "maxLabel": "Energized" }
    },
    {
      "id": "3",
      "question": "How connected do you feel to the people in your life?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Very isolated", "maxLabel": "Well connected" }
    },
    {
      "id": "4",
      "question": "How satisfied are you with your sleep quality?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Very poor", "maxLabel": "Rested" }
    },
    {
      "id": "5",
      "question": "What has been bringing you comfort or joy recently?",
      "type": "text",
      "placeholder": "Share whatever comes to mind..."
    },
    {
      "id": "6",
      "question": "What challenges have you been navigating?",
      "type": "text",
      "placeholder": "You can share as much or as little as feels comfortable..."
    },
    {
      "id": "7",
      "question": "Is there anything you would like support with?",
      "type": "text",
      "placeholder": "Optional..."
    }
  ]'::jsonb
);

INSERT INTO assessment_templates (title, description, category, questions) VALUES
(
  'Self-Compassion Reflection',
  'An invitation to explore how you relate to yourself during difficult times. Answer with kindness toward yourself.',
  'self-compassion',
  '[
    {
      "id": "1",
      "question": "When I make a mistake or feel inadequate, I usually...",
      "type": "multiple-choice",
      "options": [
        "Am very critical of myself",
        "Notice but try not to judge",
        "Speak to myself with some kindness",
        "Treat myself with understanding",
        "It varies"
      ]
    },
    {
      "id": "2",
      "question": "How often do you give yourself permission to rest when needed?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Rarely", "maxLabel": "Often" }
    },
    {
      "id": "3",
      "question": "When you''re going through a hard time, how do you typically respond to yourself?",
      "type": "text",
      "placeholder": "Reflect on your inner dialogue..."
    },
    {
      "id": "4",
      "question": "What gets in the way of being kind to yourself?",
      "type": "text",
      "placeholder": "This could be beliefs, fears, past experiences..."
    },
    {
      "id": "5",
      "question": "What does self-compassion mean to you?",
      "type": "text",
      "placeholder": "There''s no right answer..."
    }
  ]'::jsonb
);

INSERT INTO assessment_templates (title, description, category, questions) VALUES
(
  'Coping & Resilience Inventory',
  'Understanding the strategies and strengths you already have. This isn''t about fixing anything—it''s about recognizing what''s already working.',
  'coping',
  '[
    {
      "id": "1",
      "question": "When you''re feeling overwhelmed, what helps you feel more grounded?",
      "type": "text",
      "placeholder": "Activities, people, places, practices..."
    },
    {
      "id": "2",
      "question": "Who can you turn to when you need support?",
      "type": "text",
      "placeholder": "Friends, family, community members, professionals..."
    },
    {
      "id": "3",
      "question": "How comfortable do you feel reaching out for help when you need it?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Very difficult", "maxLabel": "Comfortable" }
    },
    {
      "id": "4",
      "question": "What strengths have helped you navigate difficult times in the past?",
      "type": "text",
      "placeholder": "Think about qualities, skills, or resources..."
    },
    {
      "id": "5",
      "question": "What practices or routines support your wellbeing?",
      "type": "text",
      "placeholder": "Daily habits, rituals, activities..."
    },
    {
      "id": "6",
      "question": "How would you rate your overall sense of hope for the future?",
      "type": "scale",
      "scale": { "min": 1, "max": 5, "minLabel": "Very low", "maxLabel": "Hopeful" }
    }
  ]'::jsonb
);
