import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'clinic' | 'facilitator' | 'client';
  clinic_id: string | null;
  has_premium_access: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  page_type: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  product_type: string;
  stripe_price_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  session_type: string;
  scheduled_at: string;
  duration_minutes: number;
  zoom_link: string | null;
  meeting_id: string | null;
  meeting_password: string | null;
  status: string;
  notes: string;
  created_at: string;
}

export interface PeerCircle {
  id: string;
  title: string;
  description: string;
  scheduled_at: string;
  max_participants: number;
  zoom_link: string | null;
  status: string;
  created_at: string;
}

export interface Download {
  id: string;
  title: string;
  description: string;
  file_url: string;
  requires_premium: boolean;
  download_count: number;
  created_at: string;
}

export interface IntegrationJournalEntry {
  id: string;
  user_id: string;
  framework: 'ACE' | 'ACT' | 'IFS' | 'Somatic' | 'Multi-Framework';
  prompt_text: string;
  response: string;
  prompt_number: number | null;
  created_at: string;
  updated_at: string;
}

export interface PeerGroup {
  id: string;
  name: string;
  description: string | null;
  day_of_week: string;
  time: string;
  max_capacity: number;
  current_enrollment: number;
  status: 'active' | 'full' | 'paused' | 'cancelled';
  zoom_link: string | null;
  meeting_id: string | null;
  meeting_password: string | null;
  created_at: string;
  updated_at: string;
}

export interface OneOnOneSession {
  id: string;
  user_id: string;
  session_date: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  payment_id: string | null;
  access_type: 'single_purchase' | 'program_included' | 'membership_discount' | 'admin_granted' | null;
  zoom_link: string | null;
  meeting_id: string | null;
  meeting_password: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}
