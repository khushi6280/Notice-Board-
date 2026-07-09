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
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Notice ID is required' });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Notice not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data);
  }

  if (req.method === 'PUT' || req.method === 'PATCH') {
    const validation = validateNotice(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { data, error } = await supabase
      .from('notices')
      .update({
        ...req.body,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Notice not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data);
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('notices').delete().eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(204).end();
  }

  res.setHeader('Allow', ['GET', 'PUT', 'PATCH', 'DELETE']);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}
