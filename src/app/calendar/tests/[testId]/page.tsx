'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useTests, Test } from '@/lib/useTests';
import { useNotebooks, Notebook } from '@/lib/useNotebooks';

interface PageProps {
  params: Promise<{ testId: string }>;
}

export default function TestDetailPage({ params }: PageProps) {
  const { user, loading } = useAuth();
  const { getTest, deleteTest } = useTests();
  const { notebooks } = useNotebooks();
  const router = useRouter();
  const [testId, setTestId] = useState<string>('');
  const [test, setTest] = useState<Test | null>(null);
  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    params.then(resolvedParams => {
      setTestId(resolvedParams.testId);
      const foundTest = getTest(resolvedParams.testId);
      setTest(foundTest || null);
      
      if (foundTest) {
        const foundNotebook = notebooks.find(n => n.id === foundTest.subject);
        setNotebook(foundNotebook || null);
      }
    });
  }, [params, getTest, notebooks]);

  if (loading || !user) return null;

  if (!test) {
    return (
      <div className="w-full max-w-sm mx-auto bg-white min-h-screen">
        <header className="flex items-center justify-between p-4 border-b border-neutral-200">
          <button onClick={() => router.push('/calendar')} className="p-2">
            <i className="fa-solid fa-arrow-left text-neutral-600"></i>
          </button>
          <h1 className="text-lg text-neutral-900">Test Details</h1>
          <div className="w-8"></div>
        </header>
        <main className="p-6 text-center">
          <div className="mb-4">
            <i className="fa-solid fa-exclamation-triangle text-4xl text-neutral-300"></i>
          </div>
          <h2 className="text-lg text-neutral-900 mb-2">Test Not Found</h2>
          <p className="text-neutral-500 text-sm mb-4">
            The test you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <button 
            onClick={() => router.push('/calendar')}
            className="bg-neutral-900 text-white px-4 py-2 rounded-lg text-sm"
          >
            Back to Calendar
          </button>
        </main>
      </div>
    );
  }

  // Format the test date
  const testDate = new Date(test.testDate);
  const formattedDate = testDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const formattedDay = testDate.toLocaleDateString('en-US', {
    weekday: 'long'
  });

  // Calculate days remaining
  const today = new Date();
  const timeDiff = testDate.getTime() - today.getTime();
  const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

  // Get chapters covered
  const chaptersList = test.chapters.map((chapterId: string) => {
    if (notebook) {
      const chapter = notebook.chapters.find((ch) => ch.id === chapterId);
      return chapter ? chapter.title : chapterId;
    }
    return chapterId;
  });

  // Get exam type display
  const examTypeDisplay = {
    'chapter': 'Chapter Test',
    'multiple-chapters': 'Multiple Chapters',
    'midterm': 'Midterm Exam',
    'final': 'Final Exam'
  }[test.examType] || test.examType;

  const handleDeleteTest = async () => {
    setIsDeleting(true);
    
    try {
      deleteTest(testId);
      setDeleteSuccess(true);
      setTimeout(() => {
        router.push('/calendar');
      }, 1500);
    } catch (error) {
      console.error('Failed to delete test:', error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
        <button 
          onClick={() => router.push('/calendar')}
          className="p-2 -ml-2"
        >
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Test Details</h1>
        <button className="p-2 -mr-2">
          <i className="fa-solid fa-ellipsis-vertical text-neutral-600 text-lg"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        {/* Event Name */}
        <div className="mb-6">
          <h2 className="text-2xl text-neutral-900 leading-tight mb-2">
            {examTypeDisplay}: {notebook?.title || 'Test'}
          </h2>
        </div>

        {/* Subject Tag */}
        <div className="mb-6">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200">
            <i className="fa-solid fa-book text-neutral-600 text-sm mr-2"></i>
            <span className="text-sm text-neutral-700">{notebook?.title || 'Unknown Subject'}</span>
          </div>
        </div>

        {/* Test Date */}
        <div className="mb-6">
          <div className="flex items-center p-4 bg-neutral-50 rounded-lg border border-neutral-200">
            <div className="flex-shrink-0 w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-neutral-200 mr-3">
              <i className="fa-solid fa-calendar-days text-neutral-600"></i>
            </div>
            <div>
              <p className="text-sm text-neutral-500">Test Date</p>
              <p className="text-lg text-neutral-900">{formattedDate}</p>
              <p className="text-sm text-neutral-600">{formattedDay}</p>
            </div>
          </div>
        </div>

        {/* Days Left Indicator */}
        <div className="mb-6">
          <div className="p-4 bg-neutral-900 rounded-lg text-center">
            <div className="flex items-center justify-center mb-2">
              <i className="fa-solid fa-clock text-white text-lg mr-2"></i>
              <span className="text-white">Time Remaining</span>
            </div>
            <p className="text-2xl text-white mb-1">
              {daysRemaining > 0 ? `${daysRemaining} days` : 
               daysRemaining === 0 ? 'Today' : 
               `${Math.abs(daysRemaining)} days ago`}
            </p>
            <p className="text-sm text-neutral-300">
              {daysRemaining > 0 ? 'until your test!' : 
               daysRemaining === 0 ? 'Test is today!' : 
               'Test has passed'}
            </p>
          </div>
        </div>

        {/* Chapters to Cover */}
        <div className="mb-8">
          <h3 className="text-lg text-neutral-900 mb-3">Chapters to Cover</h3>
          <div className="space-y-2">
            {chaptersList.length > 0 ? (
              chaptersList.map((chapterTitle: string, index: number) => (
                <div key={index} className="flex items-center p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                  <i className="fa-solid fa-bookmark text-neutral-600 text-sm mr-3"></i>
                  <span className="text-neutral-800">{chapterTitle}</span>
                </div>
              ))
            ) : (
              <div className="flex items-center p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                <i className="fa-solid fa-info-circle text-neutral-600 text-sm mr-3"></i>
                <span className="text-neutral-500">No chapters specified</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button 
            onClick={() => router.push(`/calendar/tests/${testId}/edit`)}
            className="w-full bg-neutral-900 text-white py-3 px-4 rounded-lg flex items-center justify-center"
          >
            <i className="fa-solid fa-pencil mr-2"></i>
            Edit Test
          </button>
          <button 
            onClick={() => setShowDeleteModal(true)}
            className="w-full bg-white text-neutral-700 py-3 px-4 rounded-lg border border-neutral-300 flex items-center justify-center"
          >
            <i className="fa-solid fa-trash mr-2"></i>
            Delete Test
          </button>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 m-4 max-w-sm w-full">
            <div className="text-center">
              <div className="mb-4">
                <i className="fa-solid fa-trash text-4xl text-red-500"></i>
              </div>
              <h3 className="text-lg text-neutral-900 mb-2">Delete Test</h3>
              <p className="text-neutral-600 text-sm mb-6">
                Are you sure you want to delete this test? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 bg-neutral-100 text-neutral-700 py-2 px-4 rounded-lg text-sm hover:bg-neutral-200"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteTest}
                  className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg text-sm hover:bg-red-600"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {deleteSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 m-4 max-w-sm w-full">
            <div className="text-center">
              <div className="mb-4">
                <i className="fa-solid fa-check-circle text-4xl text-green-500"></i>
              </div>
              <h3 className="text-lg text-neutral-900 mb-2">Test Deleted</h3>
              <p className="text-neutral-600 text-sm">
                The test has been successfully deleted from your calendar.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}