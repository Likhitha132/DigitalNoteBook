'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useTests } from '@/lib/useTests';
import { useNotebooks } from '@/lib/useNotebooks';
import MiniCalendar from '@/components/MiniCalendar';

export default function AddTestPage() {
  const { user, loading } = useAuth();
  const { addTest } = useTests();
  const { notebooks } = useNotebooks();
  const router = useRouter();
  
  const [examType, setExamType] = useState('');
  const [testDate, setTestDate] = useState('');
  const [selectedNotebook, setSelectedNotebook] = useState<string>('');
  const [chapters, setChapters] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dateInputRef.current && !dateInputRef.current.contains(event.target as Node) && isCalendarOpen) {
        setIsCalendarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCalendarOpen]);

  if (loading || !user) return null;

  const isFormValid = examType.trim() !== '' && testDate.trim() !== '' && selectedNotebook.trim() !== '' && 
    (examType === 'final' || chapters.length > 0); // Final exams auto-select chapters, others need manual selection

  const handleChapterToggle = (chapterValue: string) => {
    if (examType === 'chapter') {
      // For single chapter, replace the selection
      setChapters([chapterValue]);
    } else {
      // For multiple chapters, toggle selection
      setChapters(prev => 
        prev.includes(chapterValue) 
          ? prev.filter(c => c !== chapterValue)
          : [...prev, chapterValue]
      );
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      if (examType.trim() === '' || testDate.trim() === '' || selectedNotebook.trim() === '') {
        setErrorMessage('Please fill in all required fields: Type of Exam, Test Date, and Notebook');
      } else if (chapters.length === 0 && examType !== 'final') {
        setErrorMessage('Please select at least one chapter for this exam type');
      }
      return;
    }

    // Check if selected date is a weekend
    const selectedDate = new Date(testDate);
    const dayOfWeek = selectedDate.getDay(); // 0 = Sunday, 6 = Saturday
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      setErrorMessage('Tests can only be scheduled on weekdays (Monday-Friday). Please select a different date.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Add test to context
      addTest({
        examType,
        testDate,
        subject: selectedNotebook, // Using notebook ID as subject for now
        chapters
      });
      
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
    const notebook = notebooks.find(n => n.id === selectedNotebook);
    if (!notebook) return [];
    
    return notebook.chapters.map(chapter => ({
      value: chapter.id,
      label: chapter.title
    }));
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
              onChange={(e) => {
                const newExamType = e.target.value;
                setExamType(newExamType);
                setChapters([]); // Reset chapters when exam type changes
                
                // Auto-select all chapters for Final exam
                if (newExamType === 'final' && selectedNotebook) {
                  const notebook = notebooks.find(n => n.id === selectedNotebook);
                  if (notebook) {
                    setChapters(notebook.chapters.map(ch => ch.id));
                  }
                }
              }}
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
              ref={dateInputRef}
              type="date" 
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
              onFocus={() => setIsCalendarOpen(true)}
              className="w-full p-3 border border-neutral-300 rounded-lg bg-white text-neutral-900"
              placeholder="Select a date"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsCalendarOpen(!isCalendarOpen);
              }}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <i className="fa-solid fa-calendar"></i>
            </button>
            
            {/* Mini Calendar Popup */}
            <MiniCalendar
              selectedDate={testDate}
              onDateSelect={(date) => {
                setTestDate(date);
                setIsCalendarOpen(false);
              }}
              isOpen={isCalendarOpen}
              excludeWeekends={true}
            />
          </div>
          <p className="text-xs text-neutral-500 mt-1">Tests can only be scheduled on weekdays (Monday-Friday)</p>
        </div>

        {/* Notebook Dropdown */}
        <div className="space-y-2">
          <label className="block text-sm text-neutral-700">Notebook</label>
          <div className="relative">
            <select 
              value={selectedNotebook}
              onChange={(e) => {
                setSelectedNotebook(e.target.value);
                setChapters([]); // Reset chapters when notebook changes
                
                // Auto-select all chapters for Final exam
                if (examType === 'final') {
                  const notebook = notebooks.find(n => n.id === e.target.value);
                  if (notebook) {
                    setChapters(notebook.chapters.map(ch => ch.id));
                  }
                }
              }}
              className="w-full p-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 appearance-none"
            >
              <option value="">Select notebook</option>
              {notebooks.map(notebook => (
                <option key={notebook.id} value={notebook.id}>
                  {notebook.title}
                </option>
              ))}
            </select>
            <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
          </div>
        </div>

        {/* Chapters to Include */}
        <div className={`space-y-2 ${!selectedNotebook ? 'opacity-50' : ''}`}>
          <label className="block text-sm text-neutral-700">
            Chapters to Include
            {examType === 'chapter' && <span className="text-xs text-neutral-500 ml-1">(select one)</span>}
            {examType === 'multiple-chapters' && <span className="text-xs text-neutral-500 ml-1">(select multiple)</span>}
            {examType === 'final' && <span className="text-xs text-neutral-500 ml-1">(all chapters)</span>}
          </label>
          {!selectedNotebook ? (
            <div className="text-sm text-neutral-500 italic mb-3">Select a notebook first to see available chapters</div>
          ) : (
            (() => {
              const chapterOptions = getChapterOptions();
              
              if (chapterOptions.length === 0) {
                return (
                  <div className="p-4 border border-neutral-200 rounded-lg bg-neutral-50 text-center">
                    <p className="text-sm text-neutral-600 mb-3">No chapters yet. Add chapters to this notebook first.</p>
                    <button
                      type="button"
                      onClick={() => router.push(`/notebooks/${selectedNotebook}/chapters/new`)}
                      className="text-sm bg-neutral-900 text-white px-3 py-1 rounded hover:bg-neutral-800"
                    >
                      Add Chapter
                    </button>
                  </div>
                );
              }
              
              return (
                <div className="space-y-3 p-3 border border-neutral-200 rounded-lg bg-neutral-50">
                  {chapterOptions.map((chapter) => {
                    const isDisabled = examType === 'final' || 
                      (examType === 'chapter' && chapters.length > 0 && !chapters.includes(chapter.value));
                    
                    return (
                      <div key={chapter.value} className="flex items-center space-x-3">
                        <input 
                          type={examType === 'chapter' ? 'radio' : 'checkbox'}
                          name={examType === 'chapter' ? 'singleChapter' : undefined}
                          id={chapter.value}
                          checked={chapters.includes(chapter.value)}
                          onChange={() => handleChapterToggle(chapter.value)}
                          disabled={isDisabled}
                          className="w-4 h-4 text-neutral-600 border-neutral-300 rounded"
                        />
                        <label 
                          htmlFor={chapter.value} 
                          className={`text-sm ${
                            isDisabled ? 'text-neutral-400' : 'text-neutral-700'
                          }`}
                        >
                          {chapter.label}
                        </label>
                      </div>
                    );
                  })}
                </div>
              );
            })()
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