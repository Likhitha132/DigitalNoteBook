'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

function FlashcardsSetupContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notebooks } = useNotebooks();

  // State for form data
  const [selectedNotebook, setSelectedNotebook] = useState<string>('');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [flashcardCount, setFlashcardCount] = useState<number>(20);
  const [showMode, setShowMode] = useState<'word' | 'definition'>('word');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Context detection
  const contextId = searchParams.get('contextId');
  const noteId = searchParams.get('noteId');
  const isContextAware = !!(contextId || noteId);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Auto-select notebook when coming from a note context
  useEffect(() => {
    if (isContextAware && notebooks.length > 0) {
      if (noteId) {
        // Find the notebook that contains this note
        for (const notebook of notebooks) {
          for (const chapter of notebook.chapters) {
            if (chapter.notes.some(note => note.id === noteId)) {
              setSelectedNotebook(notebook.id);
              return;
            }
          }
        }
      } else if (contextId) {
        // Direct notebook context
        const notebook = notebooks.find(n => n.id === contextId);
        if (notebook) {
          setSelectedNotebook(notebook.id);
        }
      }
    }
  }, [isContextAware, noteId, contextId, notebooks]);

  if (loading || !user) return null;

  const currentNotebook = notebooks.find(n => n.id === selectedNotebook);
  const availableChapters = currentNotebook?.chapters || [];

  const handleChapterToggle = (chapterId: string) => {
    setSelectedChapters(prev => 
      prev.includes(chapterId) 
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
    setErrorMessage(''); // Clear error when user makes selection
  };

  const handleStartFlashcards = () => {
    if (!selectedNotebook) {
      setErrorMessage('Please select a notebook first.');
      return;
    }
    
    if (selectedChapters.length === 0) {
      setErrorMessage('Please select at least one chapter.');
      return;
    }

    if (flashcardCount < 1) {
      setErrorMessage('Please enter a valid number of flashcards.');
      return;
    }

    // Navigate to flashcards page with selected parameters
    const params = new URLSearchParams({
      notebookId: selectedNotebook,
      chapters: selectedChapters.join(','),
      count: flashcardCount.toString(),
      mode: showMode
    });
    
    router.push(`/ai/flashcards?${params.toString()}`);
  };

  const handleBack = () => {
    if (isContextAware && contextId) {
      router.push(`/notebooks/${contextId}`);
    } else if (isContextAware && noteId) {
      router.push(`/notes/${noteId}`);
    } else {
      router.push('/ai-tools');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button className="p-2 -ml-2" onClick={handleBack}>
            <i className="fa-solid fa-arrow-left text-neutral-700 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Flashcards Setup</h1>
          <button className="p-2 -mr-2" onClick={() => router.push('/dashboard')}>
            <i className="fa-solid fa-xmark text-neutral-700 text-lg"></i>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        
        {/* Notebook Selection - Only show if not coming from context */}
        {!isContextAware && (
          <section className="mb-8">
            <label className="block text-base text-neutral-900 mb-3">Select notebook:</label>
            <div className="relative">
              <select 
                value={selectedNotebook}
                onChange={(e) => setSelectedNotebook(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-base focus:ring-2 focus:ring-neutral-500 focus:border-neutral-500 appearance-none bg-white"
              >
                <option value="">Choose a notebook...</option>
                {notebooks.map(notebook => (
                  <option key={notebook.id} value={notebook.id}>
                    {notebook.title}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <i className="fa-solid fa-chevron-down text-neutral-400"></i>
              </div>
            </div>
          </section>
        )}

        {/* Chapters/Concepts Checklist */}
        {selectedNotebook && (
          <section className="mb-8">
            <h2 className="text-base text-neutral-900 mb-4">Select chapters to review:</h2>
            <div className="space-y-3">
              {availableChapters.length > 0 ? (
                availableChapters.map(chapter => (
                  <label 
                    key={chapter.id} 
                    className="flex items-center p-3 bg-neutral-50 rounded-lg border border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors"
                  >
                    <input 
                      type="checkbox" 
                      checked={selectedChapters.includes(chapter.id)}
                      onChange={() => handleChapterToggle(chapter.id)}
                      className="w-5 h-5 text-neutral-900 border-neutral-300 rounded focus:ring-2 focus:ring-neutral-500"
                    />
                    <span className="ml-3 text-sm text-neutral-900">{chapter.title}</span>
                  </label>
                ))
              ) : (
                <div className="text-center py-8 text-neutral-500">
                  <i className="fa-solid fa-folder-open text-2xl mb-2"></i>
                  <p className="text-sm">No chapters available in this notebook yet.</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Number of Flashcards */}
        {selectedNotebook && (
          <section className="mb-8">
            <label className="block text-base text-neutral-900 mb-3">How many flashcards?</label>
            <div className="relative">
              <input 
                type="number" 
                value={flashcardCount}
                onChange={(e) => setFlashcardCount(parseInt(e.target.value) || 0)}
                min="1"
                max="100"
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-base focus:ring-2 focus:ring-neutral-500 focus:border-neutral-500" 
                placeholder="Enter number"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <i className="fa-solid fa-hashtag text-neutral-400"></i>
              </div>
            </div>
          </section>
        )}

        {/* Show Me Dropdown */}
        {selectedNotebook && (
          <section className="mb-8">
            <label className="block text-base text-neutral-900 mb-3">Show me...</label>
            <div className="relative">
              <select 
                value={showMode}
                onChange={(e) => setShowMode(e.target.value as 'word' | 'definition')}
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-base focus:ring-2 focus:ring-neutral-500 focus:border-neutral-500 appearance-none bg-white"
              >
                <option value="word">Word first</option>
                <option value="definition">Definition first</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <i className="fa-solid fa-chevron-down text-neutral-400"></i>
              </div>
            </div>
          </section>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center">
              <i className="fa-solid fa-exclamation-triangle text-neutral-500 mr-2"></i>
              <span className="text-sm text-neutral-700">{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Start Button */}
        {selectedNotebook && (
          <section>
            <button 
              onClick={handleStartFlashcards}
              disabled={selectedChapters.length === 0}
              className={`w-full py-4 px-6 rounded-lg text-base transition-colors ${
                selectedChapters.length > 0
                  ? 'bg-neutral-900 text-white hover:bg-neutral-800'
                  : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
              }`}
            >
              <i className="fa-solid fa-play mr-2"></i>
              Start Flashcards
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default function FlashcardsSetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    }>
      <FlashcardsSetupContent />
    </Suspense>
  );
}