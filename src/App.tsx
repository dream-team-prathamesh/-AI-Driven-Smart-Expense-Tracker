/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, UserSettings, UserProfile, ActiveTab } from './types';
import { 
  INITIAL_SETTINGS, 
  INITIAL_TRANSACTIONS 
} from './data';
import { Dashboard } from './components/Dashboard';
import { Transactions } from './components/Transactions';
import { Analytics } from './components/Analytics';
import { Settings } from './components/Settings';
import { About } from './components/About';
import { TransactionModal } from './components/TransactionModal';
import { 
  LayoutDashboard, 
  Layers, 
  BarChart3, 
  Settings as SettingsIcon, 
  Info, 
  Menu, 
  X, 
  Bell, 
  Sparkles,
  CheckCircle,
  Activity,
  Flame
} from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export default function App() {
  // --- 1. STATE INITIALIZATION ---
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('ste_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.themePreset) {
        parsed.themePreset = 'classic-cobalt';
      }
      return parsed;
    }
    return INITIAL_SETTINGS;
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('ste_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.themePreset) {
        parsed.themePreset = 'classic-cobalt';
      }
      return parsed;
    }
    return {
      name: 'Prathamesh Patil',
      email: 'prathameshagalave38@gmail.com',
      currency: '₹',
      theme: 'dark',
      themePreset: 'classic-cobalt',
      language: 'English',
      avatar: ''
    };
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('ste_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  // Mobile sidebar menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Custom Toast Toasts system
  const [toasts, setToasts] = useState<Toast[]>([]);

  // --- 2. LOCAL STORAGE PERSISTENCE SYNC ---
  useEffect(() => {
    localStorage.setItem('ste_settings', JSON.stringify(settings));
    localStorage.setItem('ste_profile', JSON.stringify(profile));
  }, [settings, profile]);

  useEffect(() => {
    localStorage.setItem('ste_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Handle active theme class on root document
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.remove('light');
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      root.style.colorScheme = 'light';
    }
  }, [settings.theme]);

  // Handle active theme preset classes on root document
  useEffect(() => {
    const root = document.documentElement;
    const presets = [
      'theme-classic-cobalt',
      'theme-cyber-emerald',
      'theme-midnight-amethyst',
      'theme-solar-gold',
      'theme-crimson-ruby'
    ];
    presets.forEach(p => root.classList.remove(p));
    
    const activePreset = settings.themePreset || 'classic-cobalt';
    root.classList.add(`theme-${activePreset}`);
  }, [settings.themePreset]);

  // --- 3. HELPER OPERATORS ---
  const addNotification = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    if (!settings.notifications) return;
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleSaveTransaction = (payload: Omit<Transaction, 'id'> & { id?: string | number }) => {
    if (payload.id !== undefined) {
      // Edit mode
      setTransactions(prev => prev.map(t => t.id === payload.id ? { ...t, ...payload } : t));
    } else {
      // Add mode
      const newTx: Transaction = {
        ...payload,
        id: Math.random().toString(36).substring(2, 9)
      };
      setTransactions(prev => [newTx, ...prev]);
    }
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string | number) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    addNotification('Transaction permanently deleted from ledger.', 'warning');
  };

  const handleExportData = () => {
    const dataObj = {
      version: '2.0',
      exporter: profile.name,
      exportedAt: new Date().toISOString(),
      transactions,
      settings,
      profile
    };
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ste_vault_backup_${new Date().toISOString().substring(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    addNotification('Wealth ledger backup archived successfully.', 'success');
  };

  const handleImportData = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.transactions && Array.isArray(parsed.transactions)) {
        setTransactions(parsed.transactions);
      }
      if (parsed.settings) {
        setSettings(prev => ({ ...prev, ...parsed.settings }));
      }
      if (parsed.profile) {
        setProfile(prev => ({ ...prev, ...parsed.profile }));
      }
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleResetData = () => {
    localStorage.clear();
    setTransactions(INITIAL_TRANSACTIONS);
    setSettings(INITIAL_SETTINGS);
    setProfile({
      name: 'Prathamesh Patil',
      email: 'prathameshagalave38@gmail.com',
      currency: '₹',
      theme: 'dark',
      language: 'English',
      avatar: ''
    });
    setActiveTab('dashboard');
    addNotification('Ledger ledger reset to default seed dataset.', 'info');
  };

  // Switch content view
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            transactions={transactions} 
            settings={settings} 
            profile={profile}
            setActiveTab={setActiveTab}
            onOpenAddModal={() => {
              setEditingTransaction(null);
              setIsAddModalOpen(true);
            }}
            onExport={handleExportData}
            setEditingTransaction={(t) => {
              setEditingTransaction(t);
              setIsAddModalOpen(true);
            }}
          />
        );
      case 'transactions':
        return (
          <Transactions 
            transactions={transactions} 
            settings={settings}
            onOpenAddModal={() => {
              setEditingTransaction(null);
              setIsAddModalOpen(true);
            }}
            setEditingTransaction={(t) => {
              setEditingTransaction(t);
              setIsAddModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'analytics':
        return <Analytics transactions={transactions} settings={settings} />;
      case 'settings':
        return (
          <Settings 
            settings={settings} 
            setSettings={setSettings}
            profile={profile}
            setProfile={setProfile}
            onImport={handleImportData}
            onExport={handleExportData}
            onReset={handleResetData}
            addNotification={addNotification}
          />
        );
      case 'about':
        return <About profile={profile} settings={settings} transactions={transactions} />;
    }
  };

  const isDark = settings.theme === 'dark';
  const bgClass = isDark ? 'dark-bg-mesh' : 'light-bg-mesh';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  const menuItems = [
    { id: 'dashboard', label: 'Summary', icon: LayoutDashboard },
    { id: 'transactions', label: 'Wealth Ledger', icon: Layers },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Control Vault', icon: SettingsIcon },
    { id: 'about', label: 'Specs Info', icon: Info },
  ] as const;

  return (
    <div className={`min-h-screen ${bgClass} transition-all duration-500 relative flex flex-col md:flex-row text-slate-100 overflow-x-hidden`}>
      
      {/* Dynamic Futuristic 3D Grid Backdrop */}
      {isDark && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-[10%] left-0 right-0 h-[60%] perspective-grid opacity-35" />
          <div className="absolute -bottom-[20%] left-0 right-0 h-[60%] perspective-grid opacity-25" />
        </div>
      )}
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col w-64 m-6 rounded-[28px] ${panelClass} border ${borderStyle} p-6 flex-shrink-0 relative overflow-hidden z-20 h-[calc(100vh-48px)] justify-between`}>
        {/* Branding Title */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 py-1.5 px-1.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg shadow-brand-primary/20">
              <Flame className="w-5.5 h-5.5 text-white animate-pulse" />
            </div>
            <div>
              <h2 className={`text-base font-bold ${textMain} tracking-tight`}>Smart Ledger</h2>
              <span className="text-[10px] font-bold text-brand-primary tracking-widest uppercase">Version 2.0</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4.5 py-3.5 rounded-2xl text-xs font-semibold tracking-wide transition duration-300 relative cursor-pointer ${isActive ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/15' : `${textTitle} hover:text-white hover:bg-slate-500/5`}`}
                >
                  <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Visual Card */}
        <div className={`p-4 rounded-2xl border ${borderStyle} bg-slate-500/5 flex items-center gap-3 relative overflow-hidden`}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-extrabold text-xs shadow">
            {profile.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h4 className={`text-xs font-bold ${textMain} truncate`}>{profile.name}</h4>
            <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Elite Tier</span>
          </div>
        </div>
      </aside>

      {/* Mobile Header Menu Bar */}
      <header className={`md:hidden flex items-center justify-between p-4 m-4 rounded-2xl ${panelClass} border ${borderStyle} z-30`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white">
            <Flame className="w-4.5 h-4.5" />
          </div>
          <h2 className={`text-sm font-bold ${textMain} tracking-tight`}>Smart Ledger</h2>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`p-2.5 rounded-xl border ${borderStyle} ${textMain} hover:bg-slate-500/5 cursor-pointer`}
        >
          {mobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
        </button>
      </header>

      {/* Mobile Drawer Navigation Sidebar */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 backdrop-blur-md bg-black/60 flex justify-end animate-fadeIn">
          <div className={`w-3/4 max-w-xs h-full p-6 ${panelClass} flex flex-col justify-between shadow-2xl`}>
            <div className="space-y-8">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white">
                    <Flame className="w-4.5 h-4.5" />
                  </div>
                  <h2 className={`text-xs font-bold ${textMain}`}>Smart Ledger</h2>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-500/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4.5 py-3.5 rounded-2xl text-xs font-semibold tracking-wide transition duration-300 cursor-pointer ${isActive ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/15' : `${textTitle} hover:bg-slate-500/5`}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className={`p-4 rounded-xl border ${borderStyle} bg-slate-500/5 flex items-center gap-3`}>
              <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center text-white font-bold text-xs">
                {profile.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className={`text-xs font-bold ${textMain}`}>{profile.name}</h4>
                <span className="text-[9px] text-slate-400">Elite Account</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MAIN CORE PANEL VIEWPORT --- */}
      <main className="flex-grow p-4 md:p-6 lg:p-8 overflow-y-auto max-h-screen relative z-10">
        {/* Dynamic Nav Header Status Row */}
        <div className={`hidden md:flex justify-between items-center mb-8 p-4 rounded-2xl ${panelClass} border ${borderStyle}`}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Activity className="w-4 h-4 text-brand-primary animate-pulse" />
            <span>Vault Node: Active Cache (60 FPS)</span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Bell trigger message */}
            <button 
              onClick={() => addNotification('Diagnostic report checked: Secure vault cache.', 'info')}
              className={`p-2 rounded-xl border ${borderStyle} text-slate-400 hover:text-white cursor-pointer relative transition-colors`}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-brand-primary animate-ping" />
            </button>
            
            <div className={`h-8 w-px bg-slate-800/40`} />
 
            <div className="flex items-center gap-2.5">
              <span className={`text-xs font-semibold ${textMain}`}>{profile.name}</span>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white text-xs font-bold shadow">
                {profile.name.substring(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Tab content renderer inside transition canvas */}
        <div className="focus:outline-none min-h-[calc(100vh-180px)]">
          {renderTabContent()}
        </div>
      </main>

      {/* Add / Edit Transaction Modal Overlay */}
      <TransactionModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTransaction(null);
        }}
        settings={settings}
        editingTransaction={editingTransaction}
        onSave={handleSaveTransaction}
        addNotification={addNotification}
      />

      {/* --- GLOBAL TOAST SYSTEM PANEL --- */}
      <div className="fixed top-4 right-4 z-50 space-y-3.5 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-4 rounded-2xl ${panelClass} border border-blue-500/10 shadow-2xl pointer-events-auto transform translate-x-0 transition-transform duration-300 animate-slideIn`}
          >
            <div className="mt-0.5">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="flex-1">
              <p className={`text-xs font-bold ${textMain}`}>{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
