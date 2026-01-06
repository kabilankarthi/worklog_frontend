
import React, { useState, useMemo } from 'react';
import { WorkEntry, Expense } from '../types';
import { GoogleGenAI } from '@google/genai';
import { fromLocalDateString } from '../utils/dateUtils';

interface FinancialsProps {
  allEntries: WorkEntry[];
  allExpenses: Expense[];
  monthlyRates: Record<string, number>;
  defaultRate: number;
  currentDate: Date;
}

interface MonthlyTrend {
  monthName: string;
  income: number;
  expense: number;
  year: number;
  month: number;
}

export const Financials: React.FC<FinancialsProps> = ({ allEntries, allExpenses, monthlyRates, defaultRate, currentDate }) => {
  const [filterMonth, setFilterMonth] = useState<number>(currentDate.getMonth());
  const [filterYear, setFilterYear] = useState<number>(currentDate.getFullYear());
  const [isAllTime, setIsAllTime] = useState(false);
  
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const getRateForMonth = (year: number, month: number) => {
    const key = `${year}-${String(month + 1).padStart(2, '0')}`;
    return monthlyRates[key] !== undefined ? monthlyRates[key] : defaultRate;
  };

  const trends = useMemo(() => {
    const months: MonthlyTrend[] = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      
      const monthEntries = allEntries.filter(e => {
        const date = fromLocalDateString(e.date);
        return date.getMonth() === m && date.getFullYear() === y;
      });
      
      const monthExpenses = allExpenses.filter(e => {
        const date = new Date(e.date);
        return date.getMonth() === m && date.getFullYear() === y;
      });

      months.push({
        monthName: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d),
        income: monthEntries.reduce((sum, e) => sum + e.duration, 0) * getRateForMonth(y, m),
        expense: monthExpenses.reduce((sum, e) => sum + e.amount, 0),
        year: y,
        month: m
      });
    }
    return months;
  }, [allEntries, allExpenses, monthlyRates, defaultRate]);

  const maxTrendValue = useMemo(() => {
    const values = trends.flatMap(t => [t.income, t.expense]);
    return Math.max(...values, 100);
  }, [trends]);

  const stats = useMemo(() => {
    const periodEntries = isAllTime 
      ? allEntries 
      : allEntries.filter(e => {
          const d = fromLocalDateString(e.date);
          return d.getMonth() === filterMonth && d.getFullYear() === filterYear;
        });

    const periodExpenses = isAllTime
      ? allExpenses
      : allExpenses.filter(e => {
          const d = new Date(e.date);
          return d.getMonth() === filterMonth && d.getFullYear() === filterYear;
        });

    const income = periodEntries.reduce((sum, entry) => {
      const entryDate = fromLocalDateString(entry.date);
      const rate = getRateForMonth(entryDate.getFullYear(), entryDate.getMonth());
      return sum + (entry.duration * rate);
    }, 0);

    const expense = periodExpenses.reduce((sum, e) => sum + e.amount, 0);
    const profit = income - expense;

    return { income, expense, profit };
  }, [allEntries, allExpenses, monthlyRates, defaultRate, filterMonth, filterYear, isAllTime]);

  const bossLevel = useMemo(() => {
    if (stats.profit > 5000) return { name: "UK Legend", emoji: "👑", color: "bg-yellow-400" };
    if (stats.profit > 3000) return { name: "Pound Printer", emoji: "💷", color: "bg-purple-400" };
    if (stats.profit > 1000) return { name: "Mass Boss", emoji: "🔥", color: "bg-indigo-400" };
    return { name: "Rising Star", emoji: "⭐", color: "bg-slate-400" };
  }, [stats.profit]);

  const filterMonthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date(filterYear, filterMonth));

  const generateInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        User 'Asika' is a contractor in the UK.
        Earnings: £${stats.income}. 
        Expenses: £${stats.expense}.
        Profit: £${stats.profit}.
        Give a short, high-energy Thanglish (Tamil + English) hype-man motivational tip or joke. 
        Be extremely positive and call him "Boss". Mention specific UK pound goals.
      `;
      const response = await ai.models.generateContent({ 
        model: 'gemini-3-flash-preview', 
        contents: prompt,
        config: {
          systemInstruction: "You are Asika's personal high-energy financial hype-man from Chennai. You speak Thanglish. You are obsessed with helping him become a billionaire in pounds."
        }
      });
      setAiInsight(response.text);
    } catch (error) {
      setAiInsight("Semma performance Boss! Pound koodite iruku! Aduthu £10k goal veipom!");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  return (
    <div className="p-5 space-y-6 pb-24 animate-in fade-in duration-300">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Financial Boss Level</h2>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{isAllTime ? 'Life Achievement' : `${filterMonthName} Stats`}</p>
        </div>
        <button onClick={() => setIsAllTime(!isAllTime)} className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase transition-all shadow-lg ${isAllTime ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
          {isAllTime ? 'Monthly' : 'All Time'}
        </button>
      </div>

      {/* Boss Achievement Progress */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-b-4 border-indigo-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${bossLevel.color} text-white`}>
               {bossLevel.emoji}
             </div>
             <div>
               <p className="text-[10px] font-black text-slate-400 uppercase">Current Rank</p>
               <h4 className="text-lg font-black text-slate-800">{bossLevel.name}</h4>
             </div>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-400 uppercase">Next Tier</p>
             <p className="text-xs font-bold text-indigo-500">Keep Loggin'!</p>
          </div>
        </div>
        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000" 
            style={{ width: `${Math.min((stats.profit / 10000) * 100, 100)}%` }}
          />
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-20 transform rotate-12 text-6xl">💎</div>
         <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-1">Savings Status</p>
         <h3 className="text-4xl font-black mb-1">£{stats.profit.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h3>
         
         <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
            <div>
                <p className="text-[9px] font-black text-white/50 uppercase">Earnings</p>
                <p className="text-lg font-black text-emerald-300">£{stats.income.toLocaleString()}</p>
            </div>
            <div className="border-l border-white/10 pl-4">
                <p className="text-[9px] font-black text-white/50 uppercase">Expenses</p>
                <p className="text-lg font-black text-rose-300">£{stats.expense.toLocaleString()}</p>
            </div>
         </div>
      </div>

      {/* AI Hype Man Section */}
      <div className="bg-slate-900 rounded-[2rem] p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500" />
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🔊</span>
            <h4 className="text-[10px] font-black text-yellow-400 uppercase tracking-widest">AI Boss Insight</h4>
          </div>
          <button 
            onClick={generateInsights} 
            disabled={isGeneratingInsights}
            className="text-[9px] font-black uppercase bg-white/10 text-white px-3 py-1.5 rounded-full hover:bg-white/20 active:scale-90 transition-all disabled:opacity-50"
          >
            {isGeneratingInsights ? 'Generating Hype...' : 'Get Insight'}
          </button>
        </div>
        {aiInsight ? (
          <p className="text-white font-black italic text-sm leading-relaxed animate-in fade-in slide-in-from-top-1">
            "{aiInsight}"
          </p>
        ) : (
          <p className="text-white/40 font-bold italic text-xs">Tap "Get Insight" for some Thanglish energy, Boss!</p>
        )}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Financial Progress Bar</h4>
        <div className="h-40 flex items-end justify-between px-2 relative">
          {trends.map((t, i) => {
            const incomeHeight = (t.income / maxTrendValue) * 100;
            const expenseHeight = (t.expense / maxTrendValue) * 100;
            return (
              <div key={i} className="flex-1 flex flex-col items-center space-y-2 group">
                <div className="w-full flex justify-center items-end space-x-1 h-full">
                  <div className="w-3 bg-indigo-500 rounded-t-lg transition-all hover:w-4 group-hover:brightness-110" style={{ height: `${Math.max(incomeHeight, 2)}%` }} />
                  <div className="w-3 bg-rose-400 rounded-t-lg transition-all hover:w-4" style={{ height: `${Math.max(expenseHeight, 2)}%` }} />
                </div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{t.monthName}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
