'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-black">[Your App Name]</h1>
            <div className="flex gap-2">
              {user.role === 'admin' && (
                <button
                  onClick={() => router.push('/admin')}
                  className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
                >
                  Admin Panel
                </button>
              )}
              <button
                onClick={logout}
                className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Welcome Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <h2 className="text-3xl font-bold text-black mb-4">
            🎉 Authentication is working!
          </h2>
          
          <p className="text-gray-600 mb-6">
            This is a temporary welcome page. After login, users are redirected here - but you may want them to land somewhere else (like /home or /onboarding).
          </p>

          <p className="text-gray-600 mb-6">
            The &quot;Admin Panel&quot; button above lets you manage users (only admin users will see it, not regular users). Keep the admin link somewhere appropriate.
          </p>

          <p className="text-gray-600 mb-6">
            The &quot;Logout&quot; button is essential - make sure to keep it easily accessible in your app&apos;s navigation, typically in the top-right corner where users expect it.
          </p>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-black mb-3">
              Ready to redirect to a different page?
            </h3>
            <p className="text-gray-700 mb-4">
              Ask Claude Code:
            </p>
            <div className="bg-white border border-gray-200 rounded p-4 font-mono text-sm text-gray-800">
              &quot;Delete the welcome page and update the auth flow to redirect to /[your-page-name] instead&quot;
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-2">What Claude Code will do:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
              <li>Delete this welcome page</li>
              <li>Update all login redirects to your new route</li>
              <li>Update logout redirects as needed</li>
            </ol>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              💡 <strong>Note:</strong> You&apos;re currently logged in as {user.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}