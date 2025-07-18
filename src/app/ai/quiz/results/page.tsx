'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { Suspense } from 'react';

interface QuizResults {
  answers: unknown[];
  questions: unknown[];
  quizMetadata: unknown;
  completedAt: string;
  timeTaken: number;
}

function QuizResultsContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [results, setResults] = useState<QuizResults | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const dataParam = searchParams.get('data');
    if (dataParam) {
      try {
        const parsedResults = JSON.parse(dataParam);
        setResults(parsedResults);
      } catch (error) {
        console.error('Error parsing quiz results:', error);
        router.push('/ai/quiz/setup');
      }
    } else {
      router.push('/ai/quiz/setup');
    }
  }, [searchParams, router]);

  if (loading || !user) return null;

  if (!results) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-2"></div>
          <p className="text-neutral-600">Loading results...</p>
        </div>
      </div>
    );
  }

  const totalQuestions = results.questions.length;
  const answeredQuestions = results.answers.filter(a => a.answer && a.answer !== '').length;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <button className="p-2" onClick={() => router.push('/ai-tools')}>
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Quiz Results</h1>
          <div className="w-8"></div>
        </div>
      </header>

      {/* Results Content */}
      <main className="px-4 py-6">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-check text-green-600 text-2xl"></i>
          </div>
          <h2 className="text-xl text-neutral-900 mb-2">Quiz Completed!</h2>
          <p className="text-neutral-600">
            You answered {answeredQuestions} out of {totalQuestions} questions
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="bg-neutral-50 rounded-lg p-4">
            <h3 className="text-sm text-neutral-900 mb-2">Quiz Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Notebook:</span>
                <span className="text-neutral-900">{results.quizMetadata?.notebookTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Questions:</span>
                <span className="text-neutral-900">{totalQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Completed:</span>
                <span className="text-neutral-900">{answeredQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Date:</span>
                <span className="text-neutral-900">
                  {new Date(results.completedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm text-blue-900 mb-2">
              <i className="fa-solid fa-info-circle mr-2"></i>
              Next Steps
            </h3>
            <p className="text-sm text-blue-800">
              Review your answers and explanations to reinforce your learning. 
              Consider retaking the quiz or creating flashcards for topics you found challenging.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => router.push('/ai/quiz/setup')}
            className="w-full bg-neutral-900 text-white py-3 px-4 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Take Another Quiz
          </button>
          <button 
            onClick={() => router.push('/ai/flashcards/setup')}
            className="w-full bg-neutral-100 text-neutral-900 py-3 px-4 rounded-lg hover:bg-neutral-200 transition-colors"
          >
            Create Flashcards
          </button>
          <button 
            onClick={() => router.push('/ai-tools')}
            className="w-full bg-neutral-100 text-neutral-900 py-3 px-4 rounded-lg hover:bg-neutral-200 transition-colors"
          >
            Back to AI Tools
          </button>
        </div>
      </main>
    </div>
  );
}

export default function QuizResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-2"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    }>
      <QuizResultsContent />
    </Suspense>
  );
}