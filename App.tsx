
import React, { useState, useEffect, useMemo } from 'react';
import { Calendar } from './components/Calendar';
import { TimeEntryForm } from './components/TimeEntryForm';
import { WorkSummary } from './components/WorkSummary';
import { Financials } from './components/Financials';
import { Login } from './components/Login';
import { ExpenseTracker } from './components/ExpenseTracker';
import { Settings } from './components/Settings';
import { WorkEntry, Expense } from './types';
import { toLocalDateString, fromLocalDateString } from './utils/dateUtils';
import { api } from './services/api';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('work_track_auth') === 'true';
  });
  
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyRates, setMonthlyRates] = useState<Record<string, number>>({'2026-01':10});
  const [defaultRate, setDefaultRate] = useState<number>(10);
  const [userName, setUserName] = useState<string>('Asika S');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<'calendar' | 'workSummary' | 'expenses' | 'financials' | 'settings'>('calendar');
  const [activeEntryTab, setActiveEntryTab] = useState<'hours' | 'expenses'>('hours');

  const fetchData = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const [entriesData, expensesData, profileData] = await Promise.all([
        api.getEntries(),
        api.getExpenses(),
        api.getProfile()
      ]);
      setEntries(entriesData);
      setExpenses(expensesData);
      // setMonthlyRates(profileData.monthlyRates);
      // setDefaultRate(profileData.defaultHourlyRate);
      setUserName(profileData.name);
    } catch (err) {
      console.error("Backend fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isAuthenticated]);

  const handleLogin = (workId: string) => {
    localStorage.setItem('work_track_auth', 'true');
    localStorage.setItem('work_track_user', workId);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('work_track_auth');
    localStorage.removeItem('work_track_user');
  };

  const triggerCelebration = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const handleSaveEntry = async (entry: Omit<WorkEntry, 'id'>) => {
    setIsSyncing(true);
    try {
      const saved = await api.saveEntry(entry);
      setEntries(prev => {
        const filtered = prev.filter(e => e.date !== saved.date);
        return [...filtered, saved];
      });
      triggerCelebration();
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    setIsSyncing(true);
    try {
      await api.deleteEntry(id);
      setEntries(prev => prev.filter(e => e.id !== id));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddExpense = async (expense: Omit<Expense, 'id'>) => {
    setIsSyncing(true);
    try {
      
      const saved = await api.addExpense(expense);
      setExpenses(prev => [...prev, saved]);
    } finally {
      setIsSyncing(false);
    }
  };
  const handleUpdateExpense = async (expense: Expense) => {
    setIsSyncing(true);
    try {
      const updated = await api.updateExpense(expense);
  
      setExpenses(prev =>
        prev.map(e => (e.rid === updated.id ? updated : e))
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    setIsSyncing(true);
    try {
      await api.deleteExpense(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRateChange = async (monthKey: string, rate: number) => {
    setMonthlyRates(prev => ({ ...prev, [monthKey]: rate }));
    await api.updateMonthlyRate(monthKey, rate);
  };

  const handleEditFromSummary = (dateStr: string) => {
    setSelectedDate(fromLocalDateString(dateStr));
    setView('calendar');
    setActiveEntryTab('hours');
  };

  const getCurrentMonthKey = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const getRateForMonth = (date: Date) => {
    const key = getCurrentMonthKey(date);
    console.log(monthlyRates,'keyyyy')
    return monthlyRates[key] !== undefined ? monthlyRates[key] : defaultRate;
  };

  const totalMonthlyHours = useMemo(() => {
    const month = selectedDate.getMonth();
    const year = selectedDate.getFullYear();
    return entries
      .filter(e => {
        const d = fromLocalDateString(e.date);
        return d.getMonth() === month && d.getFullYear() === year;
      })
      .reduce((sum, e) => sum + e.duration, 0);
  }, [entries, selectedDate]);

  const selectedEntry = entries.find(e => e.date === toLocalDateString(selectedDate));

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 shadow-xl overflow-hidden text-slate-900 relative">
      {/* Fun Confetti Overlay */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div 
              key={i} 
              className={`absolute w-2 h-4 rounded-full animate-bounce`} 
              style={{
                backgroundColor: ['#f472b6', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa'][i % 5],
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                transform: `rotate(${Math.random() * 360}deg)`,
                animation: `fall ${1 + Math.random() * 2}s linear forwards`
              }}
            />
          ))}
          <div className="bg-white/90 backdrop-blur-xl px-6 py-3 rounded-full shadow-2xl animate-bounce">
            <span className="text-xl font-black text-indigo-600">SEMMA BOSS! 🔥</span>
          </div>
        </div>
      )}

      <header className="bg-indigo-700 text-white p-4 flex justify-between items-center shrink-0 shadow-lg z-50">
        <div className="flex items-center space-x-3">
           <button onClick={() => setView('settings')} className="p-2 hover:bg-white/10 rounded-full transition-colors" title="Settings">
              <span className="text-xl">⚙️</span>
           </button>
           <div>
            <h1 className="text-xl font-black tracking-tight flex items-center">
              Asika's Hub 
              <span className="ml-1 text-[10px] bg-yellow-400 text-yellow-900 px-1.5 rounded-full animate-pulse">PRO</span>
            </h1>
            <div className="flex items-center space-x-1">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">
                    {isSyncing ? "Syncing..." : "Boss Mode Active 😎"}
                </p>
            </div>
          </div>
        </div>
        <div className={`bg-white/10 backdrop-blur-md rounded-2xl px-4 py-1.5 flex flex-col items-center border border-white/20 transition-all ${totalMonthlyHours > 0 ? 'animate-pulse scale-110 shadow-lg bg-indigo-500' : ''}`}>
            <span className="text-[8px] font-black uppercase opacity-60">Month Pot</span>
            <span className="text-sm font-black tracking-tighter">£{(totalMonthlyHours * getRateForMonth(selectedDate)).toFixed(0)}</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scroll-smooth relative">
        <style>{`
          @keyframes fall {
            to { top: 110%; transform: rotate(720deg); }
          }
        `}</style>
        
        {isLoading ? (
          <div className="absolute inset-0 z-50 bg-slate-50 flex flex-col items-center justify-center p-10 text-center">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
            <h3 className="text-lg font-black text-slate-800 tracking-tighter uppercase">Initializing UK Boss Logic...</h3>
          </div>
        ) : (
          <>
            {view === 'calendar' && (
              <div className="flex flex-col">
                <div className="bg-white border-b shadow-sm p-3">
                  <Calendar selectedDate={selectedDate} onDateSelect={setSelectedDate} entries={entries} />
                </div>
                
                <div className="p-5 space-y-6">
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-5 rounded-3xl text-white shadow-lg relative overflow-hidden group">
                     <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-150 transition-transform duration-700">
                       <span className="text-8xl">🇬🇧</span>
                     </div>
                     <h2 className="text-xl font-black">Ready for Work, Asika? 👋</h2>
                     <p className="text-[11px] font-bold text-white/80 leading-tight mt-1">
                       Today's Rate: <span className="text-yellow-300 font-black">£{getRateForMonth(selectedDate)}/hr</span>. Earn panna start pannunga!
                     </p>
                  </div>

                  <div className="flex p-1.5 bg-slate-200 rounded-2xl">
                    <button 
                      onClick={() => setActiveEntryTab('hours')}
                      className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-[11px] font-black transition-all ${activeEntryTab === 'hours' ? 'bg-white text-indigo-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      <span className="text-lg">⏰</span>
                      <span>TIME LOG</span>
                    </button>
                    <button 
                      onClick={() => setActiveEntryTab('expenses')}
                      className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-[11px] font-black transition-all ${activeEntryTab === 'expenses' ? 'bg-white text-rose-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      <span className="text-lg">💸</span>
                      <span>EXPENSE</span>
                    </button>
                  </div>

                  {activeEntryTab === 'hours' ? (
                    <TimeEntryForm 
                      date={selectedDate} 
                      existingEntry={selectedEntry} 
                      onSave={handleSaveEntry} 
                      onDelete={handleDeleteEntry} 
                      onUpdate={handleDeleteEntry} 
                    />
                  ) : (
                    <div className="space-y-4">
                      <ExpenseTracker 
                        expenses={expenses} 
                        onAddExpense={handleAddExpense} 
                        onDeleteExpense={handleDeleteExpense} 
                        selectedDate={selectedDate} 
                        mode="inline"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
            {view === 'workSummary' && (
              <WorkSummary 
                allEntries={entries} 
                monthlyRates={monthlyRates}
                defaultRate={defaultRate}
                onRateChange={handleRateChange} 
                currentDate={selectedDate} 
                onEditEntry={handleEditFromSummary} 
                onDeleteEntry={handleDeleteEntry} 
              />
            )}
            {view === 'expenses' && (
              <ExpenseTracker 
                expenses={expenses} 
                onAddExpense={handleAddExpense} 
                onDeleteExpense={handleDeleteExpense} 
                selectedDate={selectedDate} 
                mode="full"
              />
            )}
            {view === 'financials' && (
              <Financials 
                allEntries={entries} 
                allExpenses={expenses} 
                monthlyRates={monthlyRates}
                defaultRate={defaultRate}
                currentDate={selectedDate} 
              />
            )}
            {view === 'settings' && (
              <Settings 
                entries={entries} 
                expenses={expenses} 
                profile={{ name: userName, defaultHourlyRate: defaultRate, monthlyRates }} 
                onLogout={handleLogout} 
              />
            )}
          </>
        )}
      </main>

      <nav className="bg-white border-t p-2 flex shrink-0 justify-around safe-area-bottom shadow-lg z-50">
        <button onClick={() => setView('calendar')} className={`flex flex-col items-center p-2.5 rounded-2xl transition-all ${view === 'calendar' ? 'text-indigo-600 bg-indigo-50 shadow-sm' : 'text-slate-400'}`}>
          <span className="text-xl">{view === 'calendar' ? '🗓️' : '📅'}</span>
          <span className="text-[9px] font-black uppercase mt-1">Logs</span>
        </button>
        <button onClick={() => setView('workSummary')} className={`flex flex-col items-center p-2.5 rounded-2xl transition-all ${view === 'workSummary' ? 'text-indigo-600 bg-indigo-50 shadow-sm' : 'text-slate-400'}`}>
          <span className="text-xl">💼</span>
          <span className="text-[9px] font-black uppercase mt-1">Work</span>
        </button>
        <button onClick={() => setView('expenses')} className={`flex flex-col items-center p-2.5 rounded-2xl transition-all ${view === 'expenses' ? 'text-rose-600 bg-rose-50 shadow-sm' : 'text-slate-400'}`}>
          <span className="text-xl">💸</span>
          <span className="text-[9px] font-black uppercase mt-1">Costs</span>
        </button>
        <button onClick={() => setView('financials')} className={`flex flex-col items-center p-2.5 rounded-2xl transition-all ${view === 'financials' ? 'text-emerald-600 bg-emerald-50 shadow-sm' : 'text-slate-400'}`}>
          <span className="text-xl">💎</span>
          <span className="text-[9px] font-black uppercase mt-1">Boss</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
