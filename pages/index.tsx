import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { Notice } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Calendar, Tag, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface HomeProps {
  initialNotices: Notice[];
}

export default function Home({ initialNotices }: HomeProps) {
  const router = useRouter();
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteId) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/notices/${deleteId}`, {
        method: 'DELETE',
      });

      if (!res.ok && res.status !== 204) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete notice');
      }

      setNotices((prev) => prev.filter((n) => n.id !== deleteId));
      toast.success('Notice deleted successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete notice');
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Exam':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Event':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <>
      <Head>
        <title>Notice Board</title>
        <meta name="description" content="Campus notice board for announcements" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Notice Board</h1>
                <p className="text-slate-600 mt-1">Campus announcements and updates</p>
              </div>
              <Link href="/edit">
                <Button className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg hover:shadow-xl transition-all">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Notice
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {notices.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white rounded-2xl shadow-sm border p-12 max-w-md mx-auto">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Tag className="w-8 h-8 text-slate-400" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">No notices yet</h2>
                <p className="text-slate-600 mb-6">
                  Be the first to add a notice to the board.
                </p>
                <Link href="/edit">
                  <Button className="bg-slate-900 hover:bg-slate-800">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Notice
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {notices.map((notice) => (
                <Card
                  key={notice.id}
                  className={`group hover:shadow-lg transition-all duration-200 ${
                    notice.priority === 'Urgent'
                      ? 'border-red-200 bg-red-50/30'
                      : 'bg-white'
                  }`}
                >
                  <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                    {notice.image ? (
                      <img
                        src={notice.image}
                        alt={notice.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <Tag className="w-12 h-12 text-slate-400 mx-auto" />
                        <p className="text-slate-500 text-sm mt-2">No image</p>
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          {notice.priority === 'Urgent' && (
                            <Badge className="bg-red-500 text-white hover:bg-red-600 border-red-500">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Urgent
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={getCategoryColor(notice.category)}
                          >
                            {notice.category}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl line-clamp-2 text-slate-900">
                          {notice.title}
                        </CardTitle>
                      </div>
                    </div>
                    <CardDescription className="flex items-center gap-2 text-slate-600">
                      <Calendar className="w-4 h-4" />
                      {formatDate(notice.publish_date)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 line-clamp-3">{notice.body}</p>
                  </CardContent>
                  <CardFooter className="gap-2 pt-4 border-t">
                    <Link href={`/edit/${notice.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full border-slate-200 hover:bg-slate-100"
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setDeleteId(notice.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Notice</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this notice? This action cannot be undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/notices?select=*&order=priority.desc,publish_date.desc`, {
    headers: {
      'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
    },
  });

  if (!res.ok) {
    return {
      props: {
        initialNotices: [],
      },
    };
  }

  const notices = await res.json();

  return {
    props: {
      initialNotices: notices,
    },
  };
};
