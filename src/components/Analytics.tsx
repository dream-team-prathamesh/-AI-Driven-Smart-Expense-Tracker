/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Transaction, UserSettings } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, MONTHLY_ANALYTICS } from '../data';
import { 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Activity, 
  Sparkles, 
  DollarSign,
  PieChart as PieIcon,
  BarChart3,
  Calendar,
  Zap
} from 'lucide-react';

interface AnalyticsProps {
  transactions: Transaction[];
  settings: UserSettings;
}

export const Analytics: React.FC<AnalyticsProps> = ({ transactions, settings }) => {
  const currency = settings.currency;
  const isDark = settings.theme === 'dark';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  const [activeDonutIdx, setActiveDonutIdx] = useState<number | null>(null);

  // 1. Calculations: Expense Breakdown
  const expenseBreakdown = useMemo(() => {
    const totalExp = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const data = EXPENSE_CATEGORIES.map(cat => {
      const amount = transactions
        .filter(t => t.type === 'expense' && t.category === cat.name)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      return {
        ...cat,
        amount
      };
    })
    .filter(cat => cat.amount > 0)
    .sort((a, b) => b.amount - a.amount);

    return {
      list: data,
      total: totalExp
    };
  }, [transactions]);

  // 2. Calculations: Income Breakdown
  const incomeBreakdown = useMemo(() => {
    const totalInc = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const data = INCOME_CATEGORIES.map(cat => {
      const amount = transactions
        .filter(t => t.type === 'income' && t.category === cat.name)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      return {
        ...cat,
        amount
      };
    })
    .filter(cat => cat.amount > 0)
    .sort((a, b) => b.amount - a.amount);

    return {
      list: data,
      total: totalInc
    };
  }, [transactions]);

  // 3. Highlight Analytics KPIs
  const kpis = useMemo(() => {
    const highestExpense = expenseBreakdown.list[0] || { name: 'None', amount: 0, color: '#64748B' };
    const highestIncome = incomeBreakdown.list[0] || { name: 'None', amount: 0, color: '#64748B' };

    // Average spending daily
    const uniqueDates = Array.from(new Set(transactions.filter(t => t.type === 'expense').map(t => t.date)));
    const totalDays = Math.max(1, uniqueDates.length);
    const avgDailySpend = expenseBreakdown.total / totalDays;

    // Retained Rate
    const balance = incomeBreakdown.total - expenseBreakdown.total;
    const savings = Math.max(0, balance);
    const savingsRate = incomeBreakdown.total > 0 ? Math.round((savings / incomeBreakdown.total) * 100) : 0;

    return {
      highestExpense,
      highestIncome,
      avgDailySpend,
      savingsRate
    };
  }, [expenseBreakdown, incomeBreakdown, transactions]);

  // 4. Monthly analytics trend: Let's group last 6 months dynamically!
  const monthlyTrendData = useMemo(() => {
    // We can parse dynamically from real transactions, falling back to static dummy history if empty
    const monthsMap: Record<string, { income: number; expense: number }> = {};
    
    // Seed with last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthsMap[mStr] = { income: 0, expense: 0 };
    }

    // Add actual data
    transactions.forEach(t => {
      const mStr = t.date.substring(0, 7); // YYYY-MM
      if (monthsMap[mStr]) {
        if (t.type === 'income') {
          monthsMap[mStr].income += Number(t.amount);
        } else {
          monthsMap[mStr].expense += Number(t.amount);
        }
      }
    });

    // Format for drawing
    const monthsName = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    return Object.entries(monthsMap).map(([key, val]) => {
      const [year, monthIdx] = key.split('-');
      const monthName = monthsName[parseInt(monthIdx) - 1] + " " + year.substring(2);
      return {
        label: monthName,
        income: val.income,
        expense: val.expense
      };
    });
  }, [transactions]);

  // 5. Drawing Donut Segments
  const donutSegments = useMemo(() => {
    let accumulatedPct = 0;
    return expenseBreakdown.list.map((cat, idx) => {
      const pct = expenseBreakdown.total > 0 ? cat.amount / expenseBreakdown.total : 0;
      const startPct = accumulatedPct;
      accumulatedPct += pct;
      return {
        ...cat,
        pct,
        startPct,
        endPct: accumulatedPct
      };
    });
  }, [expenseBreakdown]);

  // Max value for scaling bar charts
  const maxMonthlyVal = useMemo(() => {
    const vals = monthlyTrendData.flatMap(d => [d.income, d.expense]);
    return Math.max(1000, ...vals) * 1.15; // 15% padding
  }, [monthlyTrendData]);

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      {/* Top Banner */}
      <div>
        <h1 className={`text-3xl font-bold tracking-tight ${textMain}`}>Wealth Diagnostics</h1>
        <p className={`${textTitle} text-sm mt-1`}>
          Aesthetic visual distribution, trend analysis, and capital allocation matrices.
        </p>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* KPI 1: Highest Expense */}
        <div className={`p-5 rounded-2xl ${panelClass} border ${borderStyle} flex items-center gap-4`}>
          <div 
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
            style={{ 
              backgroundColor: `${kpis.highestExpense.color}15`, 
              color: kpis.highestExpense.color || '#EF4444' 
            }}
          >
            <TrendingDown className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${textTitle}`}>Peak Disbursements</span>
            <h4 className={`text-sm font-bold ${textMain} mt-1`}>{kpis.highestExpense.name}</h4>
            <p className="text-xs font-semibold text-slate-400 font-mono mt-0.5">
              {currency}{kpis.highestExpense.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        {/* KPI 2: Highest Income */}
        <div className={`p-5 rounded-2xl ${panelClass} border ${borderStyle} flex items-center gap-4`}>
          <div 
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
            style={{ 
              backgroundColor: `${kpis.highestIncome.color}15`, 
              color: kpis.highestIncome.color || '#10B981' 
            }}
          >
            <TrendingUp className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${textTitle}`}>Peak Revenue Stream</span>
            <h4 className={`text-sm font-bold ${textMain} mt-1`}>{kpis.highestIncome.name}</h4>
            <p className="text-xs font-semibold text-slate-400 font-mono mt-0.5">
              {currency}{kpis.highestIncome.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        {/* KPI 3: Avg Daily Spending */}
        <div className={`p-5 rounded-2xl ${panelClass} border ${borderStyle} flex items-center gap-4`}>
          <div className="w-11 h-11 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
            <Zap className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${textTitle}`}>Daily Outflow Mean</span>
            <h4 className={`text-sm font-bold ${textMain} mt-1`}>
              {currency}{Math.round(kpis.avgDailySpend).toLocaleString()}
            </h4>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">Per spending cycle</p>
          </div>
        </div>

        {/* KPI 4: Capital Retention */}
        <div className={`p-5 rounded-2xl ${panelClass} border ${borderStyle} flex items-center gap-4`}>
          <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
            <Activity className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${textTitle}`}>Retention Factor</span>
            <h4 className={`text-sm font-bold ${textMain} mt-1`}>{kpis.savingsRate}%</h4>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">Of inbound volume retained</p>
          </div>
        </div>

      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Disbursement Clusters (Donut Pie Chart) (lg:col-span-5) */}
        <div className={`lg:col-span-5 p-6 rounded-[28px] ${panelClass} flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-40 h-40 bg-pink-500/[0.01] pointer-events-none" />
          
          <div className="mb-6">
            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2`}>
              <PieIcon className="w-5 h-5 text-pink-500" />
              <span>Disbursement Clusters</span>
            </h3>
            <p className={`${textTitle} text-xs mt-0.5`}>Weight distribution of expense types</p>
          </div>

          {expenseBreakdown.list.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center py-20 text-center text-slate-400">
              <span className="text-xs">No active disbursement data available.</span>
            </div>
          ) : (
            <div className="space-y-6 flex-grow flex flex-col justify-center">
              {/* Custom SVG Segmented Donut Chart */}
              <div className="relative w-48 h-48 mx-auto flex items-center justify-center group">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="80"
                    className={isDark ? 'stroke-slate-800' : 'stroke-slate-100'}
                    strokeWidth="18"
                    fill="transparent"
                  />
                  {donutSegments.map((seg, idx) => {
                    const radius = 80;
                    const circumference = 2 * Math.PI * radius;
                    const strokeDash = circumference;
                    const strokeOffset = circumference * (1 - seg.pct);
                    const rotationOffset = seg.startPct * 360;

                    const isHovered = activeDonutIdx === idx;

                    return (
                      <circle
                        key={seg.name}
                        cx="100"
                        cy="100"
                        r={radius}
                        stroke={seg.color}
                        strokeWidth={isHovered ? "22" : "18"}
                        fill="transparent"
                        strokeDasharray={strokeDash}
                        strokeDashoffset={strokeOffset}
                        transform={`rotate(${rotationOffset} 100 100)`}
                        strokeLinecap="round"
                        onMouseEnter={() => setActiveDonutIdx(idx)}
                        onMouseLeave={() => setActiveDonutIdx(null)}
                        className="transition-all duration-300 cursor-pointer origin-center"
                        style={{
                          filter: isHovered ? `drop-shadow(0 0 10px ${seg.color}70)` : 'none',
                        }}
                      />
                    );
                  })}
                </svg>

                {/* Center Stats Ring Overlay */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${textTitle}`}>
                    {activeDonutIdx !== null ? donutSegments[activeDonutIdx].name : 'Total Outflow'}
                  </span>
                  <span className={`text-xl font-extrabold ${textMain} font-mono tracking-tight mt-1`}>
                    {activeDonutIdx !== null ? (
                      `${Math.round(donutSegments[activeDonutIdx].pct * 100)}%`
                    ) : (
                      `${currency}${expenseBreakdown.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                    )}
                  </span>
                </div>
              </div>

              {/* Categorical Color Legend Grid */}
              <div className="grid grid-cols-2 gap-3.5 pt-4">
                {expenseBreakdown.list.slice(0, 4).map((cat, idx) => {
                  const isHovered = activeDonutIdx === idx;
                  const pct = Math.round((cat.amount / expenseBreakdown.total) * 100);

                  return (
                    <div 
                      key={cat.name} 
                      className={`flex items-center gap-2 p-2 rounded-xl border transition-all duration-200 ${isHovered ? 'bg-slate-500/10 border-blue-500/30 scale-102' : 'border-transparent'}`}
                      onMouseEnter={() => setActiveDonutIdx(idx)}
                      onMouseLeave={() => setActiveDonutIdx(null)}
                    >
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: cat.color }} 
                      />
                      <div className="min-w-0">
                        <p className={`text-xs font-bold ${textMain} truncate`}>{cat.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {currency}{cat.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })} ({pct}%)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Inbound vs Outbound Monthly (lg:col-span-7) */}
        <div className={`lg:col-span-7 p-6 rounded-[28px] ${panelClass} flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute top-0 left-0 w-40 h-40 bg-blue-500/[0.01] pointer-events-none" />

          <div className="mb-6 flex justify-between items-center">
            <div>
              <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2`}>
                <BarChart3 className="w-5 h-5 text-blue-500" />
                <span>Flow Correlation Matrix</span>
              </h3>
              <p className={`${textTitle} text-xs mt-0.5`}>Monthly comparative mapping of inflows vs outflows</p>
            </div>
            {/* Legend indicators */}
            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-emerald-500" />
                <span className={textMain}>Inflow</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span className={textMain}>Outflow</span>
              </div>
            </div>
          </div>

          {/* Dual Column Bar Chart drawing with Flex/CSS */}
          <div className="flex-grow flex flex-col justify-end min-h-[220px] pt-4">
            <div className="flex justify-between items-end gap-3 h-full px-2">
              {monthlyTrendData.map((data, idx) => {
                const incPct = Math.max(2, Math.min(100, (data.income / maxMonthlyVal) * 100));
                const expPct = Math.max(2, Math.min(100, (data.expense / maxMonthlyVal) * 100));

                return (
                  <div key={data.label} className="flex-1 flex flex-col items-center group">
                    <div className="w-full flex items-end justify-center gap-1.5 h-44 relative">
                      {/* Tooltip on Hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-950/90 text-[9px] font-semibold text-white px-2 py-1 rounded-lg border border-slate-800 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 pointer-events-none text-center shadow-xl mb-1 flex flex-col min-w-[70px]">
                        <span className="text-emerald-400">In: {currency}{Math.round(data.income).toLocaleString()}</span>
                        <span className="text-rose-400">Out: {currency}{Math.round(data.expense).toLocaleString()}</span>
                      </div>

                      {/* Inflow bar */}
                      <div 
                        className="w-2.5 sm:w-3.5 rounded-t bg-gradient-to-t from-emerald-600 to-emerald-400 group-hover:brightness-110 transition duration-300 relative shadow-lg shadow-emerald-500/10"
                        style={{ height: `${incPct}%` }}
                      />
                      {/* Outflow bar */}
                      <div 
                        className="w-2.5 sm:w-3.5 rounded-t bg-gradient-to-t from-rose-600 to-rose-400 group-hover:brightness-110 transition duration-300 relative shadow-lg shadow-rose-500/10"
                        style={{ height: `${expPct}%` }}
                      />
                    </div>
                    {/* Month label */}
                    <span className="text-[10px] font-bold text-slate-400 tracking-wide mt-3 truncate w-full text-center">
                      {data.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Monthly Area Trend Visual Grid */}
      <div className={`p-6 rounded-[28px] ${panelClass} relative overflow-hidden`}>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className={`text-lg font-bold ${textMain} tracking-tight flex items-center gap-2`}>
              <Calendar className="w-5 h-5 text-cyan-500" />
              <span>Capital Retention Trend</span>
            </h3>
            <p className={`${textTitle} text-xs mt-0.5`}>Lapse progression map of net retention index</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-500">
            <Activity className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Custom SVG Line/Area Trend drawing */}
        <div className="h-44 w-full relative pt-2">
          {/* We generate SVG points based on monthly retention index */}
          {(() => {
            const width = 800;
            const height = 150;
            const pointsCount = monthlyTrendData.length;
            const step = width / (pointsCount - 1 || 1);

            // Compute savings for each month
            const retentionData = monthlyTrendData.map(d => Math.max(0, d.income - d.expense));
            const maxVal = Math.max(1000, ...retentionData) * 1.1;

            const svgPoints = retentionData.map((val, idx) => {
              const x = idx * step;
              const y = height - (val / maxVal) * height;
              return { x, y, val };
            });

            const polylinePoints = svgPoints.map(p => `${p.x},${p.y}`).join(' ');
            // closed points for fill gradient
            const fillPoints = `0,${height} ${polylinePoints} ${width},${height}`;

            return (
              <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>

                {/* Fill Area */}
                <polygon points={fillPoints} fill="url(#areaGrad)" />

                {/* Main Line curve */}
                <polyline
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                  style={{
                    filter: 'drop-shadow(0 0 5px rgba(6, 182, 212, 0.5))'
                  }}
                />

                {/* Interactive circles points */}
                {svgPoints.map((p, idx) => (
                  <g key={idx}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="5.5"
                      fill="#06b6d4"
                      stroke={isDark ? '#0b0f19' : '#ffffff'}
                      strokeWidth="2.5"
                      className="cursor-pointer transition-all hover:scale-130 duration-200"
                    />
                  </g>
                ))}
              </svg>
            );
          })()}
        </div>

        {/* Labels under Trend SVG */}
        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wide px-1 pt-3.5 border-t border-slate-800/20">
          {monthlyTrendData.map((d, idx) => (
            <span key={idx}>{d.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
