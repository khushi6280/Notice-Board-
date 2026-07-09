/*
# Create notices table (single-tenant, no auth)

1. New Tables
- `notices`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) - Short text for the notice title
  - `body` (text, not null) - Longer text for the notice content
  - `category` (text, not null) - One of 'Exam', 'Event', or 'General'
  - `priority` (text, not null, default 'Normal') - Either 'Normal' or 'Urgent'
  - `publish_date` (date, not null) - The publication date for the notice
  - `image` (text, nullable) - Optional image URL for the notice
  - `created_at` (timestamptz, default now()) - Timestamp when the notice was created
  - `updated_at` (timestamptz, default now()) - Timestamp when the notice was last updated

2. Security
- Enable RLS on `notices`.
- Allow anon + authenticated CRUD because this is a single-tenant public notice board.

3. Notes
- Urgent notices should appear first regardless of date (ordering handled in queries).
- Categories are restricted to 'Exam', 'Event', 'General' via CHECK constraint.
- Priority is restricted to 'Normal', 'Urgent' via CHECK constraint.
2. Security
- Enable RLS on `notices`.
- Allow anon + authenticated CRUD because this is a single-tenant public notice board.
*/

CREATE TABLE IF NOT EXISTS notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  category text NOT NULL CHECK (category IN ('Exam', 'Event', 'General')),
  priority text NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Normal', 'Urgent')),
  publish_date date NOT NULL,
  image text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for efficient ordering by priority and date
CREATE INDEX IF NOT EXISTS notices_priority_date_idx ON notices (priority, publish_date DESC);

ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "anon_select_notices" ON notices;
DROP POLICY IF EXISTS "anon_insert_notices" ON notices;
DROP POLICY IF EXISTS "anon_update_notices" ON notices;
DROP POLICY IF EXISTS "anon_delete_notices" ON notices;

-- Create policies for full CRUD access (single-tenant, no auth required)
CREATE POLICY "anon_select_notices" ON notices FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "anon_insert_notices" ON notices FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "anon_update_notices" ON notices FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "anon_delete_notices" ON notices FOR DELETE
  TO anon, authenticated USING (true);