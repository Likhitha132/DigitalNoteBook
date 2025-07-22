'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface AddNoteProps {
  params: Promise<{
    id: string;
  }>;
}

export default function AddNotePage({ params }: AddNoteProps) {
  const { user, loading } = useAuth();
  const { addNote, getNotebook } = useNotebooks();
  const router = useRouter();
  
  // Form state
  const [title, setTitle] = useState('');
  const [photos, setPhotos] = useState<{ fileId: string; fileName: string; extractedText?: string; previewUrl?: string; publicUrl?: string }[]>([]);
  const [selectedChapter, setSelectedChapter] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [processingImageIndex, setProcessingImageIndex] = useState<number | null>(null);
  const [notebookId, setNotebookId] = useState<string>('');

  const notebook = getNotebook(notebookId);
  
  useEffect(() => {
    params.then(resolvedParams => {
      setNotebookId(resolvedParams.id);
    });
  }, [params]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Validation
  const isFormValid = title.trim() !== '' && photos.length > 0 && !isProcessingImage;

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
      // Create preview from extracted text if available
      const allExtractedText = photos
        .map(photo => photo.extractedText)
        .filter(text => text && text !== 'No readable text found in this image.')
        .join('\n\n');
      
      const preview = allExtractedText 
        ? allExtractedText.substring(0, 200) + (allExtractedText.length > 200 ? '...' : '')
        : `Photo note: ${title.trim()}`;
      
      // Add note to notebook with photo data
      addNote(notebookId, selectedChapter || null, {
        title: title.trim(),
        preview,
        photos: photos.map(photo => ({
          fileId: photo.fileId,
          fileName: photo.fileName,
          publicUrl: photo.publicUrl || '',
          extractedText: photo.extractedText,
        })),
      });
      
      setSuccessMessage('Note created successfully!');
      
      // Navigate back to notebook after success
      setTimeout(() => {
        router.push(`/notebooks/${notebookId}`);
      }, 1500);
      
    } catch {
      setErrorMessage('Failed to create note. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Real photo handling with file upload and AI text extraction
  const handleAddPhoto = () => {
    // Create a hidden file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.multiple = true;
    
    fileInput.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files || files.length === 0) return;
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await processImageFile(file);
      }
    };
    
    fileInput.click();
  };

  // Validate file before processing
  const validateFile = (file: File): string | null => {
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return 'Only JPG, JPEG, and PNG files are allowed';
    }
    
    // Check file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      return `File size (${fileSizeMB}MB) exceeds the 5MB limit`;
    }
    
    return null;
  };

  const processImageFile = async (file: File) => {
    // Validate file first
    const validationError = validateFile(file);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    
    setIsProcessingImage(true);
    setProcessingImageIndex(photos.length);
    
    try {
      // Create preview URL for immediate display
      const previewUrl = URL.createObjectURL(file);
      
      // Upload the file first
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        // Clean up preview URL on error
        URL.revokeObjectURL(previewUrl);
        throw new Error(errorData.error || 'Failed to upload image');
      }
      
      const uploadData = await uploadResponse.json();
      
      // Add photo to state immediately with preview
      const newPhoto = { 
        fileId: uploadData.fileId, 
        fileName: uploadData.fileName,
        publicUrl: uploadData.publicUrl, // Include the public URL for later display
        extractedText: undefined,
        previewUrl: previewUrl
      };
      
      setPhotos(prev => [...prev, newPhoto]);
      
      // Extract text from uploaded image
      const aiResponse = await fetch('/api/ai/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileId: uploadData.fileId }),
      });
      
      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        
        // Update the photo with extracted text
        setPhotos(prev => prev.map((photo, index) => 
          index === prev.length - 1 
            ? { ...photo, extractedText: aiData.processedText }
            : photo
        ));
      }
      
    } catch (error) {
      console.error('Error processing image:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process image. Please try again.';
      setErrorMessage(errorMessage);
      
      // Clear error message after 5 seconds
      setTimeout(() => {
        setErrorMessage('');
      }, 5000);
    } finally {
      setIsProcessingImage(false);
      setProcessingImageIndex(null);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => {
      const updatedPhotos = prev.filter((_, i) => i !== index);
      // Clean up preview URL when removing photo
      if (prev[index]?.previewUrl) {
        URL.revokeObjectURL(prev[index].previewUrl!);
      }
      return updatedPhotos;
    });
  };
  
  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach(photo => {
        if (photo.previewUrl) {
          URL.revokeObjectURL(photo.previewUrl);
        }
      });
    };
  }, []);

  if (loading || !user) return null;

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <header className="border-b border-neutral-200 bg-white sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <button 
            onClick={() => router.push(`/notebooks/${notebookId}`)}
            className="p-2 -ml-2"
          >
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Add New Note</h1>
          <button 
            onClick={() => router.push(`/notebooks/${notebookId}`)}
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
                <span className="text-neutral-500 text-sm mt-1">JPG, JPEG, or PNG (max 5MB)</span>
              </div>
            </button>

            {/* Photo Preview Grid (when photos are added) */}
            {photos.length > 0 && (
              <div className="grid grid-cols-1 gap-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative bg-neutral-100 border border-neutral-200 rounded-lg overflow-hidden">
                    {/* Image Preview Header */}
                    <div className="flex items-center justify-between p-3 bg-neutral-50 border-b border-neutral-200">
                      <div className="flex items-center space-x-2">
                        <i className="fa-solid fa-image text-neutral-600 text-sm"></i>
                        <span className="text-sm text-neutral-700 truncate">{photo.fileName}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        className="bg-white rounded-full p-1 shadow-sm hover:bg-neutral-50"
                      >
                        <i className="fa-solid fa-times text-neutral-600 text-xs"></i>
                      </button>
                    </div>
                    
                    {/* Extracted Text Content */}
                    <div className="p-3">
                      {isProcessingImage && processingImageIndex === index ? (
                        <div className="flex items-center space-x-2 text-blue-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          <span className="text-sm">Extracting text from image...</span>
                        </div>
                      ) : photo.extractedText ? (
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            <i className="fa-solid fa-check-circle text-green-600 text-sm"></i>
                            <span className="text-sm text-green-700 font-medium">Text extracted successfully</span>
                          </div>
                          <div className="bg-white border border-neutral-200 rounded p-2 text-sm text-neutral-700 max-h-32 overflow-y-auto">
                            {photo.extractedText === 'No readable text found in this image.' ? (
                              <span className="text-neutral-500 italic">{photo.extractedText}</span>
                            ) : (
                              <pre className="whitespace-pre-wrap font-mono text-xs">{photo.extractedText}</pre>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-neutral-500">
                          <i className="fa-solid fa-clock text-neutral-400 mr-1"></i>
                          Waiting to process...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Processing indicator when adding new image */}
            {isProcessingImage && processingImageIndex === photos.length && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Processing image...</p>
                    <p className="text-xs text-blue-600">Uploading and extracting text using AI</p>
                  </div>
                </div>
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
            {isProcessingImage ? 'Please wait for image processing to complete' : 'Title and at least one photo required'}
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