'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';
import { Suspense } from 'react';

function QuizSetupContent() {
  const { user, loading } = useAuth();
  const { notebooks, getNote } = useNotebooks();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Get URL parameters
  const noteId = searchParams.get('noteId');
  const fromAITools = !noteId; // If no noteId, user came from AI Tools
  
  // Form state
  const [selectedNotebook, setSelectedNotebook] = useState<string>('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [numberOfQuestions, setNumberOfQuestions] = useState<number>(10);
  const [questionType, setQuestionType] = useState<string>('');
  const [randomizeOrder, setRandomizeOrder] = useState<boolean>(false);
  const [showExplanations, setShowExplanations] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  // Get note context if coming from a note
  const note = noteId ? getNote(noteId) : null;
  
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  // Auto-select notebook if coming from a note
  useEffect(() => {
    if (note && note.notebookId) {
      setSelectedNotebook(note.notebookId);
    }
  }, [note]);
  
  // Get available chapters/topics based on selected notebook
  const getAvailableTopics = () => {
    if (!selectedNotebook) return [];
    
    const notebook = notebooks.find(nb => nb.id === selectedNotebook);
    if (!notebook) return [];
    
    return notebook.chapters || [];
  };
  
  const availableTopics = getAvailableTopics();
  
  // Handle topic selection
  const handleTopicToggle = (topicId: string) => {
    setSelectedTopics(prev => 
      prev.includes(topicId) 
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };
  
  // Form validation
  const isFormValid = () => {
    if (!selectedNotebook) return false;
    if (selectedTopics.length === 0) return false;
    if (numberOfQuestions < 1 || numberOfQuestions > 50) return false;
    if (!questionType) return false;
    return true;
  };
  
  const handleStartQuiz = () => {
    if (!isFormValid()) {
      setErrorMessage('Please select at least one topic and configure all settings');
      return;
    }
    
    // Clear error and navigate to quiz
    setErrorMessage('');
    
    // TODO: Navigate to actual quiz page with parameters
    const params = new URLSearchParams({
      notebook: selectedNotebook,
      topics: selectedTopics.join(','),
      questions: numberOfQuestions.toString(),
      type: questionType,
      randomize: randomizeOrder.toString(),
      explanations: showExplanations.toString()
    });
    
    router.push(`/ai/quiz/start?${params.toString()}`);
  };
  
  const handleBackNavigation = () => {
    if (fromAITools) {
      router.push('/ai-tools');
    } else {
      router.push(`/notes/${noteId}`);
    }
  };
  
  if (loading || !user) return null;
  
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
        <button className="p-2" onClick={handleBackNavigation}>
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Quiz Setup</h1>
        <button className="p-2" onClick={handleBackNavigation}>
          <i className="fa-solid fa-times text-neutral-600 text-lg"></i>
        </button>
      </header>

      {/* Main Content */}
      <div className="px-4 py-6 space-y-6">
        
        {/* Notebook Selection (only show if coming from AI Tools) */}
        {fromAITools && (
          <div className="space-y-3">
            <label className="block text-base text-neutral-900">Select Notebook</label>
            <div className="relative">
              <select 
                value={selectedNotebook}
                onChange={(e) => {
                  setSelectedNotebook(e.target.value);
                  setSelectedTopics([]); // Reset topics when notebook changes
                }}
                className="w-full px-3 py-3 border border-neutral-300 rounded-lg text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent appearance-none"
              >
                <option value="">Choose a notebook...</option>
                {notebooks.map((notebook) => (
                  <option key={notebook.id} value={notebook.id}>
                    {notebook.title}
                  </option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm pointer-events-none"></i>
            </div>
          </div>
        )}
        
        {/* Chapters/Topics Section */}
        {selectedNotebook && (
          <div className="space-y-4">
            <h2 className="text-base text-neutral-900">Select Topics to Study</h2>
            <div className="space-y-3">
              {availableTopics.length > 0 ? (
                availableTopics.map((chapter) => (
                  <label key={chapter.id} className="flex items-center space-x-3 p-3 border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-50">
                    <input 
                      type="checkbox" 
                      checked={selectedTopics.includes(chapter.id)}
                      onChange={() => handleTopicToggle(chapter.id)}
                      className="w-4 h-4 text-neutral-900 border-neutral-300 rounded focus:ring-neutral-900"
                    />
                    <span className="text-sm text-neutral-700">{chapter.title}</span>
                  </label>
                ))
              ) : (
                <div className="text-center py-8 text-neutral-500">
                  <i className="fa-solid fa-folder-open text-2xl mb-2"></i>
                  <p className="text-sm">No chapters found in this notebook</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Number of Questions */}
        <div className="space-y-3">
          <label className="block text-base text-neutral-900">Number of Questions</label>
          <div className="relative">
            <input 
              type="number" 
              value={numberOfQuestions}
              onChange={(e) => setNumberOfQuestions(parseInt(e.target.value) || 10)}
              min="1" 
              max="50" 
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg text-sm placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-neutral-500">Choose between 1-50 questions</p>
        </div>

        {/* Question Type */}
        <div className="space-y-3">
          <label className="block text-base text-neutral-900">Question Type</label>
          <div className="relative">
            <select 
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value)}
              className="w-full px-3 py-3 border border-neutral-300 rounded-lg text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent appearance-none"
            >
              <option value="">Select question type</option>
              <option value="multiple-choice">Multiple Choice</option>
              <option value="short-answer">Short Answer</option>
              <option value="true-false">True/False</option>
              <option value="mix">Mixed Types</option>
            </select>
            <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm pointer-events-none"></i>
          </div>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-lg">
            <div className="flex items-center space-x-2">
              <i className="fa-solid fa-exclamation-triangle text-neutral-600 text-sm"></i>
              <span className="text-sm text-neutral-700">{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Start Quiz Button */}
        <div className="pt-6">
          <button 
            onClick={handleStartQuiz}
            disabled={!isFormValid()}
            className={`w-full py-3 px-4 rounded-lg text-base transition-colors ${
              isFormValid() 
                ? 'bg-neutral-900 text-white hover:bg-neutral-800' 
                : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
            }`}
          >
            Start Quiz
          </button>
        </div>

        {/* Advanced Options */}
        <div className="space-y-4 pt-4 border-t border-neutral-200">
          <h3 className="text-sm text-neutral-900">Advanced Options</h3>
          <label className="flex items-center space-x-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={randomizeOrder}
              onChange={(e) => setRandomizeOrder(e.target.checked)}
              className="w-4 h-4 text-neutral-900 border-neutral-300 rounded focus:ring-neutral-900"
            />
            <span className="text-sm text-neutral-700">Randomize question order</span>
          </label>
          <label className="flex items-center space-x-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={showExplanations}
              onChange={(e) => setShowExplanations(e.target.checked)}
              className="w-4 h-4 text-neutral-900 border-neutral-300 rounded focus:ring-neutral-900"
            />
            <span className="text-sm text-neutral-700">Show explanations after each question</span>
          </label>
        </div>

      </div>
    </div>
  );
}

export default function QuizSetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-2"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    }>
      <QuizSetupContent />
    </Suspense>
  );
}