'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { Suspense } from 'react';

// Mock quiz data for demonstration (same as complete page)
const mockQuizData = {
  quizResults: {
    totalQuestions: 12,
    correctAnswers: 7,
    incorrectAnswers: 5,
    score: 58,
    timeTaken: 8,
    notebookTitle: 'Biology Fundamentals',
    topicsStudied: ['Cell Structure', 'Genetics', 'Evolution'],
    difficulty: 'medium'
  },
  questions: [
    {
      id: 'q1',
      question: 'What is the primary function of mitochondria in a cell?',
      type: 'multiple-choice',
      options: ['Protein synthesis', 'Energy production', 'DNA storage', 'Waste removal'],
      userAnswer: 'Energy production',
      correctAnswer: 'Energy production',
      isCorrect: true,
      explanation: 'Mitochondria are known as the powerhouse of the cell, converting glucose and oxygen into ATP energy through cellular respiration.',
      topic: 'Cell Structure',
      keyTakeaways: [
        'Mitochondria are called the "powerhouse of the cell"',
        'They convert glucose into ATP energy',
        'Cellular respiration occurs in mitochondria',
        'They have a double membrane structure'
      ]
    },
    {
      id: 'q2',
      question: 'Which process involves the division of genetic material to create reproductive cells?',
      type: 'multiple-choice',
      options: ['Mitosis', 'Meiosis', 'Binary fission', 'Cytokinesis'],
      userAnswer: 'Mitosis',
      correctAnswer: 'Meiosis',
      isCorrect: false,
      explanation: 'Meiosis is the process that creates gametes (sex cells) with half the genetic material. Mitosis creates identical diploid cells for growth and repair.',
      topic: 'Genetics',
      keyTakeaways: [
        'Meiosis creates gametes (sex cells)',
        'Reduces chromosome number by half',
        'Mitosis creates identical diploid cells',
        'Meiosis introduces genetic variation'
      ]
    },
    {
      id: 'q3',
      question: 'What is natural selection?',
      type: 'short-answer',
      userAnswer: 'Survival of the fittest organisms',
      correctAnswer: 'The process where organisms with favorable traits survive and reproduce more successfully',
      isCorrect: true,
      explanation: 'Natural selection is the mechanism of evolution where organisms with traits better suited to their environment tend to survive and reproduce more successfully.',
      topic: 'Evolution',
      keyTakeaways: [
        'Organisms with favorable traits survive better',
        'Successful traits are passed to offspring',
        'Environment determines which traits are favorable',
        'Natural selection drives evolutionary change'
      ]
    },
    {
      id: 'q4',
      question: 'What is the structure of DNA?',
      type: 'multiple-choice',
      options: ['Single helix', 'Double helix', 'Triple helix', 'Branched chain'],
      userAnswer: 'Single helix',
      correctAnswer: 'Double helix',
      isCorrect: false,
      explanation: 'DNA has a double helix structure with two complementary strands connected by hydrogen bonds between base pairs.',
      topic: 'Genetics',
      keyTakeaways: [
        'DNA has a double helix structure',
        'Two complementary strands twist around each other',
        'Base pairs are connected by hydrogen bonds',
        'Structure discovered by Watson and Crick'
      ]
    },
    {
      id: 'q5',
      question: 'Photosynthesis converts light energy into what form of energy?',
      type: 'multiple-choice',
      options: ['Heat energy', 'Chemical energy', 'Electrical energy', 'Kinetic energy'],
      userAnswer: 'Chemical energy',
      correctAnswer: 'Chemical energy',
      isCorrect: true,
      explanation: 'Photosynthesis converts light energy into chemical energy stored in glucose molecules, which plants use for growth and metabolism.',
      topic: 'Cell Structure',
      keyTakeaways: [
        'Photosynthesis occurs in chloroplasts',
        'Light energy is converted to chemical energy',
        'Glucose is the primary product',
        'Oxygen is released as a byproduct'
      ]
    }
  ]
};

function QuizReviewContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [quizData, setQuizData] = useState(mockQuizData);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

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

  const handleBackToResults = () => {
    router.push('/ai/quiz/complete');
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizData.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleQuestionJump = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  if (loading || !user) return null;

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const isMultipleChoice = currentQuestion.type === 'multiple-choice';
  const isShortAnswer = currentQuestion.type === 'short-answer';

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-4 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <button 
            onClick={handleBackToResults}
            className="p-2"
          >
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <div className="text-center flex-1">
            <h1 className="text-lg text-neutral-900">Question #{currentQuestionIndex + 1}</h1>
            <p className="text-sm text-neutral-600 mt-1">{currentQuestion.topic}</p>
          </div>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 space-y-6">
        {/* Question Section */}
        <section className="bg-white">
          <div className="mb-6">
            <h2 className="text-base text-neutral-900 mb-4 leading-relaxed">
              {currentQuestion.question}
            </h2>
            
            {/* Multiple Choice Answers */}
            {isMultipleChoice && currentQuestion.options && (
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isUserAnswer = option === currentQuestion.userAnswer;
                  const isCorrectAnswer = option === currentQuestion.correctAnswer;
                  const isWrongUserAnswer = isUserAnswer && !currentQuestion.isCorrect;
                  
                  return (
                    <div 
                      key={index}
                      className={`rounded-lg p-4 border-2 ${
                        isCorrectAnswer 
                          ? 'border-green-500 bg-green-50' 
                          : isWrongUserAnswer 
                          ? 'border-red-500 bg-red-50' 
                          : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-900">{option}</span>
                        {isCorrectAnswer && (
                          <i className="fa-solid fa-check text-green-600"></i>
                        )}
                        {isWrongUserAnswer && (
                          <i className="fa-solid fa-times text-red-600"></i>
                        )}
                      </div>
                      {isUserAnswer && (
                        <p className="text-xs text-neutral-600 mt-1">
                          {isCorrectAnswer ? 'Your answer (Correct)' : 'Your answer (Incorrect)'}
                        </p>
                      )}
                      {isCorrectAnswer && !isUserAnswer && (
                        <p className="text-xs text-green-600 mt-1">Correct answer</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Short Answer */}
            {isShortAnswer && (
              <div className="space-y-3">
                <div className={`rounded-lg p-4 border-2 ${
                  currentQuestion.isCorrect 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-red-500 bg-red-50'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-neutral-600">Your answer:</span>
                    {currentQuestion.isCorrect ? (
                      <i className="fa-solid fa-check text-green-600"></i>
                    ) : (
                      <i className="fa-solid fa-times text-red-600"></i>
                    )}
                  </div>
                  <p className="text-neutral-900">{currentQuestion.userAnswer}</p>
                </div>
                
                {!currentQuestion.isCorrect && (
                  <div className="rounded-lg p-4 border-2 border-green-500 bg-green-50">
                    <p className="text-sm text-green-600 mb-2">Correct answer:</p>
                    <p className="text-neutral-900">{currentQuestion.correctAnswer}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Explanation Section */}
        <section className="bg-neutral-50 rounded-lg p-4">
          <h3 className="text-sm text-neutral-900 mb-3 flex items-center">
            <i className="fa-solid fa-lightbulb text-neutral-600 mr-2"></i>
            Explanation
          </h3>
          <p className="text-sm text-neutral-700 leading-relaxed">
            {currentQuestion.explanation}
          </p>
        </section>

        {/* Key Takeaways Section */}
        <section className="bg-white border border-neutral-200 rounded-lg p-4">
          <h3 className="text-sm text-neutral-900 mb-3 flex items-center">
            <i className="fa-solid fa-key text-neutral-600 mr-2"></i>
            Key Takeaways
          </h3>
          <ul className="space-y-2">
            {currentQuestion.keyTakeaways.map((takeaway, index) => (
              <li key={index} className="flex items-start text-sm text-neutral-700">
                <i className="fa-solid fa-circle text-neutral-400 text-xs mt-1.5 mr-3"></i>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {/* Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4">
        <div className="flex items-center justify-between">
          <button 
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className={`px-4 py-2 rounded-lg transition-colors ${
              currentQuestionIndex === 0
                ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            Previous
          </button>
          
          <div className="flex items-center space-x-2">
            {quizData.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => handleQuestionJump(index)}
                className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                  index === currentQuestionIndex
                    ? 'bg-neutral-900 text-white'
                    : quizData.questions[index].isCorrect
                    ? 'bg-green-200 text-green-800'
                    : 'bg-red-200 text-red-800'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          
          {currentQuestionIndex === quizData.questions.length - 1 ? (
            <button 
              onClick={handleBackToResults}
              className="bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Back to Results
            </button>
          ) : (
            <button 
              onClick={handleNextQuestion}
              className="bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuizReviewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-2"></div>
          <p className="text-neutral-600">Loading review...</p>
        </div>
      </div>
    }>
      <QuizReviewContent />
    </Suspense>
  );
}