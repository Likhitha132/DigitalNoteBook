'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface NoteDetailProps {
  params: Promise<{
    noteId: string;
  }>;
}

export default function NoteDetailPage({ params }: NoteDetailProps) {
  const { user, loading } = useAuth();
  const { getNote, notebooks, updateNoteAnnotations } = useNotebooks();
  const router = useRouter();
  
  // Annotation tool states
  const [isHighlighterActive, setIsHighlighterActive] = useState(false);
  const [isEraserActive, setIsEraserActive] = useState(false);
  
  // Action history for undo functionality - now stored per note
  const [actionHistory, setActionHistory] = useState<Array<{
    type: 'highlight' | 'erase';
    elementId: string;
    originalHTML: string;
    timestamp: number;
  }>>([]);
  
  // Current content with annotations
  const [currentContent, setCurrentContent] = useState<string>('');
  
  // Refs to track current values for cleanup
  const currentContentRef = useRef<string>('');
  const actionHistoryRef = useRef<typeof actionHistory>([]);
  
  const [noteId, setNoteId] = useState<string>('');
  const note = getNote(noteId);
  
  useEffect(() => {
    params.then(resolvedParams => {
      setNoteId(resolvedParams.noteId);
    });
  }, [params]);

  // Update refs when state changes
  useEffect(() => {
    currentContentRef.current = currentContent;
  }, [currentContent]);

  useEffect(() => {
    actionHistoryRef.current = actionHistory;
  }, [actionHistory]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Load saved annotations when component mounts or noteId changes
  useEffect(() => {
    if (!noteId) return; // Early return if noteId not set yet
    
    const currentNote = getNote(noteId);
    if (currentNote) {
      if (currentNote.annotations) {
        setCurrentContent(currentNote.annotations);
      } else {
        // Generate initial content if no annotations exist
        const noteContent = generateSampleContent(currentNote.title);
        setCurrentContent(noteContent.content);
      }
      
      if (currentNote.actionHistory) {
        setActionHistory(currentNote.actionHistory);
      } else {
        setActionHistory([]);
      }
    } else {
      // Reset state if note not found
      setCurrentContent('');
      setActionHistory([]);
    }
  }, [noteId]); // Only depend on noteId, not the getNote function

  // Save annotations when they change
  const saveAnnotations = useCallback((newContent: string, newActionHistory: typeof actionHistory) => {
    if (noteId) {
      const currentNote = getNote(noteId);
      if (currentNote) {
        updateNoteAnnotations(currentNote.id, newContent, newActionHistory);
      }
    }
  }, [noteId]); // Only depend on noteId to prevent callback recreation loops

  // Save current annotations function
  const saveCurrentAnnotations = () => {
    const contentElement = document.querySelector('.note-content');
    if (contentElement && note) {
      const content = contentElement.innerHTML;
      if (content !== currentContent || actionHistory.length > 0) {
        saveAnnotations(content, actionHistory);
      }
    }
  };

  // Cleanup effect to save annotations when component unmounts or noteId changes
  useEffect(() => {
    return () => {
      // Save on cleanup/unmount using refs to avoid stale closures
      const contentElement = document.querySelector('.note-content');
      if (contentElement && noteId) {
        const currentNote = getNote(noteId);
        if (currentNote) {
          const content = contentElement.innerHTML;
          // Use ref values to get current state without dependencies
          updateNoteAnnotations(currentNote.id, content, actionHistoryRef.current);
        }
      }
    };
  }, [noteId]); // Only depend on noteId to prevent cleanup loops

  if (loading || !user) return null;

  if (!note) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg text-neutral-900 mb-2">Note not found</h2>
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


  // Generate realistic content based on note title
  const generateSampleContent = (noteTitle: string) => {
    const title = noteTitle.toLowerCase();
    
    if (title.includes('cell') || title.includes('membrane')) {
      return {
        title: noteTitle,
        content: `Cell Structure and Function

The cell membrane is a selectively permeable barrier that controls what enters and exits the cell. It consists of a phospholipid bilayer with embedded proteins.

Key Components:
• Phospholipids - form the basic structure
• Cholesterol - maintains membrane fluidity
• Membrane proteins - facilitate transport
• Carbohydrates - cell recognition

The fluid mosaic model describes how these components work together to create a dynamic, flexible boundary that maintains cellular homeostasis.

Transport mechanisms include:
1. Passive transport (diffusion, osmosis)
2. Active transport (requires energy)
3. Endocytosis and exocytosis`
      };
    } else if (title.includes('organelle')) {
      return {
        title: noteTitle,
        content: `Cellular Organelles

Each organelle has a specific function that contributes to overall cell health and survival.

Nucleus:
- Controls cell activities
- Contains DNA and genetic material
- Surrounded by nuclear membrane

Mitochondria:
- "Powerhouse of the cell"
- Produces ATP through cellular respiration
- Has double membrane structure

Endoplasmic Reticulum (ER):
- Rough ER: protein synthesis
- Smooth ER: lipid synthesis
- Network of membranes throughout cell

Golgi Apparatus:
- Processes and packages proteins
- Modifies proteins from rough ER
- Ships materials to destinations`
      };
    } else if (title.includes('velocity') || title.includes('motion')) {
      return {
        title: noteTitle,
        content: `Velocity and Motion Analysis

Velocity is a vector quantity that describes both speed and direction of motion.

Key Concepts:
• Displacement vs. Distance
• Average velocity = Δx/Δt
• Instantaneous velocity
• Acceleration = Δv/Δt

Motion Graphs:
- Position vs. time graphs
- Velocity vs. time graphs
- Acceleration vs. time graphs

Important Equations:
v = v₀ + at
x = x₀ + v₀t + ½at²
v² = v₀² + 2a(x - x₀)

Understanding these relationships helps analyze motion in one dimension and solve kinematics problems.`
      };
    } else if (title.includes('acceleration')) {
      return {
        title: noteTitle,
        content: `Acceleration and Motion Graphs

Acceleration represents the rate of change of velocity over time.

Types of Acceleration:
• Constant acceleration
• Variable acceleration
• Centripetal acceleration (circular motion)

Motion Graph Analysis:
- Slope of position-time = velocity
- Slope of velocity-time = acceleration
- Area under velocity-time = displacement

Free Fall Motion:
- Acceleration due to gravity: g = 9.8 m/s²
- Independent of mass
- Air resistance affects real motion

Problem-solving strategy:
1. Identify known variables
2. Choose appropriate equation
3. Solve for unknown
4. Check units and reasonableness`
      };
    } else {
      return {
        title: noteTitle,
        content: `Study Notes: ${noteTitle}

This section contains important concepts and key information for understanding the topic.

Main Points:
• Core concepts and definitions
• Important formulas and relationships
• Key examples and applications
• Study tips and common mistakes

Practice Problems:
Work through examples to reinforce understanding and identify areas that need more review.

Review Questions:
1. What are the main concepts?
2. How do these relate to other topics?
3. What are practical applications?

Remember to review these notes regularly and connect them to broader course themes for better retention and understanding.`
      };
    }
  };


  // Find the current note's position within its chapter and navigation info
  const getNavigationInfo = () => {
    if (!note) return null;

    // Find the notebook and chapter containing this note
    const notebook = notebooks.find(nb => nb.id === note.notebookId);
    if (!notebook) return null;

    let currentChapter = null;
    let noteIndex = -1;

    // Find the chapter and note index
    for (const chapter of notebook.chapters) {
      const foundNoteIndex = chapter.notes.findIndex(n => n.id === note.id);
      if (foundNoteIndex !== -1) {
        currentChapter = chapter;
        noteIndex = foundNoteIndex;
        break;
      }
    }

    if (!currentChapter || noteIndex === -1) return null;

    const previousNote = noteIndex > 0 ? currentChapter.notes[noteIndex - 1] : null;
    const nextNote = noteIndex < currentChapter.notes.length - 1 ? currentChapter.notes[noteIndex + 1] : null;

    return {
      currentChapter,
      noteIndex,
      totalNotes: currentChapter.notes.length,
      previousNote,
      nextNote,
      isFirst: noteIndex === 0,
      isLast: noteIndex === currentChapter.notes.length - 1
    };
  };

  const navigationInfo = getNavigationInfo();


  const handlePreviousNote = () => {
    saveCurrentAnnotations();
    if (navigationInfo?.previousNote) {
      router.push(`/notes/${navigationInfo.previousNote.id}`);
    }
  };

  const handleNextNote = () => {
    saveCurrentAnnotations();
    if (navigationInfo?.nextNote) {
      router.push(`/notes/${navigationInfo.nextNote.id}`);
    }
  };

  const handleBackNavigation = () => {
    saveCurrentAnnotations();
    // Navigate back to the notebook chapter view
    if (note) {
      router.push(`/notebooks/${note.notebookId}`);
    } else {
      router.push('/dashboard');
    }
  };

  // Tool toggle functions
  const toggleHighlighter = () => {
    setIsHighlighterActive(!isHighlighterActive);
    if (isEraserActive) {
      setIsEraserActive(false); // Deactivate eraser when activating highlighter
    }
    if (isHighlighterActive) {
      // Clear any current selection when deactivating
      if (window.getSelection) {
        window.getSelection()?.removeAllRanges();
      }
    }
  };

  const toggleEraser = () => {
    setIsEraserActive(!isEraserActive);
    if (isHighlighterActive) {
      setIsHighlighterActive(false); // Deactivate highlighter when activating eraser
    }
    if (isEraserActive) {
      // Clear any current selection when deactivating
      if (window.getSelection) {
        window.getSelection()?.removeAllRanges();
      }
    }
  };

  // Multi-level undo functionality
  const handleUndo = () => {
    if (actionHistory.length === 0) return;

    const lastAction = actionHistory[actionHistory.length - 1];
    
    try {
      // Find the element by ID and restore original state
      const element = document.querySelector(`[data-annotation-id="${lastAction.elementId}"]`);
      if (element && element.parentElement) {
        element.parentElement.innerHTML = lastAction.originalHTML;
      }
      
      // Remove the action from history
      const newActionHistory = actionHistory.slice(0, -1);
      setActionHistory(newActionHistory);
      
      // Update current content to reflect the undo
      const contentElement = document.querySelector('.note-content');
      if (contentElement) {
        const newContent = contentElement.innerHTML;
        setCurrentContent(newContent);
        saveAnnotations(newContent, newActionHistory);
      }
    } catch {
      // Undo failed - ignore silently
    }
  };

  const handleTextSelection = () => {
    if (isHighlighterActive) {
      handleHighlighting();
    }
  };

  const handleClick = (event: React.MouseEvent) => {
    if (isEraserActive) {
      handleErasing(event);
    }
  };

  const handleHighlighting = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const selectedText = selection.toString().trim();
    if (!selectedText) return;

    try {
      const range = selection.getRangeAt(0);
      const parentElement = range.commonAncestorContainer.parentElement;
      
      // Store original state for undo
      const originalHTML = parentElement?.innerHTML || '';
      
      // Create highlight span with unique ID
      const highlightId = `highlight-${Date.now()}`;
      const span = document.createElement('span');
      span.className = 'bg-yellow-200 rounded px-1';
      span.setAttribute('data-highlight-id', highlightId);
      span.setAttribute('data-annotation-id', highlightId);
      
      range.surroundContents(span);
      selection.removeAllRanges();
      
      // Update action history and save
      if (parentElement) {
        const newAction = {
          type: 'highlight' as const,
          elementId: highlightId,
          originalHTML,
          timestamp: Date.now()
        };
        
        const newActionHistory = [...actionHistory, newAction];
        
        // Batch state updates to prevent multiple re-renders
        const contentElement = document.querySelector('.note-content');
        if (contentElement) {
          const newContent = contentElement.innerHTML;
          
          // Use setTimeout to ensure DOM updates are complete before state updates
          setTimeout(() => {
            setActionHistory(newActionHistory);
            setCurrentContent(newContent);
            saveAnnotations(newContent, newActionHistory);
          }, 0);
        }
      }
    } catch {
      // Highlighting failed - ignore silently
    }
  };

  const handleErasing = (event: React.MouseEvent) => {
    // Find the clicked element
    const target = event.target as HTMLElement;
    
    // Check if the clicked element or its parent is a highlight span
    let highlightSpan: HTMLElement | null = null;
    
    // First check if the clicked element itself is a highlight
    if (target.hasAttribute('data-highlight-id')) {
      highlightSpan = target;
    } else {
      // Check if the clicked element is inside a highlight span
      highlightSpan = target.closest('[data-highlight-id]') as HTMLElement;
    }
    
    // If no highlight found, do nothing
    if (!highlightSpan) return;
    
    try {
      const parentElement = highlightSpan.parentElement;
      if (!parentElement) return;
      
      // Store original state for undo
      const originalHTML = parentElement.innerHTML;
      const highlightId = highlightSpan.getAttribute('data-highlight-id') || `erase-${Date.now()}`;
      
      // Remove highlight by replacing span with its text content
      const textNode = document.createTextNode(highlightSpan.textContent || '');
      highlightSpan.parentNode?.replaceChild(textNode, highlightSpan);
      
      // Add to action history and save
      const newAction = {
        type: 'erase' as const,
        elementId: highlightId,
        originalHTML,
        timestamp: Date.now()
      };
      
      const newActionHistory = [...actionHistory, newAction];
      
      // Batch state updates to prevent multiple re-renders
      const contentElement = document.querySelector('.note-content');
      if (contentElement) {
        const newContent = contentElement.innerHTML;
        
        // Use setTimeout to ensure DOM updates are complete before state updates
        setTimeout(() => {
          setActionHistory(newActionHistory);
          setCurrentContent(newContent);
          saveAnnotations(newContent, newActionHistory);
        }, 0);
      }
    } catch {
      // Erasing failed - ignore silently
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button onClick={handleBackNavigation} className="p-2">
            <i className="fa-solid fa-arrow-left text-neutral-700 text-lg"></i>
          </button>
          
          {/* Note Navigation Arrows */}
          {navigationInfo && (
            <div className="flex items-center space-x-1">
              <button 
                onClick={handlePreviousNote}
                disabled={navigationInfo.isFirst}
                className={`p-2 rounded-lg transition-colors ${
                  navigationInfo.isFirst
                    ? 'text-neutral-300 cursor-not-allowed'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <i className="fa-solid fa-chevron-left text-sm"></i>
              </button>
              
              <span className="text-xs text-neutral-500 px-2">
                {navigationInfo.noteIndex + 1} / {navigationInfo.totalNotes}
              </span>
              
              <button 
                onClick={handleNextNote}
                disabled={navigationInfo.isLast}
                className={`p-2 rounded-lg transition-colors ${
                  navigationInfo.isLast
                    ? 'text-neutral-300 cursor-not-allowed'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <i className="fa-solid fa-chevron-right text-sm"></i>
              </button>
            </div>
          )}
        </div>
        
        <h1 className="text-xl font-semibold text-neutral-900 truncate max-w-[200px] text-center">
          {note?.title}
        </h1>
        
        <button className="p-2">
          <i className="fa-solid fa-ellipsis-vertical text-neutral-700 text-lg"></i>
        </button>
      </header>

      {/* Annotation Tools Bar */}
      <div className="bg-neutral-50 border-b border-neutral-200 px-4 py-3">
        <div className="flex items-center space-x-3 overflow-x-auto">
          {/* Annotation Tools */}
          <button 
            onClick={handleUndo}
            disabled={actionHistory.length === 0}
            className={`flex-shrink-0 p-2 border border-neutral-300 rounded-lg transition-colors ${
              actionHistory.length === 0
                ? 'bg-neutral-100 text-neutral-300 cursor-not-allowed'
                : 'bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <i className="fa-solid fa-undo"></i>
          </button>
          <button 
            onClick={toggleHighlighter}
            className={`flex-shrink-0 p-2 border border-neutral-300 rounded-lg transition-colors ${
              isHighlighterActive 
                ? 'bg-neutral-900 text-white' 
                : 'bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <i className="fa-solid fa-highlighter"></i>
          </button>
          <button 
            onClick={toggleEraser}
            className={`flex-shrink-0 p-2 border border-neutral-300 rounded-lg transition-colors ${
              isEraserActive 
                ? 'bg-neutral-900 text-white' 
                : 'bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <i className="fa-solid fa-eraser"></i>
          </button>
          
          {/* Divider */}
          <div className="h-8 w-px bg-neutral-300"></div>
          
          {/* AI Tools - Separate Buttons */}
          <button 
            onClick={() => router.push(`/ai/flashcards/setup?noteId=${noteId}`)}
            className="flex-shrink-0 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center space-x-2 hover:bg-blue-100 transition-colors"
          >
            <i className="fa-solid fa-cards-blank text-blue-600 text-sm"></i>
            <span className="text-sm text-blue-700">Flashcards</span>
          </button>
          
          <button 
            onClick={() => router.push(`/ai/summary/setup?noteId=${noteId}`)}
            className="flex-shrink-0 px-3 py-2 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2 hover:bg-green-100 transition-colors"
          >
            <i className="fa-solid fa-file-text text-green-600 text-sm"></i>
            <span className="text-sm text-green-700">AI Summary</span>
          </button>
          
          <button 
            onClick={() => router.push(`/ai/quiz/setup?noteId=${noteId}`)}
            className="flex-shrink-0 px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg flex items-center space-x-2 hover:bg-purple-100 transition-colors"
          >
            <i className="fa-solid fa-question-circle text-purple-600 text-sm"></i>
            <span className="text-sm text-purple-700">Quiz</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-neutral-100 relative overflow-hidden">
        {/* Note Content Container */}
        <div className="h-[calc(100vh-140px)] overflow-auto">
          <div className="relative min-h-full bg-white m-4 rounded-lg shadow-sm border border-neutral-200">
            {/* Note Content Display */}
            <div 
              className={`note-content w-full min-h-[800px] bg-white rounded-lg relative overflow-hidden p-6 ${
                isHighlighterActive ? 'cursor-text' : isEraserActive ? 'cursor-pointer' : 'cursor-default'
              }`}
              onMouseUp={handleTextSelection}
              onTouchEnd={handleTextSelection}
              onClick={handleClick}
              style={{
                userSelect: isHighlighterActive ? 'text' : 'none',
                WebkitUserSelect: isHighlighterActive ? 'text' : 'none',
                MozUserSelect: isHighlighterActive ? 'text' : 'none',
                msUserSelect: isHighlighterActive ? 'text' : 'none'
              }}
            >
              {note ? (
                <div className="prose max-w-none">
                  {/* Show uploaded photos if they exist */}
                  {note.photos && note.photos.length > 0 ? (
                    <div className="space-y-6">
                      <h1 className="text-2xl font-bold text-neutral-900 mb-4">{note.title}</h1>
                      {note.photos.map((photo, index) => (
                        <div key={photo.fileId} className="border border-neutral-200 rounded-lg overflow-hidden">
                          <img 
                            src={photo.publicUrl} 
                            alt={photo.fileName}
                            className="w-full h-auto"
                          />
                          {photo.extractedText && (
                            <div className="p-4 bg-neutral-50 border-t border-neutral-200">
                              <h3 className="text-sm font-semibold text-neutral-700 mb-2">Extracted Text:</h3>
                              <p className="text-sm text-neutral-600 whitespace-pre-line">{photo.extractedText}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Fallback to generated content or annotations */
                    <div 
                      className="whitespace-pre-line text-neutral-800 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: currentContent }}
                    />
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <i className="fa-solid fa-file-text text-neutral-400 text-4xl mb-2"></i>
                    <p className="text-neutral-500 text-sm">Note content not available</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal (Hidden by default) */}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
        <div className="bg-white rounded-lg mx-4 w-full max-w-sm">
          <div className="p-6">
            <div className="text-center mb-4">
              <i className="fa-solid fa-exclamation-triangle text-neutral-500 text-3xl mb-3"></i>
              <h3 className="text-lg text-neutral-900 mb-2">Discard Changes?</h3>
              <p className="text-sm text-neutral-600">You have unsaved annotations. Are you sure you want to leave without saving?</p>
            </div>
            <div className="flex space-x-3">
              <button className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg text-neutral-700 text-sm">
                Cancel
              </button>
              <button className="flex-1 px-4 py-2 bg-neutral-600 text-white rounded-lg text-sm">
                Discard
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error State Modal (Hidden by default) */}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
        <div className="bg-white rounded-lg mx-4 w-full max-w-sm">
          <div className="p-6">
            <div className="text-center mb-4">
              <i className="fa-solid fa-exclamation-circle text-neutral-500 text-3xl mb-3"></i>
              <h3 className="text-lg text-neutral-900 mb-2">Failed to Load Note</h3>
              <p className="text-sm text-neutral-600">The note image couldn&apos;t be loaded. Would you like to try again?</p>
            </div>
            <div className="flex space-x-3">
              <button className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg text-neutral-700 text-sm">
                Retake Photo
              </button>
              <button className="flex-1 px-4 py-2 bg-neutral-600 text-white rounded-lg text-sm">
                Reload
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}