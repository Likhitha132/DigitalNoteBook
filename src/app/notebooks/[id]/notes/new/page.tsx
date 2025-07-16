'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface AddNoteProps {
  params: {
    id: string;
  };
}

export default function AddNotePage({ params }: AddNoteProps) {
  const { user, loading } = useAuth();
  const { addNote, getNotebook } = useNotebooks();
  const router = useRouter();
  
  // Form state
  const [title, setTitle] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedChapter, setSelectedChapter] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const notebook = getNotebook(params.id);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Validation
  const isFormValid = title.trim() !== '' && photos.length > 0;

  // Form handlers
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Clear previous messages
    setErrorMessage('');
    setSuccessMessage('');
    
    // Validate required fields
    if (!title.trim()) {
      setErrorMessage('Please enter a note title');
      return;
    }
    
    if (photos.length === 0) {
      setErrorMessage('Please add at least one photo');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Add note to notebook
      addNote(params.id, selectedChapter || null, {
        title: title.trim(),
        preview: `Photo note: ${title.trim()}`, // Simple preview based on title
      });
      
      setSuccessMessage('Note created successfully!');
      
      // Navigate back to notebook after success
      setTimeout(() => {
        router.push(`/notebooks/${params.id}`);
      }, 1500);
      
    } catch {
      setErrorMessage('Failed to create note. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mock photo handling (for demonstration)
  const handleAddPhoto = () => {
    // Simulate adding a photo
    setPhotos(prev => [...prev, `photo${prev.length + 1}`]);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  if (loading || !user) return null;

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <header className="border-b border-neutral-200 bg-white sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <button 
            onClick={() => router.push(`/notebooks/${params.id}`)}
            className="p-2 -ml-2"
          >
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Add New Note</h1>
          <button 
            onClick={() => router.push(`/notebooks/${params.id}`)}
            className="text-neutral-600 text-sm px-2"
          >
            Cancel
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 pb-24">
        <form onSubmit={handleSubmit}>
          {/* Note Title Section */}
          <section className="mb-8">
            <label className="block text-sm text-neutral-700 mb-2">
              Note Title <span className="text-neutral-500">*</span>
            </label>
            <input 
              type="text" 
              placeholder="Enter note title..." 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-base"
            />
          </section>

          {/* Photo Section */}
          <section className="mb-8">
            <label className="block text-sm text-neutral-700 mb-3">
              Photos <span className="text-neutral-500">*</span>
            </label>
            
            {/* Add Photos Button */}
            <button 
              type="button"
              onClick={handleAddPhoto}
              className="w-full border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-neutral-400 transition-colors mb-4"
            >
              <div className="flex flex-col items-center">
                <i className="fa-solid fa-camera text-neutral-400 text-2xl mb-2"></i>
                <span className="text-neutral-600">Add Photos</span>
                <span className="text-neutral-500 text-sm mt-1">Tap to open camera or upload</span>
              </div>
            </button>

            {/* Photo Preview Grid (when photos are added) */}
            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {photos.map((photo, index) => (
                  <div key={index} className="relative bg-neutral-200 aspect-square rounded-lg overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white text-xs">{photo}</span>
                    </div>
                    <button 
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-sm"
                    >
                      <i className="fa-solid fa-times text-neutral-600 text-xs"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}

          {/* Blur Warning (conditional) */}
          <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 mt-4 hidden">
            <div className="flex items-start">
              <i className="fa-solid fa-exclamation-triangle text-neutral-600 text-sm mt-0.5 mr-2"></i>
              <div>
                <p className="text-neutral-800 text-sm">Photo may be blurry</p>
                <p className="text-neutral-700 text-xs mt-1">Consider retaking for better quality</p>
                <button className="text-neutral-800 text-xs mt-2 underline">
                  Retake Photo
                </button>
              </div>
            </div>
          </div>
        </section>

          {/* Chapter Selection (Optional) */}
          <section className="mb-8">
            <label className="block text-sm text-neutral-700 mb-2">
              Chapter (Optional)
            </label>
            <select 
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-base bg-white"
            >
              <option value="">Select a chapter...</option>
              {notebook?.chapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>
                  {chapter.title}
                </option>
              ))}
            </select>
          </section>
        </form>
      </main>

      {/* Fixed Bottom Action */}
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
          className={`w-full py-3 px-4 rounded-lg text-base transition-colors ${
            isFormValid && !isSubmitting
              ? 'bg-neutral-900 text-white hover:bg-neutral-800'
              : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Creating...' : 'Save Note'}
        </button>
        
        {!isFormValid && (
          <p className="text-xs text-neutral-500 text-center mt-2">
            Title and at least one photo required
          </p>
        )}
      </div>

      {/* Camera Options Modal (hidden by default) */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 hidden">
        <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl">
          <div className="p-4 border-b border-neutral-200">
            <h3 className="text-lg text-neutral-900 text-center">Add Photos</h3>
          </div>
          <div className="p-4 space-y-3">
            <button className="w-full flex items-center p-4 hover:bg-neutral-50 rounded-lg">
              <i className="fa-solid fa-camera text-neutral-600 mr-3"></i>
              <span className="text-neutral-900">Take Photo</span>
            </button>
            <button className="w-full flex items-center p-4 hover:bg-neutral-50 rounded-lg">
              <i className="fa-solid fa-image text-neutral-600 mr-3"></i>
              <span className="text-neutral-900">Choose from Gallery</span>
            </button>
            <button className="w-full flex items-center p-4 hover:bg-neutral-50 rounded-lg border-t border-neutral-200 mt-4">
              <span className="text-neutral-600 mx-auto">Cancel</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}