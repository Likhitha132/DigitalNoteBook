'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';
import { Suspense } from 'react';

interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'short-answer' | 'true-false';
  question: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface QuizAnswer {
  questionId: string;
  answer: string | string[];
  isCorrect?: boolean;
}

function QuizSessionContent() {
  const { user, loading } = useAuth();
  const { } = useNotebooks();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Quiz state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [quizMetadata, setQuizMetadata] = useState<{
    notebookTitle: string;
    selectedChapters: string[];
    totalQuestions: number;
    estimatedTime: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  
  // Get quiz parameters from URL
  const notebookId = searchParams.get('notebook');
  const topicIds = searchParams.get('topics')?.split(',') || [];
  const questionCount = parseInt(searchParams.get('questions') || '10');
  const questionType = searchParams.get('type') || 'multiple-choice';
  const randomizeOrder = searchParams.get('randomize') === 'true';
  // const showExplanations = searchParams.get('explanations') === 'true';

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Generate quiz questions when component mounts
  useEffect(() => {
    if (!user || !notebookId || topicIds.length === 0) return;
    
    generateQuizQuestions();
  }, [user, notebookId, topicIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const generateQuizQuestions = async () => {
    setIsLoadingQuestions(true);
    setErrorMessage('');
    
    try {
      const response = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notebookId,
          chapterIds: topicIds,
          questionCount,
          questionType,
          difficulty: 'medium'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate quiz questions');
      }

      const data = await response.json();
      let generatedQuestions = data.questions;
      
      // Randomize question order if requested
      if (randomizeOrder) {
        generatedQuestions = [...generatedQuestions].sort(() => Math.random() - 0.5);
      }
      
      setQuestions(generatedQuestions);
      setQuizMetadata({
        notebookTitle: data.notebookTitle,
        selectedChapters: data.selectedChapters,
        totalQuestions: data.totalQuestions,
        estimatedTime: data.estimatedTime
      });
      
      // Initialize answers array
      setAnswers(generatedQuestions.map((q: QuizQuestion) => ({
        questionId: q.id,
        answer: q.type === 'multiple-choice' ? '' : q.type === 'true-false' ? '' : '',
        isCorrect: undefined
      })));
      
    } catch (error) {
      console.error('Error generating quiz:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to generate quiz questions');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string | string[]) => {
    setAnswers(prev => 
      prev.map(a => 
        a.questionId === questionId 
          ? { ...a, answer }
          : a
      )
    );
  };

  const getCurrentAnswer = (questionId: string) => {
    return answers.find(a => a.questionId === questionId)?.answer || '';
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = () => {
    // Check if there are unanswered questions
    const unansweredCount = answers.filter(a => 
      !a.answer || (Array.isArray(a.answer) && a.answer.length === 0)
    ).length;
    
    if (unansweredCount > 0) {
      setShowSubmitModal(true);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = () => {
    // Calculate results
    const correctAnswers = answers.filter(answer => {
      const question = questions.find(q => q.id === answer.questionId);
      return question && answer.answer === question.correctAnswer;
    }).length;
    
    const results = {
      quizResults: {
        totalQuestions: questions.length,
        correctAnswers,
        incorrectAnswers: questions.length - correctAnswers,
        score: Math.round((correctAnswers / questions.length) * 100),
        timeTaken: 0, // TODO: Track actual time taken
        notebookTitle: quizMetadata?.notebookTitle || 'Unknown',
        topicsStudied: quizMetadata?.selectedChapters || [],
        difficulty: 'medium'
      },
      questions: questions.map(q => {
        const userAnswer = answers.find(a => a.questionId === q.id);
        return {
          id: q.id,
          question: q.question,
          type: q.type,
          options: q.options,
          userAnswer: userAnswer?.answer || '',
          correctAnswer: q.correctAnswer,
          isCorrect: userAnswer?.answer === q.correctAnswer,
          explanation: q.explanation || 'No explanation available',
          topic: quizMetadata?.selectedChapters?.[0] || 'General',
          keyTakeaways: []
        };
      })
    };
    
    // Navigate to complete page with data
    const resultsParams = new URLSearchParams({
      results: JSON.stringify(results),
      notebook: notebookId || '',
      topics: topicIds.join(','),
      questions: questionCount.toString(),
      type: questionType
    });
    
    router.push(`/ai/quiz/complete?${resultsParams.toString()}`);
  };

  const handleBackNavigation = () => {
    router.push('/ai/quiz/setup');
  };

  const progressPercentage = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  if (loading || !user) return null;

  if (isLoadingQuestions) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900 mx-auto mb-4"></div>
          <h2 className="text-lg text-neutral-900 mb-2">Generating Quiz Questions</h2>
          <p className="text-neutral-600">Creating personalized questions from your study material...</p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-exclamation-triangle text-red-600 text-2xl"></i>
          </div>
          <h2 className="text-lg text-neutral-900 mb-2">Quiz Generation Failed</h2>
          <p className="text-neutral-600 mb-6">{errorMessage}</p>
          <button 
            onClick={handleBackNavigation}
            className="bg-neutral-900 text-white px-6 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Back to Setup
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-16 h-16 bg-neutral-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-question text-neutral-600 text-2xl"></i>
          </div>
          <h2 className="text-lg text-neutral-900 mb-2">No Questions Generated</h2>
          <p className="text-neutral-600 mb-6">Unable to generate quiz questions from the selected content.</p>
          <button 
            onClick={handleBackNavigation}
            className="bg-neutral-900 text-white px-6 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Back to Setup
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = getCurrentAnswer(currentQuestion.id);

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3 sticky top-0 z-50">
        <div className="flex items-center justify-between mb-3">
          <button className="p-2 -ml-2" onClick={handleBackNavigation}>
            <i className="fa-solid fa-arrow-left text-neutral-700 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Quiz</h1>
          <button className="p-2 -mr-2" onClick={handleBackNavigation}>
            <i className="fa-solid fa-xmark text-neutral-700 text-lg"></i>
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-neutral-200 rounded-full h-2">
          <div 
            className="bg-neutral-800 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <p className="text-xs text-neutral-600 mt-1">
          Question {currentQuestionIndex + 1} of {questions.length}
        </p>
      </header>

      {/* Quiz Content */}
      <div className="px-4 pb-24">
        <div className="py-6">
          <h3 className="text-base text-neutral-900 mb-4">
            {currentQuestionIndex + 1}. {currentQuestion.question}
          </h3>
          
          {/* Multiple Choice */}
          {currentQuestion.type === 'multiple-choice' && currentQuestion.options && (
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <label 
                  key={index}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    currentAnswer === option 
                      ? 'border-neutral-900 bg-neutral-50' 
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <input 
                    type="radio" 
                    name={currentQuestion.id}
                    value={option}
                    checked={currentAnswer === option}
                    onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                    className="mr-3"
                  />
                  <span className="text-neutral-700">{option}</span>
                </label>
              ))}
            </div>
          )}

          {/* True/False */}
          {currentQuestion.type === 'true-false' && (
            <div className="space-y-3">
              <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                currentAnswer === 'True' 
                  ? 'border-neutral-900 bg-neutral-50' 
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}>
                <input 
                  type="radio" 
                  name={currentQuestion.id}
                  value="True"
                  checked={currentAnswer === 'True'}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  className="mr-3"
                />
                <span className="text-neutral-700">True</span>
              </label>
              <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                currentAnswer === 'False' 
                  ? 'border-neutral-900 bg-neutral-50' 
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}>
                <input 
                  type="radio" 
                  name={currentQuestion.id}
                  value="False"
                  checked={currentAnswer === 'False'}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  className="mr-3"
                />
                <span className="text-neutral-700">False</span>
              </label>
            </div>
          )}

          {/* Short Answer */}
          {currentQuestion.type === 'short-answer' && (
            <textarea 
              value={currentAnswer as string}
              onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
              className="w-full p-3 border border-neutral-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent" 
              rows={3} 
              placeholder="Type your answer here..."
            />
          )}
        </div>
      </div>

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
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                  index === currentQuestionIndex
                    ? 'bg-neutral-900 text-white'
                    : answers[index]?.answer && answers[index].answer !== ''
                    ? 'bg-neutral-300 text-neutral-700'
                    : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          
          {currentQuestionIndex === questions.length - 1 ? (
            <button 
              onClick={handleSubmitQuiz}
              className="bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Submit Quiz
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

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <div className="text-center mb-4">
              <i className="fa-solid fa-triangle-exclamation text-neutral-600 text-3xl mb-3"></i>
              <h3 className="text-lg text-neutral-900 mb-2">Incomplete Quiz</h3>
              <p className="text-neutral-600">Some questions are unanswered. Submit anyway?</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-2 px-4 border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setShowSubmitModal(false);
                  submitQuiz();
                }}
                className="flex-1 py-2 px-4 bg-neutral-800 text-white rounded-lg hover:bg-neutral-900 transition-colors"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuizSessionPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-2"></div>
          <p className="text-neutral-600">Loading quiz...</p>
        </div>
      </div>
    }>
      <QuizSessionContent />
    </Suspense>
  );
}