# Notice Board

A modern, responsive notice board application built with Next.js Pages Router, featuring full CRUD operations for managing campus announcements.

## Features

- **Create Notices**: Add new notices with title, body, category, priority, and optional image
- **Read Notices**: View all notices in a responsive card layout
- **Update Notices**: Edit existing notices with pre-filled forms
- **Delete Notices**: Remove notices with confirmation dialog
- **Priority Sorting**: Urgent notices automatically appear at the top with a red badge
- **Responsive Design**: Works seamlessly on both mobile and desktop

## Tech Stack

- **Framework**: Next.js 13 with Pages Router
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS with shadcn/ui components
- **Icons**: Lucide React

## How to Run Locally

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd notice-board
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## API Routes

- `GET /api/notices` - Fetch all notices (sorted urgent-first)
- `POST /api/notices` - Create a new notice
- `GET /api/notices/[id]` - Fetch a single notice
- `PUT /api/notices/[id]` - Update a notice
- `DELETE /api/notices/[id]` - Delete a notice

All API routes include server-side validation for required fields and data types.

## One Thing I Would Improve

With more time, I would add user authentication so that only authorized users can create, edit, or delete notices. This would involve implementing Supabase Auth with row-level security policies to restrict write operations to authenticated users while keeping read access public. Additionally, I would add image upload functionality directly to Supabase Storage instead of requiring URL input, making the image feature more user-friendly.

## AI Usage

AI assistance was used to help structure the project, design the database schema, write API routes with proper validation, and implement responsive UI components. The AI helped accelerate the development process by providing boilerplate code and suggesting best practices for Next.js Pages Router structure, Supabase integration, and shadcn/ui component usage. All code was reviewed and adjusted to meet the specific requirements of the assignment.
