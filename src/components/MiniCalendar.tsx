'use client';

import { useState, useEffect } from 'react';

interface MiniCalendarProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
  isOpen: boolean;
  excludeWeekends?: boolean;
}

export default function MiniCalendar({ 
  selectedDate, 
  onDateSelect, 
  isOpen, 
  excludeWeekends = false 
}: MiniCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (selectedDate) {
      const date = new Date(selectedDate);
      if (!isNaN(date.getTime())) {
        setCurrentDate(date);
      }
    }
  }, [selectedDate]);

  if (!isOpen) return null;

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
        date: new Date(year, month - 1, prevMonthDays - i),
        isToday: false,
        isSelected: false,
        isDisabled: false
      });
    }
    
    // Add current month's days
    const today = new Date();
    const selected = selectedDate ? new Date(selectedDate) : null;
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isToday = date.toDateString() === today.toDateString();
      const isSelected = selected && date.toDateString() === selected.toDateString();
      const isDisabled = excludeWeekends && isWeekend;
      
      days.push({
        day,
        isCurrentMonth: true,
        date,
        isToday,
        isSelected,
        isDisabled
      });
    }
    
    // Add next month's days
    const totalCells = 42;
    const remainingCells = totalCells - days.length;
    for (let day = 1; day <= remainingCells; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        date: new Date(year, month + 1, day),
        isToday: false,
        isSelected: false,
        isDisabled: false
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

  const handleDateClick = (day: typeof days[0]) => {
    if (day.isDisabled || !day.isCurrentMonth) return;
    
    const dateString = day.date.toISOString().split('T')[0];
    onDateSelect(dateString);
    // onClose() is called by the parent component after onDateSelect
  };

  return (
    <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-neutral-200 rounded-lg shadow-lg p-2 w-56 max-w-[calc(100vw-2rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <button 
          onClick={() => navigateMonth('prev')}
          className="p-1 hover:bg-neutral-100 rounded"
        >
          <i className="fa-solid fa-chevron-left text-neutral-600 text-sm"></i>
        </button>
        <h3 className="text-sm font-medium text-neutral-900">
          {monthName} {year}
        </h3>
        <button 
          onClick={() => navigateMonth('next')}
          className="p-1 hover:bg-neutral-100 rounded"
        >
          <i className="fa-solid fa-chevron-right text-neutral-600 text-sm"></i>
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <div key={day} className={`text-center text-xs py-1 font-medium ${
            excludeWeekends && (index === 0 || index === 6) 
              ? 'text-neutral-300' 
              : 'text-neutral-700'
          }`}>
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7 gap-0.5">
        {days.map((day, index) => (
          <button
            key={index}
            onClick={() => handleDateClick(day)}
            disabled={day.isDisabled || !day.isCurrentMonth}
            className={`
              h-6 w-6 min-w-[1.5rem] text-xs rounded flex items-center justify-center transition-colors
              ${day.isCurrentMonth 
                ? day.isDisabled
                  ? 'text-neutral-300 cursor-not-allowed'
                  : day.isSelected
                    ? 'bg-neutral-900 text-white'
                    : day.isToday
                      ? 'bg-neutral-100 text-neutral-900 font-medium'
                      : 'text-neutral-700 hover:bg-neutral-50 active:bg-neutral-100'
                : 'text-neutral-300 cursor-not-allowed'
              }
            `}
          >
            {day.day}
          </button>
        ))}
      </div>

      {excludeWeekends && (
        <div className="mt-1 text-xs text-neutral-500 text-center">
          Weekdays only
        </div>
      )}
    </div>
  );
}