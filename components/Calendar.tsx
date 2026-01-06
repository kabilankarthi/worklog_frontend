
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { WorkEntry } from '../types';
import { toLocalDateString } from '../utils/dateUtils';

interface CalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  entries: WorkEntry[];
}

export const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, entries }) => {
  const [viewMonth, setViewMonth] = useState(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  const touchStartX = useRef<number | null>(null);

  // Sync viewMonth with selectedDate when it changes externally
  useEffect(() => {
    setViewMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [selectedDate.getMonth(), selectedDate.getFullYear()]);

  const getWeeks = (date: Date) => {
    const month = date.getMonth();
    const year = date.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const allDays = [];
    for (let i = 0; i < firstDayOfMonth; i++) allDays.push(null);
    for (let d = 1; d <= daysInMonth; d++) allDays.push(new Date(year, month, d));

    const weeks = [];
    for (let i = 0; i < allDays.length; i += 7) {
      weeks.push(allDays.slice(i, i + 7));
    }
    return weeks;
  };

  const isDateSelected = (date: Date | null) => {
    if (!date) return false;
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const changeMonth = (offset: number) => {
    setViewMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 50) {
      changeMonth(diff > 0 ? 1 : -1);
    }
    touchStartX.current = null;
  };

  const currentWeeks = useMemo(() => getWeeks(viewMonth), [viewMonth]);
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(viewMonth);

  return (
    <div 
      className="select-none bg-white rounded-2xl overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Month & Year Navigation */}
      <div className="bg-white px-2 pt-2 pb-1 border-b border-slate-50">
        <div className="flex justify-between items-center mb-3">
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-slate-800 leading-tight">
              {monthName}
            </h2>
            <span className="text-xs font-bold text-slate-400 tracking-wider">{viewMonth.getFullYear()}</span>
          </div>
          <div className="flex items-center space-x-1">
            <button 
              onClick={() => onDateSelect(new Date())}
              className="px-3 py-1.5 text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors mr-1"
            >
              Today
            </button>
            <div className="flex bg-slate-100 rounded-xl p-0.5">
              <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white rounded-lg text-slate-500 shadow-sm transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white rounded-lg text-slate-500 shadow-sm transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Weekday Labels */}
        <div className="grid grid-cols-7 gap-1 text-center border-t border-slate-50 pt-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
            <div key={idx} className="text-[10px] font-black text-slate-300 uppercase py-1">{day}</div>
          ))}
        </div>
      </div>

      {/* Calendar Grid - No internal scroll, scrolls with page */}
      <div className="px-1 pt-1 pb-4">
        {currentWeeks.map((week, weekIdx) => (
          <div 
            key={`${viewMonth.getTime()}-${weekIdx}`} 
            className="grid grid-cols-7 gap-1 py-1"
          >
            {week.map((day, dayIdx) => {
              if (!day) return <div key={`empty-${dayIdx}`} className="h-11 w-full" />;

              const dateStr = toLocalDateString(day);
              const hasEntry = entries.some(e => e.date === dateStr);
              const isSelected = isDateSelected(day);
              const isToday = new Date().toDateString() === day.toDateString();

              return (
                <button
                  key={dayIdx}
                  onClick={() => onDateSelect(day)}
                  className={`
                    relative h-11 w-full flex items-center justify-center rounded-xl text-sm font-medium transition-all
                    ${isSelected ? 'bg-indigo-600 text-white shadow-lg scale-105 z-10' : ''}
                    ${!isSelected && hasEntry ? 'bg-indigo-50 text-indigo-700 font-bold' : ''}
                    ${!isSelected && !hasEntry ? 'hover:bg-slate-50 text-slate-700' : ''}
                    ${isToday && !isSelected ? 'ring-2 ring-indigo-200 ring-offset-1' : ''}
                  `}
                >
                  {day.getDate()}
                  {hasEntry && (
                    <span className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
