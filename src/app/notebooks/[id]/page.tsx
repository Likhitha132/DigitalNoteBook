'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface NotebookDetailProps {
  params: Promise<{
    id: string;
  }>;
}

export default function NotebookDetailPage({ params }: NotebookDetailProps) {
  const { user, loading } = useAuth();
  const { getNotebook } = useNotebooks();
  const router = useRouter();
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [notebookId, setNotebookId] = useState<string>('');
  
  const notebook = getNotebook(notebookId);
  
  useEffect(() => {
    params.then(resolvedParams => {
      setNotebookId(resolvedParams.id);
    });
  }, [params]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  if (!notebook) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg text-neutral-900 mb-2">Notebook not found</h2>
          <button 
            onClick={() => router.push('/dashboard')}
            className="text-neutral-600 underline"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const hasContent = notebook.chapters.length > 0;

  const toggleChapter = (chapterId: string) => {
    setExpandedChapter(expandedChapter === chapterId ? null : chapterId);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
        <button 
          onClick={() => router.push('/dashboard')}
          className="p-2"
        >
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <div className="text-center">
          <h1 className="text-lg text-neutral-900">{notebook.title}</h1>
          <p className="text-sm text-neutral-500">Chapters</p>
        </div>
        <div className="w-10"></div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4">
        {hasContent ? (
          /* Chapters List */
          <div className="space-y-3">
            {notebook.chapters.map((chapter) => (
              <div key={chapter.id} className="border border-neutral-200 rounded-lg bg-white">
                <button 
                  onClick={() => toggleChapter(chapter.id)}
                  className="flex items-center justify-between w-full p-4"
                >
                  <div className="flex items-center">
                    <span className="text-neutral-900">{chapter.title}</span>
                    <span className="ml-2 bg-neutral-100 text-neutral-600 text-xs px-2 py-1 rounded-full">
                      {chapter.notes.length} {chapter.notes.length === 1 ? 'note' : 'notes'}
                    </span>
                  </div>
                  <i className={`fa-solid ${
                    expandedChapter === chapter.id ? 'fa-chevron-down' : 'fa-chevron-right'
                  } text-neutral-400`}></i>
                </button>
                
                {/* Expanded Notes List */}
                {expandedChapter === chapter.id && chapter.notes.length > 0 && (
                  <div className="border-t border-neutral-100">
                    {chapter.notes.map((note, index) => (
                      <button
                        key={note.id}
                        onClick={() => router.push(`/notes/${note.id}`)}
                        className={`w-full p-3 text-left hover:bg-neutral-50 transition-colors ${index < chapter.notes.length - 1 ? 'border-b border-neutral-100' : ''}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-sm text-neutral-900">{note.title}</h4>
                            <p className="text-xs text-neutral-500 mt-1">{note.preview}</p>
                            <p className="text-xs text-neutral-400 mt-1">{note.dateCreated}</p>
                          </div>
                          <i className="fa-solid fa-chevron-right text-neutral-400 text-sm ml-2"></i>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-solid fa-book-open text-neutral-400 text-xl"></i>
            </div>
            <h3 className="text-lg text-neutral-900 mb-2">No chapters yet</h3>
            <p className="text-neutral-500 mb-6">Start organizing your notes by adding your first chapter!</p>
          </div>
        )}
      </main>

      {/* Bottom Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-4 py-4">
        <div className="flex space-x-3">
          <button 
            onClick={() => router.push(`/notebooks/${notebookId}/chapters/new`)}
            className="flex-1 bg-neutral-900 text-white py-3 rounded-lg text-sm"
          >
            <i className="fa-solid fa-plus mr-2"></i>
            Add Chapter
          </button>
          <button 
            onClick={() => router.push(`/notebooks/${notebookId}/notes/new`)}
            className="flex-1 border border-neutral-300 text-neutral-700 py-3 rounded-lg text-sm"
          >
            <i className="fa-solid fa-note-sticky mr-2"></i>
            Add Note
          </button>
        </div>
      </div>

      {/* Bottom Padding for Fixed Buttons */}
      <div className="h-20"></div>
    </div>
  );
}