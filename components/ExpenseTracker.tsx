
import React, { useState, useMemo, useEffect } from 'react';
import { Expense, ExpenseCategory } from '../types';
import { toLocalDateString } from '../utils/dateUtils';

interface ExpenseTrackerProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  selectedDate: Date;
  mode?: 'full' | 'inline';
}

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ 
  expenses, 
  onAddExpense, 
  onDeleteExpense, 
  selectedDate,
  mode = 'full'
}) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Travel');
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState(toLocalDateString(selectedDate));
  const [isAdding, setIsAdding] = useState(mode === 'inline');

  // Keep expenseDate in sync when selectedDate changes from calendar
  useEffect(() => {
    setExpenseDate(toLocalDateString(selectedDate));
  }, [selectedDate]);

  const categories: ExpenseCategory[] = ['Travel', 'Meals', 'Equipment', 'Software', 'Other'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    onAddExpense({
      date: expenseDate,
      category,
      amount: parseFloat(amount),
      description: description.trim() || undefined
    });

    setAmount('');
    setDescription('');
    if (mode === 'full') setIsAdding(false);
  };

  const currentDayStr = toLocalDateString(selectedDate);
  
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const d = new Date(e.date);
      if (mode === 'inline') return e.date === currentDayStr;
      return d.getMonth() === selectedDate.getMonth() && d.getFullYear() === selectedDate.getFullYear();
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, selectedDate, mode, currentDayStr]);

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const formattedDate = new Intl.DateTimeFormat('en-GB', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'short' 
  }).format(selectedDate);

  if (mode === 'inline') {
    return (
      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">{formattedDate}</h3>
              <p className="text-xs text-rose-500 font-medium uppercase tracking-wider">Log Daily Expense</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Expense Date</label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Amount (£)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What was this for?"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              <span>Add Expense</span>
            </button>
          </form>
        </div>

        {filteredExpenses.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Daily Expenses</h4>
            {filteredExpenses.map(expense => (
              <div key={expense.id} className="bg-white p-3 rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-[10px] font-bold text-rose-600">
                    {expense.category?.substring(0, 3)?? ""}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700">{expense.description || 'No description'}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">{expense.category}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-black text-rose-600">£{expense.amount.toFixed(2)}</span>
                  <button onClick={() => onDeleteExpense(expense.id)} className="text-slate-300 hover:text-rose-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-5 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Expenses</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(selectedDate)}
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className={`p-3 rounded-2xl transition-all shadow-lg ${isAdding ? 'bg-slate-200 text-slate-600' : 'bg-indigo-600 text-white'}`}
        >
          {isAdding ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          )}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in duration-200 space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Add New Expense</h3>
          
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Expense Date</label>
            <input
              type="date"
              required
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Amount (£)</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this for?"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all"
          >
            Log Expense
          </button>
        </form>
      )}

      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex justify-between items-center overflow-hidden relative">
        <div className="absolute top-0 left-0 w-1 h-full bg-rose-500" />
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Monthly Expenses</p>
          <h3 className="text-3xl font-black text-rose-600">£{totalAmount.toFixed(2)}</h3>
        </div>
        <div className="bg-rose-50 p-3 rounded-2xl">
          <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Monthly Expenses</h4>
        {filteredExpenses.length === 0 ? (
          <div className="bg-white/50 border border-dashed border-slate-200 rounded-3xl p-10 text-center">
            <p className="text-slate-400 text-xs font-bold italic uppercase tracking-wider">No expenses logged for this month</p>
          </div>
        ) : (
          filteredExpenses.map(expense => (
            <div key={expense.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-xl text-[10px] font-black uppercase ${
                  expense.category === 'Travel' ? 'bg-blue-50 text-blue-600' :
                  expense.category === 'Meals' ? 'bg-orange-50 text-orange-600' :
                  expense.category === 'Equipment' ? 'bg-purple-50 text-purple-600' :
                  expense.category === 'Software' ? 'bg-cyan-50 text-cyan-600' : 'bg-slate-50 text-slate-600'
                }`}>
                  {expense.category?.substring(0, 3)??''}
                </div>
                <div>
                  <p className="text-sm font-black text-slate-800">{expense.description || 'No description'}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(expense.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <p className="text-sm font-black text-rose-600">£{Number(expense.amount).toFixed(2)}</p>
                <button 
                  onClick={() => onDeleteExpense(expense.id)}
                  className="p-2 text-slate-200 hover:text-red-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
