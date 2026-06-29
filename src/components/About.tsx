/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile, UserSettings, Transaction } from '../types';
import { 
  Shield, 
  Info, 
  Sparkles, 
  Activity, 
  Layers, 
  CheckCircle2, 
  Smartphone,
  Cpu,
  Brain,
  MessageSquareQuote,
  Flame
} from 'lucide-react';

interface AboutProps {
  profile: UserProfile;
  settings: UserSettings;
  transactions: Transaction[];
}

export const About: React.FC<AboutProps> = ({ profile, settings, transactions }) => {
  const isDark = settings.theme === 'dark';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  // Stats summaries
  const totalWealth = transactions
    .reduce((sum, t) => sum + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);

  const statsList = [
    { label: 'Active Ledger Entries', value: transactions.length, icon: Layers, color: 'text-blue-500' },
    { label: 'Net Indexed Liquidity', value: `${settings.currency}${totalWealth.toLocaleString()}`, icon: Activity, color: 'text-emerald-500' },
    { label: 'Vault Configuration', value: 'Local Cache', icon: Shield, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      {/* Top Header Banner */}
      <div>
        <h1 className={`text-3xl font-bold tracking-tight ${textMain}`}>Workspace Information</h1>
        <p className={`${textTitle} text-sm mt-1`}>
          Aesthetic profile credentials, development standards, and future product roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Visual Profile Card (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* High Fidelity Identity Card */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden group`}>
            {/* Ambient visual gradient layer */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-blue-500/10 to-purple-500/15 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col items-center text-center py-4">
              {/* Profile Avatar Glow Rings */}
              <div className="relative w-24 h-24 flex items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 p-1 group-hover:scale-105 transition-transform duration-300 shadow-xl shadow-blue-500/20">
                <div className={`w-full h-full rounded-full ${isDark ? 'bg-slate-900' : 'bg-slate-50'} flex items-center justify-center`}>
                  <span className="text-3xl font-extrabold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">
                    {profile.name.substring(0, 2).toUpperCase()}
                  </span>
                </div>
                {/* Premium Active Badge */}
                <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center shadow-lg" title="Workspace Active">
                  <Flame className="w-3 h-3 text-white animate-pulse" />
                </span>
              </div>

              <h3 className={`text-xl font-bold ${textMain} mt-5 tracking-tight`}>{profile.name}</h3>
              <p className="text-xs text-blue-500 font-medium mt-1">{profile.email}</p>
              
              <div className="mt-2.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-500 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Elite FinTech Tier</span>
              </div>
            </div>

            {/* Profile Statistics Block */}
            <div className={`mt-6 border-t ${borderStyle} pt-5 space-y-4`}>
              {statsList.map((st) => (
                <div key={st.label} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2.5">
                    <st.icon className={`w-4 h-4 ${st.color}`} />
                    <span className={textTitle}>{st.label}</span>
                  </div>
                  <span className={`font-bold ${textMain} font-mono`}>{st.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Core Framework specifications */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <h3 className={`text-sm font-bold uppercase tracking-wider ${textTitle} mb-4 flex items-center gap-1.5`}>
              <Cpu className="w-4.5 h-4.5 text-blue-500" />
              <span>Specification Protocol</span>
            </h3>

            <div className="space-y-3 text-xs leading-relaxed text-slate-400">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>**Modern React Setup**: Harnesses React 19 and Vite for instant build cycles and high-fidelity modular rendering.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>**Tailwind CSS v4 Integration**: Utilizes full-featured `@tailwindcss/vite` utility engine for fluid layouts.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>**Local Vault Cache**: Features immediate browser LocalStorage persistence with validation layers.</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: About App & Vision Roadmap (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* About this app luxury overview card */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <h2 className={`text-xl font-bold ${textMain} tracking-tight flex items-center gap-2 mb-4`}>
              <Info className="w-5.5 h-5.5 text-blue-500" />
              <span>The 3D Vision Paradigm</span>
            </h2>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Smart Expense Tracker represents a masterpiece visual layout, elevating typical flat spreadsheets into a rich, tactile, and immersive financial flight deck. 
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              By combining glassmorphic transparency layers, soft shadows, custom-shaded SVG trend matrices, and floating lift animations, the interface delivers a world-class workspace modeled after Stripe, Revolut, and Apple Vision Pro.
            </p>

            <div className="mt-5 p-4 rounded-xl bg-slate-500/5 border border-slate-800/10 flex items-start gap-3">
              <MessageSquareQuote className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] italic text-slate-400 leading-normal">
                "Personal finance is 80% behavior and 20% mechanics. A premium, tactile workspace turns mundane cash tracking into an elite, engaging experience."
              </p>
            </div>
          </div>

          {/* Product Vision Roadmap Card */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2 mb-5`}>
              <Brain className="w-5.5 h-5.5 text-purple-500 animate-pulse" />
              <span>Development Horizons</span>
            </h3>

            <div className="space-y-4">
              {/* Roadmap Item 1 */}
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 flex-shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${textMain}`}>Optical OCR Receipt Parsing</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Utilize mobile scanner vision APIs to parse receipts automatically and extract prices, tax rates, and classifications.
                  </p>
                </div>
              </div>

              {/* Roadmap Item 2 */}
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 flex-shrink-0">
                  <Brain className="w-4 h-4" />
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${textMain}`}>Gemini-Powered Budget Forecasts</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Integrate local neural models to examine spending anomalies and deliver real-time wealth retention suggestions.
                  </p>
                </div>
              </div>

              {/* Roadmap Item 3 */}
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-500 flex-shrink-0">
                  <Activity className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${textMain}`}>Secured Bank Open Ledger Syncs</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Connect verified accounts with Open Banking APIs for hands-free real-time financial tracking.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
