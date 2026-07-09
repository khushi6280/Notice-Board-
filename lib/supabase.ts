import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Notice = {
  id: string;
  title: string;
  body: string;
  category: 'Exam' | 'Event' | 'General';
  priority: 'Normal' | 'Urgent';
  publish_date: string;
  image: string | null;
  created_at: string;
  updated_at: string;
};

export type NoticeInput = Omit<Notice, 'id' | 'created_at' | 'updated_at'>;
