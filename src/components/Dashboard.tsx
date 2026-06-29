/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, UserSettings, UserProfile, ActiveTab } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../data';
import { TiltCard } from './TiltCard';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Plus,
  ArrowRight,
  Sparkles,
  Download,
  Calendar,
  Layers,
  ChevronRight,
  RotateCcw,
  Eye,
  Shield,
  Fingerprint,
  Layers as LayersIcon,
  CreditCard
} from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  settings: UserSettings;
  profile: UserProfile;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenAddModal: () => void;
  onExport: () => void;
  setEditingTransaction: (t: Transaction | null) => void;
}

// Custom hook to animate counters
const AnimatedCounter: React.FC<{ value: number; currency: string; decimals?: number }> = ({ value, currency, decimals = 0 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setDisplayValue(end);
      return;
    }

    const duration = 1000; // 1s animation
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad
      const easeProgress = progress * (2 - progress);
      const current = start + (end - start) * easeProgress;
      
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  return (
    <span className="font-mono tracking-tight">
      {currency}{displayValue.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({
  transactions,
  settings,
  profile,
  setActiveTab,
  onOpenAddModal,
  onExport,
  setEditingTransaction
}) => {
  const currency = settings.currency;

  // Calculate calculations
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    currentBalance: 0,
    savings: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
    savingsRate: 0,
  });

  useEffect(() => {
    // Current date logic for monthly spent
    const now = new Date();
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let totalInc = 0;
    let totalExp = 0;
    let mInc = 0;
    let mExp = 0;

    transactions.forEach(t => {
      const amount = Number(t.amount);
      const tMonth = t.date.substring(0, 7); // YYYY-MM

      if (t.type === 'income') {
        totalInc += amount;
        if (tMonth === currentMonthStr) {
          mInc += amount;
        }
      } else {
        totalExp += amount;
        if (tMonth === currentMonthStr) {
          mExp += amount;
        }
      }
    });

    const bal = totalInc - totalExp;
    const sav = Math.max(0, bal);
    const sRate = totalInc > 0 ? Math.round((sav / totalInc) * 100) : 0;

    setStats({
      totalIncome: totalInc,
      totalExpense: totalExp,
      currentBalance: bal,
      savings: sav,
      monthlyIncome: mInc,
      monthlyExpense: mExp,
      savingsRate: sRate
    });
  }, [transactions]);

  // Category Breakdown Calculations for Expenses
  const categoryBreakdown = EXPENSE_CATEGORIES.map(cat => {
    const totalCatExp = transactions
      .filter(t => t.type === 'expense' && t.category === cat.name)
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return {
      ...cat,
      amount: totalCatExp,
    };
  })
  .filter(cat => cat.amount > 0)
  .sort((a, b) => b.amount - a.amount);

  const totalFilteredExpense = categoryBreakdown.reduce((sum, c) => sum + c.amount, 0);

  // Recent 5 Transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const isDark = settings.theme === 'dark';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  // --- 3D Interactive Card Model State ---
  const [cardStyle, setCardStyle] = useState<'hologram' | 'carbon-dark' | 'glass-neon' | 'lux-gold'>('hologram');
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-bold tracking-tight ${textMain} flex items-center gap-2`}>
            Premium Workspace <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
          </h1>
          <p className={`${textTitle} text-sm mt-1`}>
            Here is your live financial summary. Keep track of your wealth, luxury style.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-semibold px-5 py-3 rounded-2xl lift-effect shadow-lg shadow-brand-primary/20 active:scale-95 transition cursor-pointer"
            id="quick-add-btn"
          >
            <Plus className="w-5 h-5" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* --- HEROIC 3D ASSETS WORKSPACE --- */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch p-6 rounded-[32px] border ${borderStyle} ${isDark ? 'bg-gradient-to-br from-slate-950/45 via-brand-primary/5 to-slate-900/35' : 'bg-gradient-to-br from-white/90 via-slate-50 to-brand-primary/5'} shadow-xl relative overflow-hidden z-10`}>
        {/* Ambient lighting accents matching the theme */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-primary/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-brand-secondary/5 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Info Column (lg:col-span-7) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] uppercase font-bold tracking-widest text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full border border-brand-primary/20 flex items-center gap-1">
                <Fingerprint className="w-3.5 h-3.5" />
                <span>3D MODEL COMPLIANT</span>
              </span>
              <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1 animate-pulse">
                <Shield className="w-3.5 h-3.5" />
                <span>SECURED CORE NODE</span>
              </span>
            </div>
            
            <h2 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${textMain}`}>
              Simulated 3D Asset Vault
            </h2>
            <p className={`${textTitle} text-sm leading-relaxed max-w-xl`}>
              This simulated virtual asset card is linked directly to your active Available Liquidity reserves. Flip, tilt, and morph the physical design shell in real-time.
            </p>
          </div>

          {/* Interactive controls */}
          <div className="space-y-4 pt-2">
            <div>
              <h4 className={`text-[10px] font-bold uppercase tracking-wider ${textTitle} mb-3`}>
                Select Card Shell Material (3D Shader)
              </h4>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { id: 'hologram', label: 'Hologram Glass', color: 'from-blue-500 via-indigo-500 to-purple-500' },
                  { id: 'carbon-dark', label: 'Carbon Matrix', color: 'from-zinc-800 to-black' },
                  { id: 'glass-neon', label: 'Glassmorphic Neon', color: 'from-slate-900/50 via-pink-500/10 to-indigo-500/50' },
                  { id: 'lux-gold', label: 'Polished Gold', color: 'from-yellow-600 via-amber-500 to-yellow-700' }
                ].map(style => (
                  <button
                    key={style.id}
                    onClick={() => setCardStyle(style.id as any)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all duration-300 flex items-center gap-2 cursor-pointer ${cardStyle === style.id ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-lg shadow-brand-primary/5' : `${borderStyle} hover:bg-slate-500/5 text-slate-400 hover:text-white`}`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-gradient-to-tr ${style.color} border border-white/20`} />
                    <span>{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setIsCardFlipped(!isCardFlipped)}
                className="px-4 py-2.5 rounded-xl bg-brand-primary hover:brightness-110 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-brand-primary/20"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Flip 3D Card</span>
              </button>

              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${autoRotate ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : `${borderStyle} ${textMain} hover:bg-slate-500/5`}`}
              >
                <Eye className="w-4 h-4" />
                <span>{autoRotate ? 'Auto Float: ON' : 'Auto Float: OFF'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3D Card Canvas Column (lg:col-span-5) */}
        <div className="lg:col-span-5 flex items-center justify-center py-6 min-h-[260px]">
          <div className="relative w-full max-w-[340px] aspect-[1.58/1] perspective-[1000px] cursor-grab active:cursor-grabbing group">
            {/* Holographic glowing back aura */}
            <div className={`absolute -inset-1.5 rounded-[24px] blur-xl opacity-35 transition duration-500 group-hover:opacity-55 -z-10 ${
              cardStyle === 'hologram' ? 'bg-gradient-to-r from-blue-500 to-indigo-500' :
              cardStyle === 'carbon-dark' ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
              cardStyle === 'glass-neon' ? 'bg-gradient-to-r from-pink-500 to-indigo-500' :
              'bg-gradient-to-r from-yellow-500 to-amber-500'
            }`} />

            {/* Interactive Double-Sided Flipping Box */}
            <div 
              style={{
                transform: `rotateY(${isCardFlipped ? '180deg' : '0deg'}) ${autoRotate ? 'rotateX(5deg)' : ''}`,
                transformStyle: 'preserve-3d',
                transition: 'transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
              }}
              className={`w-full h-full relative ${autoRotate ? 'animate-bounce' : ''}`}
            >
              
              {/* === CARD FRONT FACE === */}
              <TiltCard 
                maxTilt={14} 
                glareOpacity={0.16}
                className="absolute inset-0 w-full h-full rounded-[24px] card-3d-tactile select-none overflow-hidden"
              >
                <div 
                  style={{ backfaceVisibility: 'hidden', transformStyle: 'preserve-3d' }}
                  className={`w-full h-full p-5 flex flex-col justify-between absolute inset-0 ${
                    cardStyle === 'hologram' ? 'bg-gradient-to-tr from-slate-900 via-indigo-950/70 to-blue-900 text-white border border-blue-500/20' :
                    cardStyle === 'carbon-dark' ? 'bg-gradient-to-tr from-stone-900 via-neutral-900 to-stone-950 text-emerald-400 border border-neutral-800' :
                    cardStyle === 'glass-neon' ? 'bg-slate-950/80 backdrop-blur-xl border border-pink-500/30 text-white' :
                    'bg-gradient-to-tr from-yellow-900 via-amber-950/90 to-yellow-850 text-amber-100 border border-yellow-500/30'
                  }`}
                >
                  {/* Subtle shader grid background overlays */}
                  {cardStyle === 'carbon-dark' && (
                    <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #10B981 1px, transparent 1.5px)', backgroundSize: '12px 12px' }} />
                  )}
                  {cardStyle === 'hologram' && (
                    <div className="absolute inset-0 opacity-20 pointer-events-none bg-gradient-to-b from-transparent via-white/5 to-transparent skew-y-12" />
                  )}

                  {/* Top row: Brand & Chip */}
                  <div className="flex justify-between items-start" style={{ transform: 'translateZ(30px)' }}>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-brand-secondary" />
                      <span className="text-[10px] font-extrabold uppercase tracking-widest font-mono">Vault Pay</span>
                    </div>
                    {/* Simulated Golden metallic Chip */}
                    <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-yellow-300 via-yellow-400 to-amber-300 border border-yellow-200/50 p-1 flex flex-col justify-between overflow-hidden shadow-inner relative">
                      <div className="absolute inset-x-0 top-1.5 h-px bg-yellow-600/30" />
                      <div className="absolute inset-x-0 bottom-1.5 h-px bg-yellow-600/30" />
                      <div className="absolute inset-y-0 left-3.5 w-px bg-yellow-600/30" />
                      <div className="absolute inset-y-0 right-3.5 w-px bg-yellow-600/30" />
                      <div className="w-full h-full rounded border border-yellow-600/10" />
                    </div>
                  </div>

                  {/* Center row: Balance and Visa Logo */}
                  <div className="space-y-1 mt-4" style={{ transform: 'translateZ(40px)' }}>
                    <span className="text-[8px] uppercase tracking-widest text-slate-400 font-semibold">Available Liquidity</span>
                    <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight font-mono">
                      {currency}{(stats.currentBalance).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </h3>
                  </div>

                  {/* Bottom row: Cardholder Name, Date, Contactless Sign */}
                  <div className="flex justify-between items-end" style={{ transform: 'translateZ(30px)' }}>
                    <div>
                      <span className="text-[7px] uppercase tracking-widest text-slate-400 font-mono">CARDHOLDER</span>
                      <p className="text-xs font-bold tracking-wide uppercase font-sans truncate max-w-[140px]">
                        {profile.name}
                      </p>
                    </div>
                    
                    <div className="text-center">
                      <span className="text-[7px] uppercase tracking-widest text-slate-400 font-mono">EXPIRES</span>
                      <p className="text-xs font-bold tracking-widest font-mono">12/30</p>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shadow shadow-black/10">
                      <div className="relative flex items-center justify-center">
                        <div className="w-3.5 h-3.5 rounded-full bg-brand-primary opacity-75" />
                        <div className="w-3.5 h-3.5 rounded-full bg-brand-secondary opacity-75 -ml-1.5" />
                      </div>
                    </div>
                  </div>

                </div>
              </TiltCard>

              {/* === CARD BACK FACE === */}
              <div 
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                className={`absolute inset-0 w-full h-full rounded-[24px] select-none overflow-hidden shadow-2xl p-5 flex flex-col justify-between border ${
                  cardStyle === 'hologram' ? 'bg-gradient-to-bl from-slate-900 via-indigo-950 to-blue-950 text-white border-blue-500/20' :
                  cardStyle === 'carbon-dark' ? 'bg-gradient-to-bl from-neutral-900 via-zinc-900 to-neutral-950 text-emerald-400 border-neutral-800' :
                  cardStyle === 'glass-neon' ? 'bg-slate-950 backdrop-blur-xl border-pink-500/20 text-white' :
                  'bg-gradient-to-bl from-yellow-950 via-amber-950 to-yellow-900 text-amber-100 border-yellow-500/20'
                }`}
              >
                {/* Magnetic Stripe */}
                <div className="absolute top-4 left-0 right-0 h-10 bg-slate-950/80" />

                <div className="mt-11 space-y-4">
                  {/* Signature Stripe */}
                  <div className="space-y-1">
                    <span className="text-[7px] uppercase tracking-widest text-slate-400 font-mono block">Signature panel</span>
                    <div className="w-full h-8 bg-white/95 rounded flex items-center justify-between px-3 text-slate-800 font-sans italic text-sm font-bold select-none relative">
                      <div className="absolute inset-0 bg-slate-100 opacity-50 skew-x-12" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #ddd, #ddd 2px, transparent 2px, transparent 10px)' }} />
                      <span className="relative z-10 font-mono tracking-wider">{profile.name}</span>
                      <span className="relative z-10 font-mono font-bold bg-slate-200 px-1.5 py-0.5 rounded text-[10px]">2026</span>
                    </div>
                  </div>

                  {/* Operational warnings */}
                  <div className="text-[7px] text-slate-400/80 leading-relaxed font-mono">
                    This simulated cryptographic asset node is authorized for VIP ledger operations. Keep private keys secured. If lost, redeploy ledger vault credentials from the factory settings module.
                  </div>
                </div>

                {/* Bottom line */}
                <div className="flex justify-between items-center text-[7px] text-slate-500 font-mono">
                  <span>HOLOGRAPHIC ENCRYPTED SECURE CARD</span>
                  <span>NODE: PAY-2026-X</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Grid: Six Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Balance */}
        <TiltCard maxTilt={10} className="h-full">
          <div className={`p-6 rounded-[28px] h-full ${panelClass} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/15 transition duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-medium ${textTitle}`}>Available Liquidity</span>
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-500">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <h3 className={`text-3xl font-bold ${textMain} tracking-tight`}>
              <AnimatedCounter value={stats.currentBalance} currency={currency} />
            </h3>
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-500 font-medium">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              <span>Net asset reserves</span>
            </div>
          </div>
        </TiltCard>

        {/* Card 2: Total Income */}
        <TiltCard maxTilt={10} className="h-full">
          <div className={`p-6 rounded-[28px] h-full ${panelClass} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-medium ${textTitle}`}>Cumulative Revenue</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500">
                <ArrowUpRight className="w-5 h-5 animate-bounce" />
              </div>
            </div>
            <h3 className={`text-3xl font-bold ${textMain} tracking-tight`}>
              <AnimatedCounter value={stats.totalIncome} currency={currency} />
            </h3>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-emerald-500">All-Time</span>
              <span>inflow stream</span>
            </div>
          </div>
        </TiltCard>

        {/* Card 3: Total Expense */}
        <TiltCard maxTilt={10} className="h-full">
          <div className={`p-6 rounded-[28px] h-full ${panelClass} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/15 transition duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-medium ${textTitle}`}>Total Outflows</span>
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 flex items-center justify-center text-rose-500">
                <ArrowDownRight className="w-5 h-5" />
              </div>
            </div>
            <h3 className={`text-3xl font-bold ${textMain} tracking-tight`}>
              <AnimatedCounter value={stats.totalExpense} currency={currency} />
            </h3>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-rose-500">All-Time</span>
              <span>cash disbursements</span>
            </div>
          </div>
        </TiltCard>

        {/* Card 4: Savings */}
        <TiltCard maxTilt={10} className="h-full">
          <div className={`p-6 rounded-[28px] h-full ${panelClass} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-medium ${textTitle}`}>Capital Accumulation</span>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center text-cyan-500">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <h3 className={`text-3xl font-bold ${textMain} tracking-tight`}>
              <AnimatedCounter value={stats.savings} currency={currency} />
            </h3>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-cyan-500">{stats.savingsRate}%</span>
              <span>cumulative wealth rate</span>
            </div>
          </div>
        </TiltCard>

        {/* Card 5: Monthly Income */}
        <TiltCard maxTilt={10} className="h-full">
          <div className={`p-6 rounded-[28px] h-full ${panelClass} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/15 transition duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-medium ${textTitle}`}>Monthly Receipts</span>
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-500">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <h3 className={`text-3xl font-bold ${textMain} tracking-tight`}>
              <AnimatedCounter value={stats.monthlyIncome} currency={currency} />
            </h3>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span>Month-to-date inflows</span>
            </div>
          </div>
        </TiltCard>

        {/* Card 6: Monthly Expense */}
        <TiltCard maxTilt={10} className="h-full">
          <div className={`p-6 rounded-[28px] h-full ${panelClass} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/15 transition duration-500" />
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-medium ${textTitle}`}>Monthly Overhead</span>
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-500">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>
            <h3 className={`text-3xl font-bold ${textMain} tracking-tight`}>
              <AnimatedCounter value={stats.monthlyExpense} currency={currency} />
            </h3>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span>Month-to-date spending</span>
            </div>
          </div>
        </TiltCard>

      </div>

      {/* Main Dashboard Layout Split: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Recent Transactions & Quick Actions (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Recent Transactions Section */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden flex flex-col h-full`}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className={`text-lg font-bold ${textMain} tracking-tight`}>Recent Inflow & Outflows</h3>
                <p className={`${textTitle} text-xs mt-0.5`}>Your last 5 ledger transactions</p>
              </div>
              <button
                onClick={() => setActiveTab('transactions')}
                className={`text-xs font-semibold flex items-center gap-1.5 text-blue-500 hover:text-blue-400 cursor-pointer group transition-colors`}
              >
                <span>View All Ledger</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-500/10 flex items-center justify-center text-slate-500 mb-3">
                  <Layers className="w-6 h-6" />
                </div>
                <h4 className={`text-sm font-semibold ${textMain}`}>Zero Transactions Added</h4>
                <p className={`text-xs ${textTitle} max-w-xs mt-1`}>
                  Start by adding your first transaction to view your custom visual ledger.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 flex-grow">
                {recentTransactions.map((t, index) => {
                  const isIncome = t.type === 'income';
                  // Find icon color for matching category
                  const categoryObj = (isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)
                    .find(c => c.name === t.category);
                  const catColor = categoryObj ? categoryObj.color : '#64748B';
                  const catIcon = categoryObj ? categoryObj.icon : 'HelpCircle';

                  return (
                    <div
                      key={t.id}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border ${borderStyle} hover:bg-slate-500/5 transition duration-300 group`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div 
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                          style={{ backgroundColor: `${catColor}1c`, color: catColor }}
                        >
                          <CategoryIcon name={catIcon} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-sm font-semibold ${textMain} truncate max-w-[150px] md:max-w-[220px]`}>
                            {t.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-slate-400 font-mono bg-slate-500/10 px-1.5 py-0.5 rounded-md">
                              {t.category}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className={`text-sm font-bold font-mono ${isIncome ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {isIncome ? '+' : '-'}{currency}{Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </p>
                          {t.notes && (
                            <p className="text-[10px] text-slate-400 max-w-[120px] truncate mt-0.5">
                              {t.notes}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            setEditingTransaction(t);
                            onOpenAddModal();
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-slate-500/10 opacity-0 group-hover:opacity-100 transition duration-300 cursor-pointer"
                          title="Edit Transaction"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
        </div>

        {/* Right Col: Savings Rate Circle & Category Breakdown (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Circular Savings Rate visualizer */}
          <div className={`p-6 rounded-[28px] ${panelClass} flex flex-col items-center justify-center text-center relative overflow-hidden`}>
            <div className="absolute top-0 left-0 w-full h-full bg-cyan-500/[0.02] pointer-events-none" />
            
            <h3 className={`text-sm font-semibold ${textTitle} mb-5 self-start`}>Wealth Retention Quotient</h3>

            <div className="relative w-40 h-40 flex items-center justify-center">
              {/* SVG Circle Progress */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className={isDark ? 'stroke-slate-800' : 'stroke-slate-200'}
                  strokeWidth="11"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-cyan-500 transition-all duration-1000 ease-out"
                  strokeWidth="11"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 70}
                  strokeDashoffset={2 * Math.PI * 70 * (1 - Math.min(100, stats.savingsRate) / 100)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className={`text-3xl font-extrabold ${textMain} font-mono tracking-tight`}>
                  {stats.savingsRate}%
                </span>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">
                  Retained
                </span>
              </div>
            </div>

            <div className="mt-5 w-full">
              <div className="flex justify-between text-xs font-semibold px-2">
                <span className="text-emerald-500">Inflows retained</span>
                <span className={textMain}>
                  {currency}{stats.savings.toLocaleString(undefined, { minimumFractionDigits: 0 })} / {currency}{stats.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                </span>
              </div>
              <p className={`${textTitle} text-xs mt-3 leading-relaxed max-w-xs mx-auto`}>
                High capital retention guarantees financial independence. Your wealth rate is <span className="font-semibold text-cyan-500">{stats.savingsRate}%</span>.
              </p>
            </div>
          </div>

          {/* Category-wise Expenses Breakdown */}
          <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className={`text-lg font-bold ${textMain} tracking-tight`}>Disbursement Clusters</h3>
                <p className={`${textTitle} text-xs mt-0.5`}>Your expense distribution sorted by weight</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                <Activity className="w-4.5 h-4.5" />
              </div>
            </div>

            {categoryBreakdown.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className={`text-xs ${textTitle} max-w-xs`}>
                  No active disbursements registered to generate cluster distribution.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {categoryBreakdown.slice(0, 5).map((cat, index) => {
                  const pct = totalFilteredExpense > 0 
                    ? Math.round((cat.amount / totalFilteredExpense) * 100) 
                    : 0;

                  return (
                    <div key={cat.name} className="space-y-1.5 group">
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2.5 h-2.5 rounded-full" 
                            style={{ backgroundColor: cat.color }} 
                          />
                          <span className={`font-semibold ${textMain}`}>{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`${textMain} font-semibold font-mono`}>
                            {currency}{cat.amount.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                          </span>
                          <span className="text-slate-400 font-mono text-[10px]">
                            ({pct}%)
                          </span>
                        </div>
                      </div>
                      {/* Premium 3D Progress Bar */}
                      <div className={`h-2.5 w-full rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-100'} overflow-hidden relative shadow-inner`}>
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out relative"
                          style={{ 
                            width: `${pct}%`, 
                            backgroundColor: cat.color,
                            boxShadow: `0 0 10px ${cat.color}40`
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                {categoryBreakdown.length > 5 && (
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className="w-full text-center text-xs font-semibold text-blue-500 hover:text-blue-400 transition-colors mt-2 cursor-pointer flex items-center justify-center gap-1"
                  >
                    <span>View All {categoryBreakdown.length} Clusters</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Luxury Quick Actions Drawer Bar */}
      <div className={`p-6 rounded-[28px] ${panelClass} border border-blue-500/10 bg-gradient-to-r ${isDark ? 'from-blue-950/10 via-indigo-950/5 to-purple-950/10' : 'from-blue-500/5 via-indigo-500/5 to-purple-500/5'} flex flex-col md:flex-row justify-between items-center gap-4`}>
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-600/10 text-blue-500 flex items-center justify-center shadow-md">
            <Sparkles className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <div>
            <h4 className={`text-sm font-bold ${textMain}`}>Autonomous Wealth Diagnostics</h4>
            <p className={`${textTitle} text-xs mt-0.5`}>Instantly generate reports or secure your data vault.</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 flex-wrap">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2.5 rounded-xl border ${borderStyle} hover:bg-slate-500/10 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${textMain}`}
          >
            <span>Visual Analytics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onExport}
            className="px-4 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/15 text-blue-500 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Vault Backup (JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
