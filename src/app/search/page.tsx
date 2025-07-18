'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

export default function SearchPage() {
  const { user, loading } = useAuth();
  const { notebooks } = useNotebooks();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNotes, setFilteredNotes] = useState<Array<{ id: string; title: string; preview: string; dateCreated: string; chapterId: string; notebookTitle: string; chapterTitle: string }>>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredNotes([]);
      return;
    }

    const allNotes = [];
    for (const notebook of notebooks) {
      for (const chapter of notebook.chapters) {
        for (const note of chapter.notes) {
          allNotes.push({
            ...note,
            notebookTitle: notebook.title,
            chapterTitle: chapter.title,
          });
        }
      }
    }

    const filtered = allNotes.filter(note =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    setFilteredNotes(filtered);
  }, [searchQuery, notebooks]);

  const handleNoteClick = (noteId: string) => {
    router.push(`/notes/${noteId}`);
  };

  const handleBackClick = () => {
    router.push('/dashboard');
  };

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-neutral-100">
        <button onClick={handleBackClick} className="p-2 -ml-2">
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Search Notes</h1>
        <div className="w-8"></div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-3 border-b border-neutral-100">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
          <input
            type="text"
            placeholder="Search your notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent"
            autoFocus
          />
        </div>
      </div>

      {/* Search Results */}
      {searchQuery.trim() && (
        <div className="px-4 py-2">
          {filteredNotes.length > 0 ? (
            filteredNotes.map(note => (
              <div
                key={note.id}
                onClick={() => handleNoteClick(note.id)}
                className="py-3 border-b border-neutral-100 last:border-b-0 cursor-pointer hover:bg-neutral-50"
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-neutral-900 text-base">{note.title}</h3>
                  <span className="text-xs text-neutral-500 ml-2">{note.dateCreated}</span>
                </div>
                <p className="text-sm text-neutral-600 mb-2">{note.notebookTitle} • {note.chapterTitle}</p>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {note.preview}
                </p>
              </div>
            ))
          ) : (
            <div className="px-4 py-12 text-center">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fa-solid fa-magnifying-glass text-neutral-400 text-xl"></i>
              </div>
              <h3 className="text-lg text-neutral-900 mb-2">No notes found</h3>
              <p className="text-neutral-600 text-sm">No notes matched your search—try different keywords!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}