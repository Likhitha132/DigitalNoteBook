'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

function SummarySetupPageContent() {
  const { user, loading } = useAuth();
  const { notebooks, getNote } = useNotebooks();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // State for the form
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('');
  const [summaryType, setSummaryType] = useState<'chapter' | 'note'>('chapter');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string>('');
  const [concepts, setConcepts] = useState('');
  const [showWarning, setShowWarning] = useState(false);
  
  // Check if we're coming from a specific note (context-aware)
  const contextNoteId = searchParams.get('noteId');
  const isContextAware = !!contextNoteId;
  
  // Get the selected notebook
  const selectedNotebook = notebooks.find(nb => nb.id === selectedNotebookId);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    // If coming from a note context, auto-select the notebook and note
    if (isContextAware && contextNoteId) {
      const note = getNote(contextNoteId);
      if (note) {
        setSelectedNotebookId(note.notebookId);
        setSelectedNoteId(contextNoteId);
        setSummaryType('note'); // Default to note summary when coming from note
      }
    }
  }, [contextNoteId, isContextAware, getNote]);

  if (loading || !user) return null;

  const handleNotebookChange = (notebookId: string) => {
    setSelectedNotebookId(notebookId);
    // Reset selections when notebook changes
    setSelectedChapters([]);
    setSelectedNoteId('');
    setShowWarning(false);
  };

  const handleChapterChange = (chapterId: string) => {
    setSelectedChapters(prev => 
      prev.includes(chapterId) 
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
    setShowWarning(false);
  };

  const handleSubmit = () => {
    if (!selectedNotebookId) {
      setShowWarning(true);
      return;
    }
    
    if (summaryType === 'chapter' && selectedChapters.length === 0) {
      setShowWarning(true);
      return;
    }
    
    if (summaryType === 'note' && !selectedNoteId) {
      setShowWarning(true);
      return;
    }
    
    // Navigate to summary results page with the setup data
    const setupData = {
      notebookId: selectedNotebookId,
      summaryType,
      selectedChapters: summaryType === 'chapter' ? selectedChapters : [],
      selectedNoteId: summaryType === 'note' ? selectedNoteId : '',
      concepts: concepts.trim(),
      isContextAware
    };
    
    // Store setup data in sessionStorage for the results page
    sessionStorage.setItem('summarySetup', JSON.stringify(setupData));
    
    router.push('/ai/summary');
  };

  const handleBack = () => {
    if (isContextAware && contextNoteId) {
      router.push(`/notes/${contextNoteId}`);
    } else {
      router.push('/ai-tools');
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-neutral-200">
        <button onClick={handleBack} className="p-2 -ml-2">
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Summarizer Setup</h1>
        <div className="w-8"></div>
      </header>

      {/* Main Content */}
      <main className="p-4 space-y-6">
        
        {/* Notebook Selection - Only show if not context-aware */}
        {!isContextAware && (
          <section>
            <label htmlFor="notebook-select" className="block text-base text-neutral-900 mb-2">
              Select a notebook
            </label>
            <select
              id="notebook-select"
              value={selectedNotebookId}
              onChange={(e) => handleNotebookChange(e.target.value)}
              className="w-full p-3 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent"
            >
              <option value="">Choose a notebook...</option>
              {notebooks.map(notebook => (
                <option key={notebook.id} value={notebook.id}>
                  {notebook.title}
                </option>
              ))}
            </select>
          </section>
        )}

        {/* Show rest of form only when notebook is selected */}
        {selectedNotebookId && (
          <>
            {/* Summary Type Selection */}
            <section>
              <label htmlFor="summary-type" className="block text-base text-neutral-900 mb-2">
                What do you want to summarize?
              </label>
              <select
                id="summary-type"
                value={summaryType}
                onChange={(e) => {
                  setSummaryType(e.target.value as 'chapter' | 'note');
                  setSelectedChapters([]);
                  setSelectedNoteId('');
                  setShowWarning(false);
                }}
                className="w-full p-3 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent"
              >
                <option value="chapter">Summarize a Chapter</option>
                <option value="note">Summarize a Note</option>
              </select>
            </section>

            {/* Conditional Content Based on Summary Type */}
            {summaryType === 'chapter' ? (
              <section>
                <h2 className="text-base text-neutral-900 mb-3">Select chapters to summarize</h2>
                <div className="space-y-3">
                  {selectedNotebook?.chapters.map(chapter => (
                    <label key={chapter.id} className="flex items-center space-x-3 p-3 border border-neutral-200 rounded-lg">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-neutral-900 border-neutral-300 rounded focus:ring-2 focus:ring-neutral-500"
                        checked={selectedChapters.includes(chapter.id)}
                        onChange={() => handleChapterChange(chapter.id)}
                      />
                      <span className="text-sm text-neutral-700">{chapter.title}</span>
                    </label>
                  ))}
                  
                  {!selectedNotebook?.chapters.length && (
                    <div className="text-center py-8">
                      <i className="fa-solid fa-book text-neutral-400 text-2xl mb-2"></i>
                      <p className="text-neutral-500 text-sm">No chapters available in this notebook</p>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section>
                <h2 className="text-base text-neutral-900 mb-3">Select note to summarize</h2>
                <div className="space-y-3">
                  {selectedNotebook?.chapters.map(chapter => (
                    <div key={chapter.id} className="space-y-2">
                      <h3 className="text-sm text-neutral-600 px-2">{chapter.title}</h3>
                      {chapter.notes.map(noteOption => (
                        <label key={noteOption.id} className="flex items-center space-x-3 p-3 border border-neutral-200 rounded-lg">
                          <input 
                            type="radio" 
                            name="selectedNote"
                            className="w-4 h-4 text-neutral-900 border-neutral-300 focus:ring-2 focus:ring-neutral-500"
                            checked={selectedNoteId === noteOption.id}
                            onChange={() => {
                              setSelectedNoteId(noteOption.id);
                              setShowWarning(false);
                            }}
                          />
                          <span className="text-sm text-neutral-700">{noteOption.title}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                  
                  {!selectedNotebook?.chapters.some(chapter => chapter.notes.length > 0) && (
                    <div className="text-center py-8">
                      <i className="fa-solid fa-file-text text-neutral-400 text-2xl mb-2"></i>
                      <p className="text-neutral-500 text-sm">No notes available in this notebook</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Concepts Focus Section */}
            <section>
              <label htmlFor="concepts-input" className="block text-base text-neutral-900 mb-2">
                Concepts to focus on (optional)
              </label>
              <textarea 
                id="concepts-input" 
                placeholder="Enter key concepts, terms, or topics you want emphasized in the summary..." 
                className="w-full p-3 border border-neutral-300 rounded-lg text-sm placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent resize-none" 
                rows={4}
                value={concepts}
                onChange={(e) => setConcepts(e.target.value)}
              />
              <p className="text-xs text-neutral-500 mt-1">Example: cognitive bias, neural pathways, classical conditioning</p>
            </section>
          </>
        )}

        {/* Warning Message */}
        {showWarning && (
          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <i className="fa-solid fa-triangle-exclamation text-neutral-600 text-sm mt-0.5"></i>
              <p className="text-sm text-neutral-700">
                {!selectedNotebookId
                  ? 'Please select a notebook to continue.'
                  : summaryType === 'chapter' 
                    ? 'Please select at least one chapter to continue.' 
                    : 'Please select a note to continue.'
                }
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action Button - Only show when notebook is selected */}
      {selectedNotebookId && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-neutral-200">
          <div className="max-w-sm mx-auto">
            <button 
              onClick={handleSubmit}
              disabled={
                !selectedNotebookId ||
                (summaryType === 'chapter' ? selectedChapters.length === 0 : !selectedNoteId)
              }
              className={`w-full py-3 px-4 rounded-lg text-sm transition-colors ${
                (!selectedNotebookId || (summaryType === 'chapter' ? selectedChapters.length === 0 : !selectedNoteId))
                  ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800'
              }`}
            >
              <i className="fa-solid fa-file-lines mr-2"></i>
              {summaryType === 'chapter' ? 'Summarize Selected Chapters' : 'Summarize Selected Note'}
            </button>
          </div>
        </div>
      )}

      {/* Bottom Spacing */}
      <div className="h-20"></div>
    </div>
  );
}

export default function SummarySetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-600 mx-auto mb-2"></div>
          <p className="text-neutral-600 text-sm">Loading...</p>
        </div>
      </div>
    }>
      <SummarySetupPageContent />
    </Suspense>
  );
}