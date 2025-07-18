'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';
import { Suspense } from 'react';

// Mock quiz data for demonstration
const mockQuizData = {
  quizResults: {
    totalQuestions: 12,
    correctAnswers: 7,
    incorrectAnswers: 5,
    score: 58, // percentage
    timeTaken: 8, // minutes
    notebookTitle: 'Biology Fundamentals',
    topicsStudied: ['Cell Structure', 'Genetics', 'Evolution'],
    difficulty: 'medium'
  },
  questions: [
    {
      id: 'q1',
      question: 'What is the primary function of mitochondria?',
      userAnswer: 'Energy production',
      correctAnswer: 'Energy production',
      isCorrect: true,
      explanation: 'Mitochondria are known as the powerhouse of the cell, converting glucose into ATP energy.',
      topic: 'Cell Structure'
    },
    {
      id: 'q2',
      question: 'Which process involves the division of genetic material?',
      userAnswer: 'Mitosis',
      correctAnswer: 'Meiosis',
      isCorrect: false,
      explanation: 'Meiosis is the process that creates gametes with half the genetic material.',
      topic: 'Genetics'
    },
    {
      id: 'q3',
      question: 'What is natural selection?',
      userAnswer: 'Survival of the fittest organisms',
      correctAnswer: 'Survival of the fittest organisms',
      isCorrect: true,
      explanation: 'Natural selection is the process where organisms with favorable traits survive and reproduce.',
      topic: 'Evolution'
    },
    {
      id: 'q4',
      question: 'What is the structure of DNA?',
      userAnswer: 'Single helix',
      correctAnswer: 'Double helix',
      isCorrect: false,
      explanation: 'DNA has a double helix structure with two complementary strands.',
      topic: 'Genetics'
    },
    {
      id: 'q5',
      question: 'What is photosynthesis?',
      userAnswer: 'Plants making food from sunlight',
      correctAnswer: 'Plants making food from sunlight',
      isCorrect: true,
      explanation: 'Photosynthesis is the process by which plants convert light energy into chemical energy.',
      topic: 'Cell Structure'
    }
  ]
};

function QuizCompleteContent() {
  const { user, loading } = useAuth();
  const { } = useNotebooks();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [quizData, setQuizData] = useState(mockQuizData);
  
  // Get quiz parameters for retry functionality
  const notebookId = searchParams.get('notebook');
  const topicIds = searchParams.get('topics');
  const questionCount = searchParams.get('questions');
  const questionType = searchParams.get('type');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Load actual quiz data if provided via URL params
  useEffect(() => {
    const resultsData = searchParams.get('results');
    if (resultsData) {
      try {
        const parsedResults = JSON.parse(resultsData);
        setQuizData(parsedResults);
      } catch (error) {
        console.error('Error parsing quiz results:', error);
        // Keep mock data as fallback
      }
    }
  }, [searchParams]);

  const handleRetryQuiz = () => {
    // Navigate back to quiz setup with same parameters
    const params = new URLSearchParams();
    if (notebookId) params.set('notebook', notebookId);
    if (topicIds) params.set('topics', topicIds);
    if (questionCount) params.set('questions', questionCount);
    if (questionType) params.set('type', questionType);
    
    router.push(`/ai/quiz/setup?${params.toString()}`);
  };

  const handleReturnToNotebook = () => {
    if (notebookId) {
      router.push(`/notebooks/${notebookId}`);
    } else {
      router.push('/dashboard');
    }
  };

  const handleReviewAnswers = () => {
    // Navigate to review page with quiz data
    const reviewParams = new URLSearchParams({
      results: JSON.stringify(quizData)
    });
    router.push(`/ai/quiz/review?${reviewParams.toString()}`);
  };

  if (loading || !user) return null;

  const { quizResults, questions } = quizData;
  const incorrectQuestions = questions.filter(q => !q.isCorrect);
  const topicsToReview = [...new Set(incorrectQuestions.map(q => q.topic))];

  // Calculate performance message
  const getPerformanceMessage = () => {
    if (quizResults.score >= 80) return "Excellent work! You've mastered this material.";
    if (quizResults.score >= 60) return "Good progress! Keep studying to improve.";
    return "Keep practicing! Review the topics below to strengthen your understanding.";
  };

  const getScoreColor = () => {
    if (quizResults.score >= 80) return "text-green-600";
    if (quizResults.score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => router.push('/ai-tools')}
            className="p-2"
          >
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Quiz Complete</h1>
          <div className="w-8"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-8">
        {/* Completion Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-neutral-800 rounded-full flex items-center justify-center">
            <i className="fa-solid fa-check text-white text-3xl"></i>
          </div>
        </div>

        {/* Results Summary */}
        <div className="text-center mb-8">
          <h2 className="text-2xl text-neutral-900 mb-2">
            You scored {quizResults.correctAnswers} out of {quizResults.totalQuestions}!
          </h2>
          <p className={`text-lg font-medium mb-2 ${getScoreColor()}`}>
            {quizResults.score}% ({quizResults.correctAnswers} correct)
          </p>
          <p className="text-neutral-600">{getPerformanceMessage()}</p>
        </div>

        {/* Breakdown Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
            <div className="text-2xl text-green-800 mb-1">{quizResults.correctAnswers}</div>
            <div className="text-sm text-green-600">Correct</div>
          </div>
          <div className="bg-red-50 rounded-lg p-4 text-center border border-red-200">
            <div className="text-2xl text-red-800 mb-1">{quizResults.incorrectAnswers}</div>
            <div className="text-sm text-red-600">Incorrect</div>
          </div>
        </div>

        {/* Quiz Info */}
        <div className="bg-neutral-50 rounded-lg p-4 mb-8">
          <h3 className="text-sm text-neutral-900 mb-3">Quiz Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Notebook:</span>
              <span className="text-neutral-900">{quizResults.notebookTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Topics:</span>
              <span className="text-neutral-900">{quizResults.topicsStudied.join(', ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Questions:</span>
              <span className="text-neutral-900">{quizResults.totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Time:</span>
              <span className="text-neutral-900">{quizResults.timeTaken} min</span>
            </div>
          </div>
        </div>

        {/* Topics to Review */}
        {topicsToReview.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg text-neutral-900 mb-4">Topics to review:</h3>
            <div className="space-y-2">
              {topicsToReview.map((topic, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-neutral-400 rounded-full"></div>
                  <span className="text-neutral-700">{topic}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Encouraging Message */}
        <div className="text-center mb-8">
          <p className="text-lg text-neutral-700">
            {quizResults.score >= 80 ? 
              "Outstanding! You've demonstrated strong mastery of the material." :
              quizResults.score >= 60 ?
              "Great job! You're making solid progress." :
              "Keep going! Every quiz helps you learn and improve."
            }
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button 
            onClick={handleReviewAnswers}
            className="w-full bg-neutral-900 text-white py-3 px-4 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Review Answers
          </button>
          <button 
            onClick={handleRetryQuiz}
            className="w-full bg-white text-neutral-900 py-3 px-4 rounded-lg border border-neutral-300 hover:bg-neutral-50 transition-colors"
          >
            Retry Quiz
          </button>
          <button 
            onClick={handleReturnToNotebook}
            className="w-full bg-white text-neutral-900 py-3 px-4 rounded-lg border border-neutral-300 hover:bg-neutral-50 transition-colors"
          >
            Return to Notebook
          </button>
        </div>
      </main>
    </div>
  );
}

export default function QuizCompletePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-2"></div>
          <p className="text-neutral-600">Loading results...</p>
        </div>
      </div>
    }>
      <QuizCompleteContent />
    </Suspense>
  );
}