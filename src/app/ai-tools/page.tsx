'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';

export default function AIToolsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <button className="p-2" onClick={() => router.push('/dashboard')}>
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">AI Tools</h1>
          <div className="w-8"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        <div className="space-y-4">
          
          {/* Demo Quiz Complete Link */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h3 className="text-sm text-blue-900 mb-2">Demo Quiz Screens</h3>
            <div className="flex space-x-2">
              <button 
                onClick={() => router.push('/ai/quiz/complete')}
                className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
              >
                Quiz Complete
              </button>
              <button 
                onClick={() => router.push('/ai/quiz/review')}
                className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
              >
                Quiz Review
              </button>
            </div>
          </div>
          
          {/* Flashcards Box */}
          <div 
            className="bg-white border border-neutral-200 rounded-lg p-6 shadow-sm active:bg-neutral-50 transition-colors cursor-pointer"
            onClick={() => router.push('/ai/flashcards/setup')}
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center">
                  <i className="fa-solid fa-layer-group text-neutral-600 text-xl"></i>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg text-neutral-900 mb-2">Flashcards</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">Practice key terms as digital flashcards.</p>
              </div>
              <div className="flex-shrink-0">
                <i className="fa-solid fa-chevron-right text-neutral-400 text-sm"></i>
              </div>
            </div>
          </div>

          {/* Summary Box */}
          <div 
            className="bg-white border border-neutral-200 rounded-lg p-6 shadow-sm active:bg-neutral-50 transition-colors cursor-pointer"
            onClick={() => router.push('/ai/summary/setup')}
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center">
                  <i className="fa-solid fa-lightbulb text-neutral-600 text-xl"></i>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg text-neutral-900 mb-2">Summary</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">Get AI-written summaries and core concepts.</p>
              </div>
              <div className="flex-shrink-0">
                <i className="fa-solid fa-chevron-right text-neutral-400 text-sm"></i>
              </div>
            </div>
          </div>

          {/* Quiz Box */}
          <div 
            className="bg-white border border-neutral-200 rounded-lg p-6 shadow-sm active:bg-neutral-50 transition-colors cursor-pointer"
            onClick={() => router.push('/ai/quiz/setup')}
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center">
                  <i className="fa-solid fa-clipboard-question text-neutral-600 text-xl"></i>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg text-neutral-900 mb-2">Quiz</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">Take custom quizzes to test your understanding.</p>
              </div>
              <div className="flex-shrink-0">
                <i className="fa-solid fa-chevron-right text-neutral-400 text-sm"></i>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}