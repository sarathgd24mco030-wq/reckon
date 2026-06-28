import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, UploadCloud, ArrowLeftRight, FileBarChart2,
  Settings, LogOut, Sun, Moon, ShieldCheck, User, Sparkles
} from 'lucide-react';
import { api } from './services/api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/Upload';
import ReconciliationPage from './pages/Reconciliation';
import ReportsPage from './pages/Reports';
import SettingsPage from './pages/Settings';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload' | 'reconciliation' | 'reports' | 'settings'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const currentUser = api.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
  };

  // Guard routing tabs by user role
  const getAllowedTabs = () => {
    if (!user) return [];
    
    // Auditors can see Dashboard, Reports, Settings (Read Only), but not Upload / Run Recon
    if (user.role === 'Auditor') {
      return ['dashboard', 'reports', 'settings'];
    }
    return ['dashboard', 'upload', 'reconciliation', 'reports', 'settings'];
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} isDarkMode={isDarkMode} />;
  }

  const allowedTabs = getAllowedTabs();
  const currentTab = allowedTabs.includes(activeTab) ? activeTab : 'dashboard';

  // Sidebar link details
  const sidebarLinks = [
    { value: 'dashboard', label: 'Portfolio Overview', icon: LayoutDashboard },
    { value: 'upload', label: 'File Ingestions', icon: UploadCloud },
    { value: 'reconciliation', label: 'Audit & Reconciliation', icon: ArrowLeftRight },
    { value: 'reports', label: 'Discrepancies & Reports', icon: FileBarChart2 },
    { value: 'settings', label: 'Commercial Settings', icon: Settings }
  ].filter(link => allowedTabs.includes(link.value));

  return (
    <div className={`min-h-screen font-sans flex transition-colors ${
      isDarkMode ? 'bg-[#0D1B2A] text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* LEFT PERSISTENT SIDEBAR */}
      <aside className={`w-64 border-r flex flex-col justify-between shrink-0 ${
        isDarkMode ? 'bg-[#09141f] border-slate-800' : 'bg-white border-slate-200'
      }`} id="reckoniq-sidebar">
        <div>
          {/* Brand Logo & Slogan */}
          <div className={`p-6 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[#00C9A7] flex items-center justify-center shadow-[0_0_15px_rgba(0,201,167,0.3)] shrink-0">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white leading-none">
                  Reckon<span className="text-[#00C9A7]">IQ</span>
                </h1>
                <span className="text-[10px] text-[#00C9A7] font-semibold uppercase tracking-widest block mt-1 leading-none">
                  AI Reconciliation
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {sidebarLinks.map(link => {
              const Icon = link.icon;
              const isActive = currentTab === link.value;
              return (
                <button
                  key={link.value}
                  onClick={() => setActiveTab(link.value as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all border ${
                    isActive
                      ? isDarkMode
                        ? 'bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/20'
                        : 'bg-[#00C9A7]/15 text-[#009278] border-[#00C9A7]/30 font-bold'
                      : isDarkMode
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/50 border-transparent'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-transparent'
                  }`}
                  id={`nav-link-${link.value}`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile details and dark mode controller */}
        <div className={`p-4 border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} space-y-4`}>
          {/* User profile info */}
          <div className={`p-3 rounded-xl border flex items-center gap-3 ${
            isDarkMode ? 'bg-[#162535] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="h-8 w-8 rounded-full bg-[#00C9A7]/20 flex items-center justify-center border border-[#00C9A7]/30 shrink-0">
              <User className="h-4 w-4 text-[#00C9A7]" />
            </div>
            <div className="overflow-hidden">
              <span className={`text-xs font-bold block truncate ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {user.name}
              </span>
              <span className="text-[10px] text-slate-500 block truncate">
                {user.role}
              </span>
            </div>
          </div>

          {/* Theme control & Log out */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2.5 rounded-xl border hover:text-[#00C9A7] transition-all shrink-0 ${
                isDarkMode ? 'bg-[#162535] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500 shadow-sm'
              }`}
              title="Toggle theme mode"
              id="theme-toggle-btn"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={handleLogout}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold text-red-400 hover:bg-red-500/10 ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} transition-all`}
              id="logout-btn"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT MAIN SCROLLABLE CONTENT */}
      <main className="flex-1 flex flex-col min-w-0" id="reckoniq-main-stage">
        {/* Top header navigation (visual spacer) */}
        <header className={`h-16 px-8 border-b flex items-center justify-between ${
          isDarkMode ? 'bg-[#0D1B2A] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs italic">Workspace /</span>
            <span className={`text-xs font-semibold ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>Monthly Reconciliation (June 2026)</span>
          </div>
          <div className="flex items-center gap-2 text-xxs font-mono text-slate-500 uppercase tracking-widest">
            <ShieldCheck className="h-4.5 w-4.5 text-[#00C9A7]" />
            <span>Audit Stage Secure • UTC +5:30</span>
          </div>
        </header>

        {/* Dynamic Inner Tab Stage */}
        <div className="flex-1 overflow-y-auto p-8">
          {currentTab === 'dashboard' && <Dashboard isDarkMode={isDarkMode} />}
          {currentTab === 'upload' && <UploadPage isDarkMode={isDarkMode} />}
          {currentTab === 'reconciliation' && <ReconciliationPage isDarkMode={isDarkMode} />}
          {currentTab === 'reports' && <ReportsPage isDarkMode={isDarkMode} />}
          {currentTab === 'settings' && <SettingsPage isDarkMode={isDarkMode} />}
        </div>
      </main>
    </div>
  );
}
