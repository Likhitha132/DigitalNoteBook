'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

export interface Test {
  id: string;
  examType: string;
  testDate: string;
  subject: string;
  chapters: string[];
  dateCreated: string;
}

interface TestsContextType {
  tests: Test[];
  addTest: (test: Omit<Test, 'id' | 'dateCreated'>) => void;
  updateTest: (id: string, updates: Partial<Test>) => void;
  deleteTest: (id: string) => void;
  getTest: (id: string) => Test | undefined;
  getTestsForDate: (date: string) => Test[];
}

const TestsContext = createContext<TestsContextType>({
  tests: [],
  addTest: () => {},
  updateTest: () => {},
  deleteTest: () => {},
  getTest: () => undefined,
  getTestsForDate: () => [],
});

// Sample initial data for demonstration
const initialTests: Test[] = [
  {
    id: '1',
    examType: 'chapter',
    testDate: '2025-01-03',
    subject: 'mathematics',
    chapters: ['algebra'],
    dateCreated: '2025-01-01'
  },
  {
    id: '2',
    examType: 'chapter',
    testDate: '2025-01-13',
    subject: 'biology',
    chapters: ['cells'],
    dateCreated: '2025-01-01'
  },
  {
    id: '3',
    examType: 'midterm',
    testDate: '2025-01-15',
    subject: 'history',
    chapters: ['ancient', 'medieval'],
    dateCreated: '2025-01-01'
  },
  {
    id: '4',
    examType: 'chapter',
    testDate: '2025-01-22',
    subject: 'chemistry',
    chapters: ['atoms'],
    dateCreated: '2025-01-01'
  },
  {
    id: '5',
    examType: 'final',
    testDate: '2025-01-30',
    subject: 'physics',
    chapters: ['mechanics', 'thermodynamics'],
    dateCreated: '2025-01-01'
  }
];

export function TestsProvider({ children }: { children: ReactNode }) {
  const [tests, setTests] = useState<Test[]>(initialTests);

  const addTest = (testData: Omit<Test, 'id' | 'dateCreated'>) => {
    const newTest: Test = {
      ...testData,
      id: Date.now().toString(),
      dateCreated: new Date().toISOString(),
    };
    
    setTests(prev => [...prev, newTest]);
  };

  const updateTest = (id: string, updates: Partial<Test>) => {
    setTests(prev => prev.map(test => 
      test.id === id ? { ...test, ...updates } : test
    ));
  };

  const deleteTest = (id: string) => {
    setTests(prev => prev.filter(test => test.id !== id));
  };

  const getTest = (id: string) => {
    return tests.find(test => test.id === id);
  };

  const getTestsForDate = (date: string) => {
    return tests.filter(test => test.testDate === date);
  };

  return (
    <TestsContext.Provider value={{ tests, addTest, updateTest, deleteTest, getTest, getTestsForDate }}>
      {children}
    </TestsContext.Provider>
  );
}

export const useTests = () => {
  const context = useContext(TestsContext);
  if (!context) {
    throw new Error('useTests must be used within TestsProvider');
  }
  return context;
};