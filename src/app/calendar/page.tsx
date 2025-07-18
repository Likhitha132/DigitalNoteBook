'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useTests } from '@/lib/useTests';
import { useNotebooks } from '@/lib/useNotebooks';

export default function CalendarPage() {
  const { user, loading } = useAuth();
  const { getTestsForDate } = useTests();
  const { notebooks } = useNotebooks();
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long' });
  const year = currentDate.getFullYear();

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add previous month's days
    const prevMonth = new Date(year, month - 1, 0);
    const prevMonthDays = prevMonth.getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
        hasEvent: false
      });
    }
    
    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      // Get tests for this date (only show on weekdays)
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const testsForDate = !isWeekend ? getTestsForDate(dateString) : [];
      const hasEvent = testsForDate.length > 0;
      
      const events = testsForDate.map(test => {
        // Find the notebook by ID to get its title
        const notebook = notebooks.find(n => n.id === test.subject);
        return {
          id: test.id,
          title: notebook ? notebook.title : test.subject,
          test: test
        };
      });
      
      // Add "+N more" if there are more than 2 tests
      const displayEvents = events.slice(0, 2);
      if (events.length > 2) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (displayEvents as any).push({
          id: 'more',
          title: `+${events.length - 2} more`,
          test: null
        });
      }
      
      days.push({
        day,
        isCurrentMonth: true,
        hasEvent,
        events: displayEvents,
        isToday: day === 24
      });
    }
    
    // Add next month's days
    const totalCells = 42;
    const remainingCells = totalCells - days.length;
    for (let day = 1; day <= remainingCells; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        hasEvent: false
      });
    }
    
    return days;
  };

  const days = getDaysInMonth(currentDate);

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-neutral-200">
        <button 
          onClick={() => router.push('/dashboard')}
          className="p-2"
        >
          <i className="fa-solid fa-chevron-left text-neutral-600"></i>
        </button>
        <h1 className="text-lg text-neutral-900">{monthName} {year}</h1>
        <button 
          onClick={() => router.push('/calendar/tests/new')}
          className="p-2"
        >
          <i className="fa-solid fa-plus text-neutral-600"></i>
        </button>
      </header>

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between p-4">
        <button 
          onClick={() => navigateMonth('prev')}
          className="p-2"
        >
          <i className="fa-solid fa-chevron-left text-neutral-400"></i>
        </button>
        <button 
          onClick={() => navigateMonth('next')}
          className="p-2"
        >
          <i className="fa-solid fa-chevron-right text-neutral-400"></i>
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="px-2 pb-4">
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-0.5 mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
            <div key={day} className="text-center text-xs text-neutral-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-0.5">
          {days.map((dayInfo, index) => (
            <div 
              key={index}
              className={`h-16 border border-neutral-200 rounded p-1 flex flex-col ${
                dayInfo.isToday ? 'bg-neutral-50' : ''
              }`}
            >
              <div className={`text-xs mb-1 text-center ${
                dayInfo.isCurrentMonth ? 'text-neutral-900' : 'text-neutral-400'
              }`}>
                {dayInfo.day}
              </div>
              <div className="flex flex-col gap-0.5 flex-1">
                {dayInfo.events && dayInfo.events.map((event, eventIndex) => (
                  <button
                    key={eventIndex}
                    onClick={() => {
                      if (event.test) {
                        router.push(`/calendar/tests/${event.test.id}`);
                      }
                    }}
                    className={`text-xs bg-neutral-100 rounded px-1 py-0.5 leading-tight text-center whitespace-nowrap overflow-hidden ${
                      event.test ? 'hover:bg-neutral-200 cursor-pointer' : 'cursor-default'
                    }`}
                    style={{ fontSize: '10px' }}
                    disabled={!event.test}
                  >
                    {event.title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State (hidden when tests exist) */}
      <div className="hidden p-8 text-center">
        <div className="mb-4">
          <i className="fa-regular fa-calendar text-4xl text-neutral-300"></i>
        </div>
        <p className="text-neutral-500 text-sm">No tests yet—tap + to add your first!</p>
      </div>
    </div>
  );
}