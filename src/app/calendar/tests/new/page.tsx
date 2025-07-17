'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';

export default function AddTestPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [examType, setExamType] = useState('');
  const [testDate, setTestDate] = useState('');
  const [subject, setSubject] = useState('');
  const [chapters, setChapters] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const isFormValid = examType.trim() !== '' && testDate.trim() !== '' && subject.trim() !== '';

  const handleChapterToggle = (chapterValue: string) => {
    setChapters(prev => 
      prev.includes(chapterValue) 
        ? prev.filter(c => c !== chapterValue)
        : [...prev, chapterValue]
    );
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      setErrorMessage('Please fill in all required fields: Type of Exam, Test Date, and Subject');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccessMessage('Test saved successfully!');
      setTimeout(() => {
        router.push('/calendar');
      }, 1500);
    } catch {
      setErrorMessage('Failed to save test. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getChapterOptions = () => {
    const chapterMap: { [key: string]: { value: string; label: string }[] } = {
      mathematics: [
        { value: 'algebra', label: 'Chapter 1: Algebra' },
        { value: 'geometry', label: 'Chapter 2: Geometry' },
        { value: 'calculus', label: 'Chapter 3: Calculus' },
        { value: 'statistics', label: 'Chapter 4: Statistics' }
      ],
      biology: [
        { value: 'cells', label: 'Chapter 1: Cell Structure' },
        { value: 'genetics', label: 'Chapter 2: Genetics' },
        { value: 'evolution', label: 'Chapter 3: Evolution' },
        { value: 'ecology', label: 'Chapter 4: Ecology' }
      ],
      chemistry: [
        { value: 'atoms', label: 'Chapter 1: Atomic Structure' },
        { value: 'bonds', label: 'Chapter 2: Chemical Bonding' },
        { value: 'reactions', label: 'Chapter 3: Chemical Reactions' },
        { value: 'organic', label: 'Chapter 4: Organic Chemistry' }
      ],
      physics: [
        { value: 'mechanics', label: 'Chapter 1: Mechanics' },
        { value: 'thermodynamics', label: 'Chapter 2: Thermodynamics' },
        { value: 'waves', label: 'Chapter 3: Waves' },
        { value: 'quantum', label: 'Chapter 4: Quantum Physics' }
      ],
      history: [
        { value: 'ancient', label: 'Chapter 1: Ancient History' },
        { value: 'medieval', label: 'Chapter 2: Medieval Period' },
        { value: 'modern', label: 'Chapter 3: Modern History' },
        { value: 'contemporary', label: 'Chapter 4: Contemporary History' }
      ]
    };
    return chapterMap[subject] || [];
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-neutral-200">
        <button 
          onClick={() => router.push('/calendar')}
          className="p-2"
        >
          <i className="fa-solid fa-arrow-left text-neutral-600"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Add Test</h1>
        <button 
          onClick={() => router.push('/calendar')}
          className="p-2"
        >
          <i className="fa-solid fa-times text-neutral-600"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="p-4 space-y-6">
        {/* Type of Exam Dropdown */}
        <div className="space-y-2">
          <label className="block text-sm text-neutral-700">Type of Exam</label>
          <div className="relative">
            <select 
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              className="w-full p-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 appearance-none"
            >
              <option value="">Select exam type</option>
              <option value="chapter">Chapter</option>
              <option value="multiple-chapters">Multiple Chapters</option>
              <option value="midterm">Midterm</option>
              <option value="final">Final</option>
            </select>
            <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
          </div>
        </div>

        {/* Test Date Picker */}
        <div className="space-y-2">
          <label className="block text-sm text-neutral-700">Test Date</label>
          <div className="relative">
            <input 
              type="date" 
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
              className="w-full p-3 border border-neutral-300 rounded-lg bg-white text-neutral-900"
            />
            <i className="fa-solid fa-calendar absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
          </div>
        </div>

        {/* Subject Dropdown */}
        <div className="space-y-2">
          <label className="block text-sm text-neutral-700">Subject</label>
          <div className="relative">
            <select 
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setChapters([]); // Reset chapters when subject changes
              }}
              className="w-full p-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 appearance-none"
            >
              <option value="">Select subject</option>
              <option value="mathematics">Mathematics</option>
              <option value="biology">Biology</option>
              <option value="chemistry">Chemistry</option>
              <option value="physics">Physics</option>
              <option value="history">History</option>
            </select>
            <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
          </div>
        </div>

        {/* Chapters to Include */}
        <div className={`space-y-2 ${!subject ? 'opacity-50' : ''}`}>
          <label className="block text-sm text-neutral-700">Chapters to Include</label>
          {!subject ? (
            <div className="text-sm text-neutral-500 italic mb-3">Select a subject first to see available chapters</div>
          ) : (
            <div className="space-y-3 p-3 border border-neutral-200 rounded-lg bg-neutral-50">
              {getChapterOptions().map((chapter) => (
                <div key={chapter.value} className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    id={chapter.value}
                    checked={chapters.includes(chapter.value)}
                    onChange={() => handleChapterToggle(chapter.value)}
                    className="w-4 h-4 text-neutral-600 border-neutral-300 rounded"
                  />
                  <label htmlFor={chapter.value} className="text-sm text-neutral-700">
                    {chapter.label}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Error Message */}
      {errorMessage && (
        <div className="px-4 pb-2">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="px-4 pb-2">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-700">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="p-4 border-t border-neutral-200">
        <button 
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          className={`w-full py-3 px-4 rounded-lg ${
            isFormValid && !isSubmitting
              ? 'bg-neutral-900 text-white hover:bg-neutral-800' 
              : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Saving...' : 'Save Test'}
        </button>
      </div>
    </div>
  );
}