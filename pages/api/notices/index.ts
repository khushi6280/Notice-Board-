import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

type NoticeInput = {
  title: string;
  body: string;
  category: 'Exam' | 'Event' | 'General';
  priority: 'Normal' | 'Urgent';
  publish_date: string;
  image?: string | null;
};

function validateNotice(data: Partial<NoticeInput>): { valid: boolean; error?: string } {
  if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
    return { valid: false, error: 'Title is required' };
  }

  if (!data.body || typeof data.body !== 'string' || data.body.trim() === '') {
    return { valid: false, error: 'Body is required' };
  }

  const validCategories = ['Exam', 'Event', 'General'];
  if (!data.category || !validCategories.includes(data.category)) {
    return { valid: false, error: 'Category must be Exam, Event, or General' };
  }

  const validPriorities = ['Normal', 'Urgent'];
  if (!data.priority || !validPriorities.includes(data.priority)) {
    return { valid: false, error: 'Priority must be Normal or Urgent' };
  }

  if (!data.publish_date) {
    return { valid: false, error: 'Publish date is required' };
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(data.publish_date)) {
    return { valid: false, error: 'Invalid date format. Use YYYY-MM-DD' };
  }

  const date = new Date(data.publish_date);
  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date' };
  }

  return { valid: true };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    // Urgent-first ordering: Urgent notices appear above all Normal notices
    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('priority', { ascending: false }) // 'Urgent' > 'Normal' alphabetically
      .order('publish_date', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data);
  }

  if (req.method === 'POST') {
    const validation = validateNotice(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { data, error } = await supabase
      .from('notices')
      .insert([req.body])
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json(data);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}
