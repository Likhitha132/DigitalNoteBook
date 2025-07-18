'use client';

import { useAuth } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  useEffect(() => {
    // Check for magic link tokens in the URL hash
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const access_token = hashParams.get('access_token');
    const refresh_token = hashParams.get('refresh_token');
    
    if (access_token && refresh_token) {
      // Redirect to login page which handles these tokens
      router.push('/login' + window.location.hash);
    } else {
      setIsCheckingAuth(false);
    }
  }, [router]);

  // Don't render anything while checking for auth tokens
  if (isCheckingAuth) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl sm:text-2xl font-bold text-black">[Your App Name]</h1>
            
            {/* Desktop Navigation */}
            <div className="hidden sm:flex space-x-4">
              {user ? (
                <>
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
                  >
                    Go to Dashboard
                  </button>
                  {user.role === 'admin' && (
                    <button
                      onClick={() => router.push('/admin')}
                      className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
                    >
                      Admin Panel
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={() => router.push('/login')}
                  className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition-all"
                >
                  Login
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="sm:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="sm:hidden mt-4 pb-3 space-y-2">
              {user ? (
                <>
                  <button
                    onClick={() => {
                      router.push('/dashboard');
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
                  >
                    Go to Dashboard
                  </button>
                  {user.role === 'admin' && (
                    <button
                      onClick={() => {
                        router.push('/admin');
                        setIsMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
                    >
                      Admin Panel
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={() => {
                    router.push('/login');
                    setIsMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 bg-black text-white rounded hover:bg-gray-800 transition-all"
                >
                  Login
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-24 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl tracking-tight font-bold text-black">
            [Your Headline Here]
          </h1>
          <p className="mt-4 sm:mt-6 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <button
              onClick={() => router.push('/login')}
              className="px-6 sm:px-8 py-3 sm:py-4 bg-black text-white rounded hover:bg-gray-800 text-base md:text-lg font-medium transition-all"
            >
              Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Features Section (Optional) */}
      <section id="features" className="py-12 sm:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-black mb-8 sm:mb-12">
            [Your Features Headline]
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white p-5 sm:p-6 rounded-lg shadow-sm">
              <h3 className="text-lg sm:text-xl font-semibold text-black mb-2 sm:mb-3">[Feature 1]</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation.
              </p>
            </div>
            <div className="bg-white p-5 sm:p-6 rounded-lg shadow-sm">
              <h3 className="text-lg sm:text-xl font-semibold text-black mb-2 sm:mb-3">[Feature 2]</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate.
              </p>
            </div>
            <div className="bg-white p-5 sm:p-6 rounded-lg shadow-sm">
              <h3 className="text-lg sm:text-xl font-semibold text-black mb-2 sm:mb-3">[Feature 3]</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Excepteur sint occaecat cupidatat non proident.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-center text-gray-500 text-xs sm:text-sm">
            © 2024 [Your App Name]. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}