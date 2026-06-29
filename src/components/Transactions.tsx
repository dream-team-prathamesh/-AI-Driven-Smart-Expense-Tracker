/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Transaction, UserSettings, FilterState } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../data';
import {
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit,
  X,
  Plus,
  RefreshCw,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';

interface TransactionsProps {
  transactions: Transaction[];
  settings: UserSettings;
  onOpenAddModal: () => void;
  setEditingTransaction: (t: Transaction) => void;
  onDeleteTransaction: (id: string | number) => void;
}

export const Transactions: React.FC<TransactionsProps> = ({
  transactions,
  settings,
  onOpenAddModal,
  setEditingTransaction,
  onDeleteTransaction
}) => {
  const currency = settings.currency;
  const isDark = settings.theme === 'dark';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  // Toggle for advanced filter section
  const [showFilters, setShowFilters] = useState(false);

  // Filter and Sorting states
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    type: 'all',
    category: 'all',
    dateRange: 'all',
    startDate: '',
    endDate: ''
  });

  const [sortField, setSortField] = useState<'date' | 'amount' | 'title'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Delete transaction confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | number | null>(null);

  // All unique categories for dropdown
  const allCategories = useMemo(() => {
    const incs = INCOME_CATEGORIES.map(c => c.name);
    const exps = EXPENSE_CATEGORIES.map(c => c.name);
    return Array.from(new Set([...incs, ...exps]));
  }, []);

  // Filter logical process
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // 1. Search filter
      if (filters.search.trim() !== '') {
        const query = filters.search.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(query);
        const matchesCategory = t.category.toLowerCase().includes(query);
        const matchesAmount = String(t.amount).includes(query);
        if (!matchesTitle && !matchesCategory && !matchesAmount) return false;
      }

      // 2. Type filter
      if (filters.type !== 'all' && t.type !== filters.type) {
        return false;
      }

      // 3. Category filter
      if (filters.category !== 'all' && t.category !== filters.category) {
        return false;
      }

      // 4. Date filter
      const tDate = new Date(t.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (filters.dateRange === 'today') {
        const compareDate = new Date(t.date);
        compareDate.setHours(0,0,0,0);
        if (compareDate.getTime() !== today.getTime()) return false;
      } else if (filters.dateRange === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(today.getDate() - 7);
        if (tDate < oneWeekAgo) return false;
      } else if (filters.dateRange === 'month') {
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(today.getMonth() - 1);
        if (tDate < oneMonthAgo) return false;
      } else if (filters.dateRange === 'custom') {
        if (filters.startDate) {
          const start = new Date(filters.startDate);
          start.setHours(0, 0, 0, 0);
          if (tDate < start) return false;
        }
        if (filters.endDate) {
          const end = new Date(filters.endDate);
          end.setHours(23, 59, 59, 999);
          if (tDate > end) return false;
        }
      }

      return true;
    });
  }, [transactions, filters]);

  // Sort process
  const sortedTransactions = useMemo(() => {
    const list = [...filteredTransactions];
    list.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortField === 'amount') {
        comparison = Number(a.amount) - Number(b.amount);
      } else if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return list;
  }, [filteredTransactions, sortField, sortDirection]);

  const handleSort = (field: 'date' | 'amount' | 'title') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      type: 'all',
      category: 'all',
      dateRange: 'all',
      startDate: '',
      endDate: ''
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-bold tracking-tight ${textMain}`}>Ledger Ledger</h1>
          <p className={`${textTitle} text-sm mt-1`}>
            Search, sort, filter, and modify your complete wealth ledger transactions.
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold px-5 py-3 rounded-2xl lift-effect shadow-lg shadow-blue-500/20 cursor-pointer active:scale-95 transition"
        >
          <Plus className="w-5 h-5" />
          <span>New Transaction</span>
        </button>
      </div>

      {/* Control Panel: Search & Collapse Filter Trigger */}
      <div className={`p-4 rounded-2xl ${panelClass} space-y-4`}>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Glass Search Input */}
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, category, notes, or amount..."
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className={`w-full pl-11 pr-4 py-3 rounded-xl border ${borderStyle} bg-slate-500/5 focus:bg-slate-500/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm ${textMain} transition`}
            />
            {filters.search && (
              <button
                onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-3 rounded-xl border ${borderStyle} flex items-center justify-center gap-2 text-xs font-semibold ${textMain} hover:bg-slate-500/10 active:scale-95 transition duration-200 cursor-pointer`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
              {showFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {/* Fast Reset Filters */}
            {(filters.search || filters.type !== 'all' || filters.category !== 'all' || filters.dateRange !== 'all') && (
              <button
                onClick={resetFilters}
                className="px-4 py-3 rounded-xl border border-rose-500/20 text-rose-500 text-xs font-semibold hover:bg-rose-500/10 transition duration-200 cursor-pointer flex items-center gap-1.5"
                title="Reset Filters"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Advanced Filters Expandable Drawer */}
        {showFilters && (
          <div className={`pt-4 border-t ${borderStyle} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn`}>
            {/* Filter by Type */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${textTitle}`}>Type</label>
              <select
                value={filters.type}
                onChange={e => setFilters(prev => ({ ...prev, type: e.target.value as any }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${borderStyle} bg-slate-500/5 text-xs ${textMain} focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer`}
              >
                <option value="all" className="bg-slate-900">All Flow Types</option>
                <option value="income" className="bg-slate-900">Income Stream</option>
                <option value="expense" className="bg-slate-900">Expense Stream</option>
              </select>
            </div>

            {/* Filter by Category */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${textTitle}`}>Category</label>
              <select
                value={filters.category}
                onChange={e => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${borderStyle} bg-slate-500/5 text-xs ${textMain} focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer`}
              >
                <option value="all" className="bg-slate-900">All Categories</option>
                {allCategories.map(cat => (
                  <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
                ))}
              </select>
            </div>

            {/* Filter by Date Range */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${textTitle}`}>Date Interval</label>
              <select
                value={filters.dateRange}
                onChange={e => setFilters(prev => ({ ...prev, dateRange: e.target.value as any }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${borderStyle} bg-slate-500/5 text-xs ${textMain} focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer`}
              >
                <option value="all" className="bg-slate-900">All-Time Range</option>
                <option value="today" className="bg-slate-900">Today Only</option>
                <option value="week" className="bg-slate-900">Last 7 Days</option>
                <option value="month" className="bg-slate-900">Last 30 Days</option>
                <option value="custom" className="bg-slate-900">Custom Range</option>
              </select>
            </div>

            {/* Custom Dates Inputs */}
            {filters.dateRange === 'custom' && (
              <div className="space-y-1.5 col-span-1 sm:col-span-2 lg:col-span-1 grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Start Date</label>
                  <input
                    type="date"
                    value={filters.startDate || ''}
                    onChange={e => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                    className={`w-full px-2 py-2 rounded-xl border ${borderStyle} bg-slate-500/5 text-xs ${textMain} focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-0.5">End Date</label>
                  <input
                    type="date"
                    value={filters.endDate || ''}
                    onChange={e => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                    className={`w-full px-2 py-2 rounded-xl border ${borderStyle} bg-slate-500/5 text-xs ${textMain} focus:outline-none`}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Ledger display container */}
      <div className={`rounded-2xl ${panelClass} border ${borderStyle} overflow-hidden`}>
        {sortedTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-500/10 flex items-center justify-center text-slate-500 mb-4 animate-float">
              <Layers className="w-7 h-7" />
            </div>
            <h3 className={`text-lg font-bold ${textMain}`}>No Ledger Items Match</h3>
            <p className={`text-xs ${textTitle} max-w-sm mt-1.5`}>
              We couldn't find any ledger matches for the selected filter configuration. Try relaxing filters or add a new entry.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition active:scale-95 cursor-pointer"
            >
              Reset Search Parameters
            </button>
          </div>
        ) : (
          <div>
            {/* Desktop and Tablet Table view */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className={`text-xs font-bold text-slate-400 border-b ${borderStyle} bg-slate-500/5`}>
                  <tr>
                    <th 
                      onClick={() => handleSort('title')}
                      className="py-4 px-6 cursor-pointer hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Details Description</span>
                        <ArrowUpDown className="w-3.5 h-3.5" />
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort('date')}
                      className="py-4 px-6 cursor-pointer hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Lapse Date</span>
                        <ArrowUpDown className="w-3.5 h-3.5" />
                      </div>
                    </th>
                    <th className="py-4 px-6">Classification</th>
                    <th 
                      onClick={() => handleSort('amount')}
                      className="py-4 px-6 cursor-pointer hover:text-white transition-colors text-right"
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <span>Total Volume</span>
                        <ArrowUpDown className="w-3.5 h-3.5" />
                      </div>
                    </th>
                    <th className="py-4 px-6 text-center">Operational Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/20">
                  {sortedTransactions.map((t) => {
                    const isIncome = t.type === 'income';
                    const categoryObj = (isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)
                      .find(c => c.name === t.category);
                    const catColor = categoryObj ? categoryObj.color : '#64748B';
                    const catIcon = categoryObj ? categoryObj.icon : 'HelpCircle';

                    return (
                      <tr 
                        key={t.id} 
                        className={`hover:bg-slate-500/5 group transition duration-200`}
                      >
                        {/* Title Description */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3.5">
                            <div 
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ backgroundColor: `${catColor}1c`, color: catColor }}
                            >
                              <CategoryIcon name={catIcon} className="w-4.5 h-4.5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className={`text-sm font-semibold ${textMain} truncate max-w-xs`}>
                                {t.title}
                              </h4>
                              {t.notes && (
                                <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs font-normal">
                                  {t.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                          {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>

                        {/* Category badge */}
                        <td className="py-4 px-6">
                          <span 
                            className="text-xs font-semibold px-2.5 py-1 rounded-full border"
                            style={{ 
                              color: catColor, 
                              borderColor: `${catColor}30`, 
                              backgroundColor: `${catColor}0d` 
                            }}
                          >
                            {t.category}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="py-4 px-6 text-right font-semibold font-mono text-sm">
                          <span className={isIncome ? 'text-emerald-500' : 'text-rose-500'}>
                            {isIncome ? '+' : '-'}{currency}{Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 0 })}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setEditingTransaction(t);
                                onOpenAddModal();
                              }}
                              className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 transition duration-150 cursor-pointer"
                              title="Edit"
                            >
                              <Edit className="w-4.5 h-4.5" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(t.id)}
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition duration-150 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards Grid view (Shows automatically on smaller screens) */}
            <div className="md:hidden divide-y divide-slate-800/25">
              {sortedTransactions.map((t) => {
                const isIncome = t.type === 'income';
                const categoryObj = (isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)
                  .find(c => c.name === t.category);
                const catColor = categoryObj ? categoryObj.color : '#64748B';
                const catIcon = categoryObj ? categoryObj.icon : 'HelpCircle';

                return (
                  <div key={t.id} className="p-4 space-y-3 relative group">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${catColor}1c`, color: catColor }}
                        >
                          <CategoryIcon name={catIcon} className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-sm font-semibold ${textMain} truncate max-w-[160px]`}>
                            {t.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`text-sm font-bold font-mono ${isIncome ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {isIncome ? '+' : '-'}{currency}{Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 0 })}
                        </span>
                        <div className="mt-1">
                          <span 
                            className="text-[9px] font-semibold px-2 py-0.5 rounded-full border"
                            style={{ 
                              color: catColor, 
                              borderColor: `${catColor}30`, 
                              backgroundColor: `${catColor}0d` 
                            }}
                          >
                            {t.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    {t.notes && (
                      <p className="text-xs text-slate-400 font-normal bg-slate-500/5 p-2 rounded-xl">
                        {t.notes}
                      </p>
                    )}

                    <div className="flex justify-end gap-3 pt-1">
                      <button
                        onClick={() => {
                          setEditingTransaction(t);
                          onOpenAddModal();
                        }}
                        className="flex items-center gap-1 text-xs text-blue-500 font-semibold px-2.5 py-1.5 rounded-lg bg-blue-500/10 cursor-pointer active:scale-95"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(t.id)}
                        className="flex items-center gap-1 text-xs text-rose-500 font-semibold px-2.5 py-1.5 rounded-lg bg-rose-500/10 cursor-pointer active:scale-95"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for deletion */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60 animate-fadeIn">
          <div className={`w-full max-w-sm p-6 rounded-[30px] ${isDark ? 'glass-panel-dark' : 'glass-panel-light'} text-center shadow-2xl border border-rose-500/20`}>
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className={`text-lg font-bold ${textMain}`}>Confirm Deletion</h3>
            <p className={`text-xs ${textTitle} mt-2 leading-relaxed`}>
              Are you sure you want to permanently delete this transaction from your wealth ledger? This operational step cannot be reverted.
            </p>

            <div className="flex gap-3.5 mt-6">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className={`flex-1 py-3 rounded-xl border ${borderStyle} hover:bg-slate-500/10 text-xs font-semibold ${textMain} transition cursor-pointer`}
              >
                Cancel Step
              </button>
              <button
                onClick={() => {
                  onDeleteTransaction(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-semibold shadow-lg shadow-rose-500/20 transition cursor-pointer"
              >
                Delete Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
