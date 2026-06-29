/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { UserSettings, UserProfile } from '../types';
import { 
  Sun, 
  Moon, 
  Download, 
  Upload, 
  RotateCcw, 
  Bell, 
  Save, 
  User, 
  Globe, 
  BadgeAlert, 
  ShieldCheck,
  Check,
  Sparkles,
  Info
} from 'lucide-react';

interface SettingsProps {
  settings: UserSettings;
  setSettings: (s: UserSettings) => void;
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  onImport: (data: string) => boolean;
  onExport: () => void;
  onReset: () => void;
  addNotification: (msg: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  setSettings,
  profile,
  setProfile,
  onImport,
  onExport,
  onReset,
  addNotification
}) => {
  const isDark = settings.theme === 'dark';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Local Profile edits
  const [editProfile, setEditProfile] = useState<UserProfile>({ ...profile });
  const [isSaved, setIsSaved] = useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProfile.name.trim() || !editProfile.email.trim()) {
      addNotification('Name and Email cannot be empty.');
      return;
    }
    setProfile(editProfile);
    setIsSaved(true);
    addNotification('Identity credentials updated.');
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        // Quick basic validation
        if (!parsed.transactions || !Array.isArray(parsed.transactions)) {
          throw new Error('Invalid schema: Missing transactions array');
        }

        const success = onImport(text);
        if (success) {
          setImportStatus('success');
          addNotification('Ledger ledger backup restored.');
          setTimeout(() => setImportStatus('idle'), 4000);
        } else {
          setImportStatus('error');
        }
      } catch (err) {
        setImportStatus('error');
        addNotification('Backup Restoration Failed: Invalid JSON schema');
        setTimeout(() => setImportStatus('idle'), 4000);
      }
    };
    reader.readAsText(file);
  };

  const triggerBrowseFile = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      {/* Page Title */}
      <div>
        <h1 className={`text-3xl font-bold tracking-tight ${textMain}`}>Control Vault</h1>
        <p className={`${textTitle} text-sm mt-1`}>
          Configure your wealth workspace profile, active currency, and data backups.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Col: Identity & System Preferences (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Identity Card Profile */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/[0.01] pointer-events-none" />
            
            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2 mb-6`}>
              <User className="w-5 h-5 text-brand-primary" />
              <span>Identity Profile</span>
            </h3>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className={`text-xs font-semibold ${textTitle}`}>Display Name</label>
                  <input
                    type="text"
                    value={editProfile.name}
                    onChange={e => setEditProfile({ ...editProfile, name: e.target.value })}
                    placeholder="Enter name"
                    className={`w-full px-3.5 py-3 rounded-xl border ${borderStyle} bg-slate-500/5 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 text-sm ${textMain}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={`text-xs font-semibold ${textTitle}`}>Email Credentials</label>
                  <input
                    type="email"
                    value={editProfile.email}
                    onChange={e => setEditProfile({ ...editProfile, email: e.target.value })}
                    placeholder="Enter email address"
                    className={`w-full px-3.5 py-3 rounded-xl border ${borderStyle} bg-slate-500/5 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 text-sm ${textMain}`}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-brand-primary hover:brightness-110 text-white font-semibold text-xs transition cursor-pointer flex items-center gap-2 active:scale-95 shadow-md shadow-brand-primary/10"
                >
                  {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{isSaved ? 'Credentials Saved' : 'Update Identity'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* System Workspace Settings */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2 mb-6`}>
              <Globe className="w-5 h-5 text-cyan-500" />
              <span>Workspace Parameters</span>
            </h3>

            <div className="space-y-6">
              {/* Theme Toggle Button Card */}
              <div className={`flex items-center justify-between p-4 rounded-2xl border ${borderStyle} bg-slate-500/5`}>
                <div>
                  <h4 className={`text-sm font-bold ${textMain}`}>Visual Mode</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Toggle between Dark and Light mode instantly</p>
                </div>
                <button
                  onClick={() => {
                    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
                    setSettings({ ...settings, theme: nextTheme });
                    addNotification(`Visual Theme set to ${nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}`);
                  }}
                  className={`w-14 h-8 rounded-full p-1 relative transition duration-300 flex items-center cursor-pointer ${isDark ? 'bg-brand-primary' : 'bg-slate-300'}`}
                >
                  <div className={`w-6 h-6 rounded-full bg-white shadow flex items-center justify-center transition duration-300 transform ${isDark ? 'translate-x-6' : 'translate-x-0'}`}>
                    {isDark ? <Moon className="w-3.5 h-3.5 text-brand-primary" /> : <Sun className="w-3.5 h-3.5 text-yellow-500" />}
                  </div>
                </button>
              </div>

              {/* Theme Preset Selection Grid */}
              <div className={`p-4 rounded-2xl border ${borderStyle} bg-slate-500/5 space-y-4`}>
                <div>
                  <h4 className={`text-sm font-bold ${textMain} flex items-center gap-1.5`}>
                    <Sparkles className="w-4 h-4 text-brand-primary" />
                    <span>Holographic Theme Preset</span>
                  </h4>
                  <p className="text-slate-400 text-xs mt-0.5">Select a luxury color space preset for your workspace</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'classic-cobalt', label: 'Classic Cobalt', desc: 'Sleek premium indigo and blue deeps', color: 'from-blue-600 to-indigo-600 border-blue-500/30' },
                    { id: 'cyber-emerald', label: 'Cyber Emerald', desc: 'Futuristic quantum green matrix', color: 'from-emerald-500 to-teal-500 border-emerald-500/30' },
                    { id: 'neon-amethyst', label: 'Neon Amethyst', desc: 'Vibrant neon synthwave magenta', color: 'from-purple-500 to-pink-500 border-purple-500/30' },
                    { id: 'sunset-gold', label: 'Sunset Gold', desc: 'Polished gold and copper sands', color: 'from-yellow-500 to-rose-500 border-yellow-500/30' },
                    { id: 'noir-obsidian', label: 'Noir Obsidian', desc: 'Ultra stealth high-contrast obsidian', color: 'from-zinc-700 to-slate-900 border-zinc-700/30' }
                  ].map(preset => {
                    const isSelected = settings.themePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSettings({ ...settings, themePreset: preset.id as any });
                          addNotification(`Workspace shader morphed to ${preset.label}!`);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all duration-300 flex items-start gap-3 cursor-pointer ${isSelected ? 'border-brand-primary bg-brand-primary/10 shadow-lg shadow-brand-primary/5' : `${borderStyle} hover:bg-slate-500/5`}`}
                      >
                        <div className={`w-5 h-5 rounded-lg bg-gradient-to-tr ${preset.color} flex-shrink-0 mt-0.5 border`} />
                        <div className="min-w-0">
                          <p className={`text-xs font-bold ${textMain} leading-tight`}>{preset.label}</p>
                          <p className="text-[10px] text-slate-400 mt-1 leading-snug">{preset.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Currency Selector */}
              <div className={`flex items-center justify-between p-4 rounded-2xl border ${borderStyle} bg-slate-500/5`}>
                <div>
                  <h4 className={`text-sm font-bold ${textMain}`}>Active Currency</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Choose your base denomination index symbol</p>
                </div>
                <div className="flex gap-1 bg-slate-500/10 p-1.5 rounded-xl border border-slate-800/10">
                  {(['₹', '$', '€', '£'] as const).map(curr => (
                    <button
                      key={curr}
                      onClick={() => {
                        setSettings({ ...settings, currency: curr });
                        addNotification(`Workspace Base Currency indexed to ${curr}`);
                      }}
                      className={`w-9 h-9 rounded-lg font-mono text-xs font-bold transition flex items-center justify-center cursor-pointer ${settings.currency === curr ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/10' : 'text-slate-400 hover:text-white'}`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notification Toggles */}
              <div className={`flex items-center justify-between p-4 rounded-2xl border ${borderStyle} bg-slate-500/5`}>
                <div>
                  <h4 className={`text-sm font-bold ${textMain}`}>Operational Toasts</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Receive interactive live confirmations for actions</p>
                </div>
                <button
                  onClick={() => {
                    setSettings({ ...settings, notifications: !settings.notifications });
                  }}
                  className={`w-14 h-8 rounded-full p-1 relative transition duration-300 flex items-center cursor-pointer ${settings.notifications ? 'bg-brand-primary' : 'bg-slate-300'}`}
                >
                  <div className={`w-6 h-6 rounded-full bg-white shadow flex items-center justify-center transition duration-300 transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0'}`}>
                    <Bell className={`w-3.5 h-3.5 ${settings.notifications ? 'text-brand-primary animate-bounce' : 'text-slate-400'}`} />
                  </div>
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Col: Vault Backup Restorations & Wipe Out (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Vault backups storage controls */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/[0.01] pointer-events-none" />

            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2 mb-4`}>
              <ShieldCheck className="w-5 h-5 text-purple-500" />
              <span>Vault Backups</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Your financial ledger resides purely inside your browser cache. Secure your wealth reports regularly.
            </p>

            <div className="space-y-4">
              {/* Export Trigger */}
              <button
                onClick={onExport}
                className="w-full py-3 px-4 rounded-xl border border-blue-500/10 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 text-xs font-semibold flex items-center justify-between transition cursor-pointer active:scale-98"
              >
                <div className="flex items-center gap-2">
                  <Download className="w-4.5 h-4.5" />
                  <span>Secure Local Vault (.JSON)</span>
                </div>
                <Sparkles className="w-3.5 h-3.5 text-blue-500/50" />
              </button>

              {/* Import trigger */}
              <div 
                className={`border-2 border-dashed ${importStatus === 'success' ? 'border-emerald-500/40 bg-emerald-500/5' : importStatus === 'error' ? 'border-rose-500/40 bg-rose-500/5' : 'border-slate-800/40 bg-slate-500/5 hover:border-slate-700/60'} rounded-xl p-4 text-center transition cursor-pointer`}
                onClick={triggerBrowseFile}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportFile}
                  accept=".json"
                  className="hidden"
                />
                <Upload className={`w-7 h-7 mx-auto mb-2 ${importStatus === 'success' ? 'text-emerald-500' : importStatus === 'error' ? 'text-rose-500' : 'text-slate-500'}`} />
                <h4 className={`text-xs font-bold ${textMain}`}>
                  {importStatus === 'success' ? 'Vault Restored Successfully' : importStatus === 'error' ? 'Restoration Failed' : 'Restore Backup (.JSON)'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  Click to browse and upload backup files
                </p>
              </div>
            </div>
          </div>

          {/* Destructive factory wipe card */}
          <div className={`p-6 rounded-[28px] ${panelClass} border border-rose-500/10 bg-rose-500/[0.02] relative overflow-hidden`}>
            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2 mb-4`}>
              <BadgeAlert className="w-5 h-5 text-rose-500" />
              <span>Factory Reset</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Clearing your ledger cache permanently wipes your transaction history. This cannot be undone. Seed dataset will reload.
            </p>

            <button
              onClick={() => {
                if (window.confirm('WARNING: Permanent depletion action. Wipe out complete database ledger now?')) {
                  onReset();
                }
              }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-semibold text-xs shadow-lg shadow-rose-500/15 transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Deplete Ledger Cache</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
