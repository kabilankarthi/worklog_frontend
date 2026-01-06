
import React, { useState } from 'react';
import { WorkEntry, Expense, UserProfile } from '../types';

interface SettingsProps {
  entries: WorkEntry[];
  expenses: Expense[];
  profile: UserProfile;
  onLogout: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ entries, expenses, profile, onLogout }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const copyToClipboard = (data: any, section: string) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="p-5 space-y-6 pb-24 animate-in fade-in zoom-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Backend Hub ⚙️</h2>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">JSON Format & Settings</p>
        </div>
        <button 
          onClick={onLogout}
          className="bg-slate-200 text-slate-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-sm active:scale-95 transition-all"
        >
          Logout
        </button>
      </div>

      <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-indigo-800 rounded-xl">🔌</div>
          <h3 className="font-bold">API Development Mode</h3>
        </div>
        <p className="text-xs text-indigo-200 leading-relaxed">
          Asika, use this page to see exactly what JSON your backend needs. Copy these samples to your developer to make their job easy!
        </p>
      </div>

      {/* JSON Viewer for Work Entries */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-2">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Work Entries JSON</h4>
          <button 
            onClick={() => copyToClipboard(entries, 'entries')}
            className="text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg"
          >
            {copiedSection === 'entries' ? 'Copied! ✅' : 'Copy JSON'}
          </button>
        </div>
        <div className="bg-slate-900 rounded-2xl p-4 overflow-x-auto border border-slate-800 max-h-48">
          <pre className="text-[10px] text-emerald-400 font-mono">
            {JSON.stringify(entries.slice(0, 2), null, 2)}
            {entries.length > 2 && "\n  ... more entries"}
          </pre>
        </div>
      </div>

      {/* JSON Viewer for Expenses */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-2">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expenses JSON</h4>
          <button 
            onClick={() => copyToClipboard(expenses, 'expenses')}
            className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-3 py-1 rounded-lg"
          >
            {copiedSection === 'expenses' ? 'Copied! ✅' : 'Copy JSON'}
          </button>
        </div>
        <div className="bg-slate-900 rounded-2xl p-4 overflow-x-auto border border-slate-800 max-h-48">
          <pre className="text-[10px] text-rose-400 font-mono">
            {JSON.stringify(expenses.slice(0, 2), null, 2)}
            {expenses.length > 2 && "\n  ... more expenses"}
          </pre>
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Profile Data</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase">Username</p>
            <p className="font-bold text-slate-700">{profile.name}</p>
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase">Hourly Rate</p>
            {/* Fix: Property 'hourlyRate' does not exist on type 'UserProfile'. Use 'defaultHourlyRate' instead. */}
            <p className="font-bold text-slate-700">£{profile.defaultHourlyRate}</p>
          </div>
        </div>
      </div>

      <div className="text-center opacity-30 pt-4">
        <p className="text-[9px] font-black uppercase tracking-[0.4em]">Asika S API-Ready v2.0</p>
      </div>
    </div>
  );
};
