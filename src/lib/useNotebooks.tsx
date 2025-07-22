'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AnnotationAction {
  type: 'highlight' | 'erase';
  elementId: string;
  originalHTML: string;
  timestamp: number;
}

interface Note {
  id: string;
  title: string;
  preview: string;
  dateCreated: string;
  chapterId: string;
  annotations?: string; // Stored HTML with highlights
  actionHistory?: AnnotationAction[]; // History for undo functionality
  photos?: Array<{ // Array of uploaded photos
    fileId: string;
    fileName: string;
    publicUrl: string;
    extractedText?: string;
  }>;
}

interface Chapter {
  id: string;
  title: string;
  notebookId: string;
  noteCount: number;
  notes: Note[];
}

export interface Notebook {
  id: string;
  title: string;
  dateStarted: string;
  chapterName?: string;
  chapters: Chapter[];
}

interface NotebooksContextType {
  notebooks: Notebook[];
  addNotebook: (notebook: Omit<Notebook, 'id' | 'chapters'>) => Promise<void>;
  loadNotebooks: () => Promise<void>;
  updateNotebook: (id: string, updates: Partial<Notebook>) => void;
  deleteNotebook: (id: string) => void;
  getNotebook: (id: string) => Notebook | undefined;
  getNote: (noteId: string) => (Note & { notebookId: string }) | undefined;
  addChapter: (notebookId: string, chapter: Omit<Chapter, 'id' | 'notebookId' | 'noteCount' | 'notes'>) => void;
  addNote: (notebookId: string, chapterId: string | null, note: Omit<Note, 'id' | 'dateCreated' | 'chapterId'>) => void;
  updateNoteAnnotations: (noteId: string, annotations: string, actionHistory: AnnotationAction[]) => void;
  getNoteCount: (notebook: Notebook) => number;
  getLastUpdated: (notebook: Notebook) => string;
}

const NotebooksContext = createContext<NotebooksContextType>({
  notebooks: [],
  addNotebook: async () => {},
  loadNotebooks: async () => {},
  updateNotebook: () => {},
  deleteNotebook: () => {},
  getNotebook: () => undefined,
  getNote: () => undefined,
  addChapter: () => {},
  addNote: () => {},
  updateNoteAnnotations: () => {},
  getNoteCount: () => 0,
  getLastUpdated: () => '',
});

// Sample initial data to match the dashboard design
const initialNotebooks: Notebook[] = [
  {
    id: '1',
    title: 'Biology 101',
    dateStarted: '2024-01-15',
    chapters: [
      {
        id: 'ch1-1',
        title: 'Chapter 1: Cell Structure',
        notebookId: '1',
        noteCount: 5,
        notes: [
          {
            id: 'note1-1',
            title: 'Cell Membrane Notes',
            preview: 'Understanding cell membrane structure and function...',
            dateCreated: 'Jan 15, 2025',
            chapterId: 'ch1-1'
          },
          {
            id: 'note1-2',
            title: 'Organelles Study',
            preview: 'Key organelles and their roles in cellular processes...',
            dateCreated: 'Jan 14, 2025',
            chapterId: 'ch1-1'
          }
        ]
      },
      {
        id: 'ch1-2',
        title: 'Chapter 2: Genetics',
        notebookId: '1',
        noteCount: 7,
        notes: []
      }
    ]
  },
  {
    id: '2',
    title: 'Chemistry Lab',
    dateStarted: '2024-01-20',
    chapters: []
  },
  {
    id: '3',
    title: 'History 205',
    dateStarted: '2024-01-10',
    chapters: []
  },
  {
    id: '4',
    title: 'Math 300',
    dateStarted: '2024-01-05',
    chapters: []
  },
  {
    id: '5',
    title: 'Physics Lab',
    dateStarted: '2024-01-01',
    chapters: [
      {
        id: 'ch5-1',
        title: 'Chapter 1: Motion',
        notebookId: '5',
        noteCount: 5,
        notes: [
          {
            id: 'note5-1',
            title: 'Velocity Notes',
            preview: 'Understanding velocity and its applications in physics...',
            dateCreated: 'Jan 15, 2025',
            chapterId: 'ch5-1'
          },
          {
            id: 'note5-2',
            title: 'Acceleration Study',
            preview: 'Key concepts about acceleration and motion graphs...',
            dateCreated: 'Jan 14, 2025',
            chapterId: 'ch5-1'
          },
          {
            id: 'note5-3',
            title: 'Displacement Review',
            preview: 'Practice problems and displacement calculations...',
            dateCreated: 'Jan 13, 2025',
            chapterId: 'ch5-1'
          }
        ]
      },
      {
        id: 'ch5-2',
        title: 'Chapter 2: Forces',
        notebookId: '5',
        noteCount: 3,
        notes: []
      },
      {
        id: 'ch5-3',
        title: 'Chapter 3: Energy',
        notebookId: '5',
        noteCount: 7,
        notes: []
      },
      {
        id: 'ch5-4',
        title: 'Chapter 4: Waves',
        notebookId: '5',
        noteCount: 2,
        notes: []
      }
    ]
  },
];

