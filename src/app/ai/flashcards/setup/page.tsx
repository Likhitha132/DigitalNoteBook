'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';

export default function FlashcardsSetupPage() {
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
          <button className="p-2" onClick={() => router.push('/ai-tools')}>
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Flashcards Setup</h1>
          <div className="w-8"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-neutral-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-layer-group text-neutral-600 text-2xl"></i>
          </div>
          <h2 className="text-xl text-neutral-900 mb-2">Flashcards Setup</h2>
          <p className="text-neutral-600 mb-8">Configure your flashcards settings and preferences.</p>
          
          <div className="bg-neutral-50 rounded-lg p-8 max-w-md mx-auto">
            <p className="text-neutral-500 text-sm">Flashcards setup page coming soon...</p>
          </div>
        </div>
      </main>
    </div>
  );
}