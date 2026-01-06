
import React, { useState, useMemo } from 'react';
import { WorkEntry } from '../types';
import { fromLocalDateString } from '../utils/dateUtils';

interface WorkSummaryProps {
  allEntries: WorkEntry[];
  monthlyRates: Record<string, number>;
  defaultRate: number;
  onRateChange: (monthKey: string, rate: number) => void;
  currentDate: Date;
  onEditEntry: (dateStr: string) => void;
  onDeleteEntry: (id: string) => void;
}

export const WorkSummary: React.FC<WorkSummaryProps> = ({ 
  allEntries, 
  monthlyRates,
  defaultRate,
  onRateChange, 
  currentDate, 
  onEditEntry, 
  onDeleteEntry 
}) => {
  const [filterMonth, setFilterMonth] = useState<number>(currentDate.getMonth());
  const [filterYear, setFilterYear] = useState<number>(currentDate.getFullYear());
  const [isAllTime, setIsAllTime] = useState(false);

  const monthKey = `${filterYear}-${String(filterMonth + 1).padStart(2, '0')}`;
  const currentHourlyRate = monthlyRates[monthKey] !== undefined ? monthlyRates[monthKey] : defaultRate;

  const getDayBadge = (entry: WorkEntry) => {
    if (entry.duration >= 10) return { label: "UK LEGEND", icon: "👑", color: "text-yellow-600 bg-yellow-50" };
    if (entry.duration >= 8) return { label: "HARD WORKER", icon: "🔥", color: "text-orange-600 bg-orange-50" };
    const [startH] = entry.startTime.split(':').map(Number);
    if (startH >= 22 || startH < 4) return { label: "NIGHT OWL", icon: "🦉", color: "text-indigo-600 bg-indigo-50" };
    return null;
  };

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    years.add(new Date().getFullYear());
    allEntries.forEach(e => years.add(fromLocalDateString(e.date).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    if (isAllTime) return [...allEntries].sort((a, b) => b.date.localeCompare(a.date));
    return allEntries.filter(e => {
      const d = fromLocalDateString(e.date);
      return d.getMonth() === filterMonth && d.getFullYear() === filterYear;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [allEntries, filterMonth, filterYear, isAllTime]);

  const totalHours = filteredEntries.reduce((sum, e) => sum + e.duration, 0);
  
  const calculateIncome = (entriesList: WorkEntry[]) => {
    return entriesList.reduce((sum, entry) => {
      const entryDate = fromLocalDateString(entry.date);
      const key = `${entryDate.getFullYear()}-${String(entryDate.getMonth() + 1).padStart(2, '0')}`;
      const rate = monthlyRates[key] !== undefined ? monthlyRates[key] : defaultRate;
      return sum + (entry.duration * rate);
    }, 0);
  };

  const totalIncome = calculateIncome(filteredEntries);
  const filterMonthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date(filterYear, filterMonth));

  return (
    <div className="p-5 space-y-6 pb-24 animate-in fade-in duration-300">
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Work Records 💼</h2>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{isAllTime ? 'Total History' : `${filterMonthName} Log`}</p>
          </div>
          <button 
            onClick={() => setIsAllTime(!isAllTime)}
            className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase transition-all shadow-md ${isAllTime ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}
          >
            {isAllTime ? 'Show Month' : 'Full History'}
          </button>
        </div>

        {!isAllTime && (
          <div className="flex space-x-2 p-1.5 bg-slate-100 rounded-2xl">
            <select value={filterMonth} onChange={(e) => setFilterMonth(parseInt(e.target.value))} className="flex-1 bg-white border-none rounded-xl py-3 px-3 text-sm font-black text-slate-700 shadow-sm focus:ring-2 focus:ring-indigo-500/20 transition-all">
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i} value={i}>{new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(2000, i))}</option>
              ))}
            </select>
            <select value={filterYear} onChange={(e) => setFilterYear(parseInt(e.target.value))} className="flex-1 bg-white border-none rounded-xl py-3 px-3 text-sm font-black text-slate-700 shadow-sm focus:ring-2 focus:ring-indigo-500/20 transition-all">
              {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="bg-white rounded-[2rem] p-6 shadow-xl border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
        <div className="flex justify-between items-center mb-6">
          <div className="text-left">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Time Invested</p>
            <h3 className="text-3xl font-black text-slate-900">{totalHours.toFixed(1)} <span className="text-sm text-indigo-400 font-black uppercase">HRS</span></h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Earned Paisa</p>
            <h3 className="text-3xl font-black text-emerald-500">£{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h3>
          </div>
        </div>
        
        {!isAllTime && (
          <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between border border-slate-100 animate-in zoom-in duration-300">
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rate for {filterMonthName} (£)</label>
              <div className="flex items-center">
                <span className="text-xl font-black text-slate-400 mr-1">£</span>
                <input 
                  type="number" 
                  value={currentHourlyRate || ''} 
                  onChange={(e) => onRateChange(monthKey, parseFloat(e.target.value) || 0)} 
                  className="bg-transparent text-2xl font-black text-slate-800 focus:outline-none w-28" 
                  placeholder="0" 
                />
              </div>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-[8px] font-black text-slate-400 uppercase">Auto-Calculating</p>
              <div className="p-3.5 bg-white rounded-2xl shadow-sm text-2xl animate-pulse">
                💷
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Daily Log</h4>
        {filteredEntries.map(entry => {
          const entryDate = fromLocalDateString(entry.date);
          const key = `${entryDate.getFullYear()}-${String(entryDate.getMonth() + 1).padStart(2, '0')}`;
          const rate = monthlyRates[key] !== undefined ? monthlyRates[key] : defaultRate;
          const badge = getDayBadge(entry);
          
          return (
            <div key={entry.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-50 flex justify-between items-center transition-all active:scale-[0.98] hover:shadow-md">
              <div className="cursor-pointer" onClick={() => onEditEntry(entry.date)}>
                <p className="text-[15px] font-black text-slate-800">{entryDate.toLocaleDateString(undefined, { day: 'numeric', month: 'short', weekday: 'short' })}</p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-[10px] text-indigo-500 font-black uppercase bg-indigo-50 px-2 py-0.5 rounded-md">{entry.duration.toFixed(1)}h</span>
                  {badge && (
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md flex items-center space-x-1 ${badge.color}`}>
                      <span>{badge.icon}</span>
                      <span>{badge.label}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-base font-black text-slate-900">£{(entry.duration * rate).toFixed(0)}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">at £{rate}/hr</p>
                </div>
                <button onClick={() => onDeleteEntry(entry.id)} className="p-2 text-slate-200 hover:text-rose-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