export function NotebooksProvider({ children }: { children: ReactNode }) {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load notebooks from API
  const loadNotebooks = async () => {
    if (isLoaded) return; // Prevent multiple loads
    
    try {
      console.log("DEBUG: Loading notebooks from API...");
      const response = await fetch('/api/notebooks', {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          // Transform API data to match our Notebook interface
          const transformedNotebooks: Notebook[] = result.data.map((apiNotebook: any) => ({
            id: apiNotebook.id,
            title: apiNotebook.title,
            dateStarted: apiNotebook.dateStarted,
            chapters: [], // Will be loaded separately when needed
          }));
          
          console.log("DEBUG: Loaded notebooks:", transformedNotebooks);
          setNotebooks([...initialNotebooks, ...transformedNotebooks]); // Include sample data + real data
          setIsLoaded(true);
        }
      } else {
        console.warn("DEBUG: Failed to load notebooks, using sample data only");
        setNotebooks(initialNotebooks);
        setIsLoaded(true);
      }
    } catch (error) {
      console.error("DEBUG: Error loading notebooks:", error);
      setNotebooks(initialNotebooks); // Fallback to sample data
      setIsLoaded(true);
    }
  };

  const addNotebook = async (notebookData: Omit<Notebook, 'id' | 'chapters'>) => {
    console.log("DEBUG: useNotebooks.addNotebook called with:", notebookData);
    
    try {
      // Make API call to create notebook in database
      const response = await fetch('/api/notebooks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: notebookData.title,
        }),
      });

      console.log("DEBUG: API response status:", response.status);
      const responseData = await response.json();
      console.log("DEBUG: API response data:", responseData);

      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to create notebook');
      }

      // Create notebook object matching our local format
      const newNotebook: Notebook = {
        id: responseData.data.id,
        title: responseData.data.title,
        dateStarted: responseData.data.dateStarted || notebookData.dateStarted,
        chapterName: notebookData.chapterName,
        chapters: [],
      };
      
      console.log("DEBUG: Adding notebook to local state:", newNotebook);
      
      // Add to the beginning of the list so it appears at the top
      setNotebooks(prev => [newNotebook, ...prev]);
      
      // If chapterName was provided, create the initial chapter
      if (notebookData.chapterName) {
        console.log("DEBUG: Creating initial chapter:", notebookData.chapterName);
        // We'll add chapter creation here later if needed
      }
      
    } catch (error) {
      console.error("DEBUG: Error creating notebook:", error);
      throw error; // Re-throw so the UI can handle it
    }
  };

  const updateNotebook = (id: string, updates: Partial<Notebook>) => {
    setNotebooks(prev => prev.map(notebook => 
      notebook.id === id ? { ...notebook, ...updates } : notebook
    ));
  };

  const deleteNotebook = (id: string) => {
    setNotebooks(prev => prev.filter(notebook => notebook.id !== id));
  };

  const getNotebook = (id: string) => {
    return notebooks.find(notebook => notebook.id === id);
  };

  const getNote = (noteId: string) => {
    for (const notebook of notebooks) {
      for (const chapter of notebook.chapters) {
        const note = chapter.notes.find(note => note.id === noteId);
        if (note) {
          return { ...note, notebookId: notebook.id };
        }
      }
    }
    return undefined;
  };

  const addChapter = (notebookId: string, chapterData: Omit<Chapter, 'id' | 'notebookId' | 'noteCount' | 'notes'>) => {
    const newChapter: Chapter = {
      ...chapterData,
      id: `ch${Date.now()}`, // Simple ID generation
      notebookId,
      noteCount: 0,
      notes: [],
    };

    setNotebooks(prev => prev.map(notebook => 
      notebook.id === notebookId 
        ? { ...notebook, chapters: [...notebook.chapters, newChapter] }
        : notebook
    ));
  };

  const addNote = (notebookId: string, chapterId: string | null, noteData: Omit<Note, 'id' | 'dateCreated' | 'chapterId'>) => {
    const newNote: Note = {
      ...noteData,
      id: `note${Date.now()}`, // Simple ID generation
      dateCreated: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      chapterId: chapterId || '',
    };

    setNotebooks(prev => prev.map(notebook => {
      if (notebook.id !== notebookId) return notebook;

      if (!chapterId) {
        // If no chapter selected, add to first chapter or create a default one
        if (notebook.chapters.length === 0) {
          const defaultChapter: Chapter = {
            id: `ch${Date.now()}`,
            title: 'General Notes',
            notebookId,
            noteCount: 0, // Will use notes.length for display
            notes: [{ ...newNote, chapterId: `ch${Date.now()}` }],
          };
          return { ...notebook, chapters: [defaultChapter] };
        } else {
          const firstChapter = notebook.chapters[0];
          const updatedChapter = {
            ...firstChapter,
            notes: [...firstChapter.notes, { ...newNote, chapterId: firstChapter.id }],
            // Remove manual noteCount update - using notes.length instead
          };
          return {
            ...notebook,
            chapters: [updatedChapter, ...notebook.chapters.slice(1)],
          };
        }
      } else {
        // Add to specific chapter
        return {
          ...notebook,
          chapters: notebook.chapters.map(chapter =>
            chapter.id === chapterId
              ? {
                  ...chapter,
                  notes: [...chapter.notes, newNote],
                  // Remove manual noteCount update - using notes.length instead
                }
              : chapter
          ),
        };
      }
    }));
  };

  const getNoteCount = (notebook: Notebook) => {
    return notebook.chapters.reduce((total, chapter) => total + chapter.notes.length, 0);
  };

  const updateNoteAnnotations = (noteId: string, annotations: string, actionHistory: AnnotationAction[]) => {
    setNotebooks(prev => prev.map(notebook => ({
      ...notebook,
      chapters: notebook.chapters.map(chapter => ({
        ...chapter,
        notes: chapter.notes.map(note => 
          note.id === noteId 
            ? { ...note, annotations, actionHistory }
            : note
        )
      }))
    })));
  };

  const getLastUpdated = (notebook: Notebook) => {
    if (notebook.chapters.length === 0) {
      return 'No notes yet';
    }

    // Find the most recent note date across all chapters
    let mostRecentDate = '';
    for (const chapter of notebook.chapters) {
      for (const note of chapter.notes) {
        if (!mostRecentDate || new Date(note.dateCreated) > new Date(mostRecentDate)) {
          mostRecentDate = note.dateCreated;
        }
      }
    }

    if (!mostRecentDate) {
      return 'No notes yet';
    }

    // Convert to relative time display
    const noteDate = new Date(mostRecentDate);
    const now = new Date();
    const diffInMs = now.getTime() - noteDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 14) return '1 week ago';
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return mostRecentDate;
  };

  // Load notebooks on provider mount
  useEffect(() => {
    loadNotebooks();
  }, []);

  return (
    <NotebooksContext.Provider value={{ notebooks, addNotebook, loadNotebooks, updateNotebook, deleteNotebook, getNotebook, getNote, addChapter, addNote, updateNoteAnnotations, getNoteCount, getLastUpdated }}>
      {children}
    </NotebooksContext.Provider>
  );
}

export const useNotebooks = () => {
  const context = useContext(NotebooksContext);
  if (!context) {
    throw new Error('useNotebooks must be used within NotebooksProvider');
  }
  return context;
};