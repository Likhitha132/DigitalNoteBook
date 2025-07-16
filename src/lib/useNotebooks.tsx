'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface Notebook {
  id: string;
  title: string;
  dateStarted: string;
  noteCount: number;
  lastUpdated: string;
  chapterName?: string;
}

interface NotebooksContextType {
  notebooks: Notebook[];
  addNotebook: (notebook: Omit<Notebook, 'id' | 'noteCount' | 'lastUpdated'>) => void;
  updateNotebook: (id: string, updates: Partial<Notebook>) => void;
  deleteNotebook: (id: string) => void;
}

const NotebooksContext = createContext<NotebooksContextType>({
  notebooks: [],
  addNotebook: () => {},
  updateNotebook: () => {},
  deleteNotebook: () => {},
});

// Sample initial data to match the dashboard design
const initialNotebooks: Notebook[] = [
  {
    id: '1',
    title: 'Biology 101',
    dateStarted: '2024-01-15',
    noteCount: 12,
    lastUpdated: '2 hours ago',
  },
  {
    id: '2',
    title: 'Chemistry Lab',
    dateStarted: '2024-01-20',
    noteCount: 8,
    lastUpdated: 'yesterday',
  },
  {
    id: '3',
    title: 'History 205',
    dateStarted: '2024-01-10',
    noteCount: 15,
    lastUpdated: '3 days ago',
  },
  {
    id: '4',
    title: 'Math 300',
    dateStarted: '2024-01-05',
    noteCount: 22,
    lastUpdated: '1 week ago',
  },
  {
    id: '5',
    title: 'Physics Lab',
    dateStarted: '2024-01-01',
    noteCount: 6,
    lastUpdated: '2 weeks ago',
  },
];

export function NotebooksProvider({ children }: { children: ReactNode }) {
  const [notebooks, setNotebooks] = useState<Notebook[]>(initialNotebooks);

  const addNotebook = (notebookData: Omit<Notebook, 'id' | 'noteCount' | 'lastUpdated'>) => {
    const newNotebook: Notebook = {
      ...notebookData,
      id: Date.now().toString(), // Simple ID generation
      noteCount: 0,
      lastUpdated: 'just now',
    };
    
    // Add to the beginning of the list so it appears at the top
    setNotebooks(prev => [newNotebook, ...prev]);
  };

  const updateNotebook = (id: string, updates: Partial<Notebook>) => {
    setNotebooks(prev => prev.map(notebook => 
      notebook.id === id ? { ...notebook, ...updates } : notebook
    ));
  };

  const deleteNotebook = (id: string) => {
    setNotebooks(prev => prev.filter(notebook => notebook.id !== id));
  };

  return (
    <NotebooksContext.Provider value={{ notebooks, addNotebook, updateNotebook, deleteNotebook }}>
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