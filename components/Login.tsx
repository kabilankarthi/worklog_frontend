
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (workId: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [workId, setWorkId] = useState('');
  const [pin, setPin] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (workId.trim() && pin.length >= 4) {
      onLogin(workId);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-700 via-purple-800 to-indigo-900">
      <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500 border-4 border-white/20">
        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4 shadow-lg ring-4 ring-orange-100">
              <span className="text-4xl">😎</span>
            </div>
            <h1 className="text-3xl font-black text-slate-800 text-center leading-tight">Vanakam Asika!</h1>
            <p className="text-indigo-600 text-sm font-bold mt-2 uppercase tracking-widest text-center italic">"UK-la Mass Pannuvom!"</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Asika ID</label>
              <input
                type="text"
                required
                value={workId}
                onChange={(e) => setWorkId(e.target.value)}
                placeholder="Enter your ID boss..."
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-slate-700 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder:text-slate-300"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Secret PIN</label>
              <input
                type="password"
                required
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-slate-700 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all tracking-[0.8em] placeholder:tracking-normal"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-200 active:scale-[0.97] transition-all text-lg"
            >
              Get Started! 🚀
            </button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Only for Asika S</p>
            <p className="text-[9px] text-slate-300 mt-1 italic">Epdi irukinga boss? Enjoy work!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
