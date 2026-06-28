import React, { useState } from 'react';
import { Shield, Sparkles, Key, Mail, AlertCircle, Loader } from 'lucide-react';
import { api } from '../services/api';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
  isDarkMode: boolean;
}

export default function Login({ onLoginSuccess, isDarkMode }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { name: 'Arjun Mehta (Admin)', email: 'admin@reckoniq.com', pass: 'admin123', role: 'Admin' },
    { name: 'Priya Sharma (Finance Mgr)', email: 'manager@reckoniq.com', pass: 'manager123', role: 'Finance Manager' },
    { name: 'Rahul Verma (Accountant)', email: 'accountant@reckoniq.com', pass: 'accountant123', role: 'Accountant' },
    { name: 'Siddharth Sen (Auditor)', email: 'auditor@reckoniq.com', pass: 'auditor123', role: 'Auditor' }
  ];

  const handleDemoClick = (acc: typeof demoAccounts[0]) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all details.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.login({ email, password });
      onLoginSuccess(res.user);
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please select a demo account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors ${
      isDarkMode ? 'bg-[#09141f] text-white' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Visual glowing elements */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-[#00C9A7]/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-[#00C9A7]/5 blur-3xl" />

      <div className={`w-full max-w-md rounded-xl border relative z-10 overflow-hidden ${
        isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200 shadow-lg'
      }`}>
        <div className="p-6">
          <div className="flex flex-col items-center text-center mb-6">
            {/* Logo */}
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-[#00C9A7] to-cyan-500 flex items-center justify-center shadow-lg shadow-[#00C9A7]/20 mb-3 animate-pulse">
              <Shield className="h-6 w-6 text-[#0D1B2A]" />
            </div>
            
            <h1 className="text-xl font-black tracking-tight flex items-center gap-1">
              Reckon<span className="text-[#00C9A7]">IQ</span>
            </h1>
            <p className="text-[10px] text-slate-400 mt-1 font-medium uppercase tracking-widest">
              Reconcile Smarter. Recover Faster.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Work Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@reckoniq.com"
                  className={`pl-9 pr-3 py-2 rounded-lg border text-xs w-full focus:outline-none focus:border-[#00C9A7] transition-all ${
                    isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                  id="login-email-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Secure Password
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`pl-9 pr-3 py-2 rounded-lg border text-xs w-full focus:outline-none focus:border-[#00C9A7] transition-all ${
                    isDarkMode ? 'bg-[#162535] border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                  id="login-password-input"
                />
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-[#00C9A7] text-[#0D1B2A] rounded-lg text-xs font-bold shadow-md hover:bg-[#00C9A7]/90 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
              id="submit-login-btn"
            >
              {loading ? <Loader className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Access ReckonIQ Dashboard
            </button>
          </form>

          {/* Demo account prefill buttons */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center mb-3">
              Select Demo Role for Instant Auditing
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map(acc => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleDemoClick(acc)}
                  className={`p-2 text-left rounded-lg border text-xs font-medium hover:border-[#00C9A7] hover:bg-[#00C9A7]/5 transition-all ${
                    isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="font-bold text-slate-200 text-[11px]">{acc.role}</div>
                  <div className="text-slate-400 text-[9px] mt-0.5 truncate">{acc.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
