'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface AddChapterProps {
  params: Promise<{
    id: string;
  }>;
}

export default function AddChapterPage({ params }: AddChapterProps) {
  const { user, loading } = useAuth();
  const { addChapter } = useNotebooks();
  const router = useRouter();
  
  const [notebookId, setNotebookId] = useState<string>('');
  
  useEffect(() => {
    params.then(resolvedParams => {
      setNotebookId(resolvedParams.id);
    });
  }, [params]);
  
  // Form state
  const [title, setTitle] = useState('');
  const [dateStarted, setDateStarted] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Validation
  const isFormValid = title.trim() !== '' && dateStarted !== '';

  // Form handlers
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Clear previous messages
    setErrorMessage('');
    setSuccessMessage('');
    
    // Validate required fields
    if (!title.trim() || !dateStarted) {
      setErrorMessage('Please fill in all required fields (Chapter Title and Date Started)');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      if (!notebookId) {
        setErrorMessage('Notebook ID not found. Please try again.');
        return;
      }
      
      // Add chapter to notebook
      addChapter(notebookId, {
        title: title.trim(),
      });
      
      setSuccessMessage('Chapter created successfully!');
      
      // Navigate back to notebook after success
      setTimeout(() => {
        router.push(`/notebooks/${notebookId}`);
      }, 1500);
      
    } catch {
      setErrorMessage('Failed to create chapter. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="max-w-sm mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-neutral-200">
        <button 
          onClick={() => router.push(`/notebooks/${notebookId}`)}
          className="p-2"
        >
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Add New Chapter</h1>
        <button 
          onClick={() => router.push(`/notebooks/${notebookId}`)}
          className="p-2 text-neutral-600"
        >
          <span className="text-sm">Cancel</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="p-4 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Chapter Title Input */}
          <div className="space-y-2">
            <label htmlFor="chapter-title" className="block text-sm text-neutral-700">
              Chapter Title <span className="text-neutral-500">*</span>
            </label>
            <input 
              type="text" 
              id="chapter-title" 
              name="chapter-title" 
              placeholder="Enter chapter title" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          {/* Date Started Input */}
          <div className="space-y-2">
            <label htmlFor="date-started" className="block text-sm text-neutral-700">
              Date Started <span className="text-neutral-500">*</span>
            </label>
            <input 
              type="date" 
              id="date-started" 
              name="date-started" 
              value={dateStarted}
              onChange={(e) => setDateStarted(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>
        </form>
      </main>

      {/* Action Button */}
      <div className="p-4 mt-8">
        {/* Error Message */}
        {errorMessage && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{errorMessage}</p>
          </div>
        )}
        
        {/* Success Message */}
        {successMessage && (
          <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-600">{successMessage}</p>
          </div>
        )}
        
        <button 
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          className={`w-full py-3 px-4 rounded-lg text-center transition-colors ${
            isFormValid && !isSubmitting
              ? 'bg-neutral-900 text-white hover:bg-neutral-800'
              : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Creating...' : 'Save Chapter'}
        </button>
        
        {!isFormValid && (
          <p className="text-xs text-neutral-500 text-center mt-2">
            Please fill in required fields to continue
          </p>
        )}
      </div>

      {/* Bottom spacing for mobile */}
      <div className="h-8"></div>
    </div>
  );
}