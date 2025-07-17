'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks, type Notebook } from '@/lib/useNotebooks';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const { notebooks, getNoteCount, getLastUpdated } = useNotebooks();
  const router = useRouter();

  const formatCreatedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getSortDate = (notebook: Notebook) => {
    const noteCount = getNoteCount(notebook);
    if (noteCount > 0) {
      // For notebooks with content, find the most recent note date
      let mostRecentDate = '';
      for (const chapter of notebook.chapters) {
        for (const note of chapter.notes) {
          if (!mostRecentDate || new Date(note.dateCreated) > new Date(mostRecentDate)) {
            mostRecentDate = note.dateCreated;
          }
        }
      }
      return mostRecentDate ? new Date(mostRecentDate) : new Date(notebook.dateStarted);
    } else {
      // For empty notebooks, use created date
      return new Date(notebook.dateStarted);
    }
  };

  // Sort notebooks by most recently updated first
  const sortedNotebooks = [...notebooks].sort((a, b) => {
    const dateA = getSortDate(a);
    const dateB = getSortDate(b);
    return dateB.getTime() - dateA.getTime(); // Newest first
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="w-8"></div>
          <h1 className="text-lg text-neutral-900">My Notebooks</h1>
          <button 
            onClick={() => router.push('/notebooks/new')}
            className="w-8 h-8 bg-neutral-900 text-white rounded-md flex items-center justify-center"
          >
            <i className="fa-solid fa-plus text-sm"></i>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        {/* Notebook List */}
        {sortedNotebooks.length > 0 ? (
          <div className="space-y-3">
            {sortedNotebooks.map((notebook) => (
              <div 
                key={notebook.id} 
                onClick={() => router.push(`/notebooks/${notebook.id}`)}
                className="bg-white border border-neutral-200 rounded-lg p-4 shadow-sm active:bg-neutral-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-neutral-600 rounded-md flex items-center justify-center">
                    <i className="fa-solid fa-book text-white text-sm"></i>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-neutral-900">{notebook.title}</h3>
                    <p className="text-sm text-neutral-500">
                      {(() => {
                        const noteCount = getNoteCount(notebook);
                        if (noteCount > 0) {
                          return `${noteCount} notes • Updated ${getLastUpdated(notebook)}`;
                        } else {
                          return `${noteCount} notes • Created ${formatCreatedDate(notebook.dateStarted)}`;
                        }
                      })()}
                    </p>
                  </div>
                  <i className="fa-solid fa-chevron-right text-neutral-400 text-sm"></i>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-solid fa-book text-neutral-400 text-xl"></i>
            </div>
            <h3 className="text-lg text-neutral-900 mb-2">No notebooks yet</h3>
            <p className="text-neutral-500 mb-6">Tap + to create your first notebook!</p>
            <button 
              onClick={() => router.push('/notebooks/new')}
              className="bg-neutral-900 text-white px-6 py-2 rounded-md"
            >
              <i className="fa-solid fa-plus mr-2"></i>
              Create Notebook
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-neutral-200 px-4 py-2 fixed bottom-0 left-0 right-0">
        <div className="flex items-center justify-around">
          <button className="flex flex-col items-center py-2 text-neutral-900">
            <i className="fa-solid fa-home text-lg mb-1"></i>
            <span className="text-xs">Dashboard</span>
          </button>
          <button 
            onClick={() => router.push('/search')}
            className="flex flex-col items-center py-2 text-neutral-400"
          >
            <i className="fa-solid fa-search text-lg mb-1"></i>
            <span className="text-xs">Search</span>
          </button>
          <button 
            onClick={() => router.push('/calendar')}
            className="flex flex-col items-center py-2 text-neutral-400"
          >
            <i className="fa-solid fa-calendar text-lg mb-1"></i>
            <span className="text-xs">Calendar</span>
          </button>
          <button 
            className="flex flex-col items-center py-2 text-neutral-400" 
            onClick={() => router.push('/ai-tools')}
          >
            <i className="fa-solid fa-robot text-lg mb-1"></i>
            <span className="text-xs">AI Tools</span>
          </button>
        </div>
      </nav>
    </div>
  );
}