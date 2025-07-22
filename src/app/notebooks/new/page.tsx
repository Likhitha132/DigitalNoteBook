'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

export default function NewNotebookPage() {
  const { user, loading } = useAuth();
  const { addNotebook } = useNotebooks();
  const router = useRouter();
  
  // Form state
  const [title, setTitle] = useState('');
  const [dateStarted, setDateStarted] = useState('');
  const [chapterName, setChapterName] = useState('');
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
      setErrorMessage('Please fill in all required fields (Notebook Title and Date Started)');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Add notebook to context (now async)
      await addNotebook({
        title: title.trim(),
        dateStarted,
        chapterName: chapterName.trim() || undefined,
      });
      
      setSuccessMessage('Notebook created successfully!');
      
      // Navigate back to dashboard after success
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
      
    } catch (error) {
      console.error('Error creating notebook:', error);
      setErrorMessage('Failed to create notebook. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-2 -ml-2"
          >
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Add New Notebook</h1>
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-2 -mr-2 text-neutral-600"
          >
            <span className="text-sm">Cancel</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Notebook Title */}
          <div className="space-y-2">
            <label className="block text-sm text-neutral-900">
              Notebook Title <span className="text-neutral-500">*</span>
            </label>
            <input 
              type="text" 
              placeholder="Enter notebook title" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          {/* Date Started */}
          <div className="space-y-2">
            <label className="block text-sm text-neutral-900">
              Date Started <span className="text-neutral-500">*</span>
            </label>
            <input 
              type="date" 
              value={dateStarted}
              onChange={(e) => setDateStarted(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>

          {/* Optional Chapter 1 */}
          <div className="space-y-2">
            <label className="block text-sm text-neutral-900">
              Chapter 1 Name <span className="text-neutral-500 text-xs">(Optional)</span>
            </label>
            <input 
              type="text" 
              placeholder="Enter chapter 1 name" 
              value={chapterName}
              onChange={(e) => setChapterName(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg bg-white text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
            <p className="text-xs text-neutral-500">You can add this later if you&apos;re not sure yet</p>
          </div>
        </form>
      </main>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4">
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
          className={`w-full py-3 px-4 rounded-lg transition-colors ${
            isFormValid && !isSubmitting
              ? 'bg-neutral-900 text-white hover:bg-neutral-800'
              : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Creating...' : 'Save Notebook'}
        </button>
        
        {!isFormValid && (
          <p className="text-xs text-neutral-500 text-center mt-2">
            Please fill in required fields to continue
          </p>
        )}
      </div>
    </div>
  );
}