
import React, { useState, useEffect } from 'react';
import { WorkEntry } from '../types';
import { toLocalDateString } from '../utils/dateUtils';

interface TimeEntryFormProps {
  date: Date;
  existingEntry?: WorkEntry;
  onSave: (entry: Omit<WorkEntry, 'id'>) => void;
  onDelete: (id: string) => void;
  onUpdate: (entry: WorkEntry)=> void;
}

export const TimeEntryForm: React.FC<TimeEntryFormProps> = ({ date, existingEntry, onSave, onDelete ,onUpdate}) => {
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (existingEntry) {
      setStartTime(existingEntry.startTime);
      setEndTime(existingEntry.endTime);
      setNotes(existingEntry.notes || '');
    } else {
      setStartTime('09:00');
      setEndTime('17:00');
      setNotes('');
    }
  }, [existingEntry, date]);

  const calculateDuration = (start: string, end: string) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    
    let diff = (endH + endM/60) - (startH + startM/60);
    if (diff < 0) diff += 24; // Handle overnight shifts
    return diff;
  };

  const handleSave = () => {
    const duration = calculateDuration(startTime, endTime);
    onSave({
      // FIX: Using reliable local date string construction
      date: toLocalDateString(date),
      startTime,
      endTime,
      duration,
      description:notes
    });
  };
  const handleupdate = () => {
    const duration = calculateDuration(startTime, endTime);
    console.log('form update');
    onUpdate({
      // FIX: Using reliable local date string construction
      date: toLocalDateString(date),
      startTime,
      endTime,
      duration,
      description:notes
    });
  };

  const formattedDate = new Intl.DateTimeFormat('en-GB', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'short' 
  }).format(date);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">{formattedDate}</h3>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Log Hours</p>
        </div>
        {existingEntry && (
          <button 
            onClick={() => onDelete(existingEntry.id)}
            className="text-red-400 hover:text-red-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Start Time (UK)</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">End Time (UK)</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="mb-4">
        <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Project Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Brief summary of tasks..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all h-20"
        />
      </div>

      <button
        onClick={existingEntry?handleupdate:handleSave}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        <span>{existingEntry ? 'Update Entry' : 'Save Work Log'}</span>
      </button>

      {existingEntry && (
        <div className="mt-3 text-center">
          <p className="text-xs text-slate-400">
            Total for today: <span className="font-bold text-indigo-500">{existingEntry.duration.toFixed(2)}h</span>
          </p>
        </div>
      )}
    </div>
  );
};
