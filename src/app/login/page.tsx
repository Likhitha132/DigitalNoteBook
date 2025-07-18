'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';

function LoginPageContent() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [userEmail, setUserEmail] = useState('');
  const router = useRouter();
  const { user, checkSession } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  // Don't render login form if user is already logged in
  if (user) {
    return null;
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        console.log('Success message:', data.message); // Debug log
        setMessage(data.message);
        setUserEmail(data.email);
        setStep('otp');
        setEmail('');
      } else {
        console.log('Error message:', data.error); // Debug log
        setMessage(data.error || 'Something went wrong');
      }
    } catch {
      setMessage('Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, token: otp }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Login successful! Redirecting...');
        await checkSession();
        router.push('/dashboard');
      } else {
        setMessage(data.error || 'Verification failed');
        setOtp('');
      }
    } catch {
      setMessage('Failed to verify code');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep('email');
    setOtp('');
    setMessage('');
    setUserEmail('');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-black">[Your App Name]</h1>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 text-gray-700 font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all"
            >
              Back to Home
            </button>
          </div>
        </div>
      </nav>

      {/* Login Form */}
      <div className="max-w-md mx-auto px-6 py-12">
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          {step === 'email' ? (
            <>
              <h2 className="text-3xl font-bold text-black mb-2">Sign In</h2>
              
              <div className="p-4 bg-gray-50 rounded-lg mb-8">
                <h3 className="font-semibold text-black mb-2 flex items-center">
                  <span className="mr-2">🔐</span> Secure, passwordless login
                </h3>
                <p className="text-sm text-gray-600">
                  We&apos;ll send a 6-digit verification code to your email. Enter the code to sign in.
                </p>
              </div>

              <form className="space-y-4" onSubmit={handleEmailSubmit}>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                    placeholder="you@example.com"
                  />
                </div>

                {message && (
                  <div className={`p-3 rounded text-sm ${
                    (() => {
                      const shouldBeGreen = message.includes('receive a 6-digit verification code');
                      console.log('Message check:', {
                        message,
                        searchText: 'receive a 6-digit verification code',
                        shouldBeGreen,
                        messageLength: message.length
                      });
                      return shouldBeGreen
                        ? 'bg-green-50 text-green-800' 
                        : 'bg-red-50 text-red-800';
                    })()
                  }`}>
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-black text-white rounded hover:bg-gray-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Sending...' : 'Send verification code'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center mb-6">
                <button
                  onClick={handleBackToEmail}
                  className="mr-4 p-2 text-gray-500 hover:text-gray-700"
                >
                  ←
                </button>
                <div>
                  <h2 className="text-lg font-semibold text-black">Enter verification code</h2>
                  <p className="text-sm text-gray-600">
                    We sent a 6-digit code to {userEmail}
                  </p>
                </div>
              </div>

              <form className="space-y-4" onSubmit={handleOtpSubmit}>
                <div>
                  <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                    Verification code
                  </label>
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="block w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-center text-2xl tracking-widest"
                    placeholder="123456"
                    autoComplete="one-time-code"
                  />
                </div>

                {message && (
                  <div className={`p-3 rounded text-sm ${
                    message.includes('successful') 
                      ? 'bg-green-50 text-green-800' 
                      : 'bg-red-50 text-red-800'
                  }`}>
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3 px-4 bg-black text-white rounded hover:bg-gray-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Verifying...' : 'Verify code'}
                </button>
              </form>

              <div className="mt-4 text-center">
                <button
                  onClick={handleBackToEmail}
                  className="text-sm text-gray-600 hover:text-gray-800"
                >
                  Didn&apos;t receive the code? Try again
                </button>
              </div>
            </>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              💡 <strong>Quick tip:</strong> Make sure you&apos;re using the email address that your admin added to the system
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}