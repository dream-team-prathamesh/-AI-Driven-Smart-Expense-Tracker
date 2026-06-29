/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, UserSettings } from '../types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../data';
import { X, Plus, Check, Info } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  editingTransaction: Transaction | null;
  onSave: (t: Omit<Transaction, 'id'> & { id?: string | number }) => void;
  addNotification: (msg: string) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  settings,
  editingTransaction,
  onSave,
  addNotification
}) => {
  if (!isOpen) return null;

  const isDark = settings.theme === 'dark';
  const panelClass = isDark ? 'glass-panel-dark' : 'glass-panel-light';
  const textTitle = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMain = isDark ? 'text-white' : 'text-slate-900';
  const borderStyle = isDark ? 'border-slate-800' : 'border-slate-200';

  // Form states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  // Validation feedback
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate form if editing
  useEffect(() => {
    if (editingTransaction) {
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNotes(editingTransaction.notes || '');
    } else {
      // Defaults for new transaction
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory(EXPENSE_CATEGORIES[0].name);
      
      // Default date to today (YYYY-MM-DD)
      const today = new Date().toISOString().split('T')[0];
      setDate(today);
      setNotes('');
    }
    setErrors({});
  }, [editingTransaction, isOpen]);

  // Adjust category default when type shifts
  useEffect(() => {
    if (!editingTransaction) {
      if (type === 'income') {
        setCategory(INCOME_CATEGORIES[0].name);
      } else {
        setCategory(EXPENSE_CATEGORIES[0].name);
      }
    }
  }, [type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // 1. Validation checks
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Enter a valid positive amount';
    }
    if (!date) {
      newErrors.date = 'Date is required';
    }
    if (!category) {
      newErrors.category = 'Category selection is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      addNotification('Please fix validation errors on form.');
      return;
    }

    // 2. Build payload and save
    onSave({
      id: editingTransaction?.id, // Includes id if editing
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      date,
      notes: notes.trim() || undefined
    });

    addNotification(editingTransaction ? 'Transaction updated successfully.' : 'Transaction added successfully.');
    onClose();
  };

  const activeCategoryList = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60 animate-fadeIn">
      {/* Modal Dialog Card */}
      <div className={`w-full max-w-lg p-6 rounded-[30px] ${panelClass} border ${borderStyle} shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]`}>
        
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/20 mb-5">
          <div>
            <h3 className={`text-lg font-bold ${textMain} tracking-tight`}>
              {editingTransaction ? 'Revise Transaction' : 'Record Transaction'}
            </h3>
            <p className={`${textTitle} text-xs mt-0.5`}>
              {editingTransaction ? 'Amend existing ledger record parameters' : 'Enter a new wealth flow into your ledger'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-500/10 cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form Scrollable area */}
        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-grow pr-1">
          
          {/* Amount field (Big display) */}
          <div className="space-y-1 bg-slate-500/5 p-4 rounded-2xl border border-slate-800/10 text-center">
            <label className={`text-[10px] font-bold uppercase tracking-wider ${textTitle}`}>Ledger Value Amount ({settings.currency})</label>
            <div className="flex items-center justify-center gap-1 mt-1">
              <span className={`text-2xl font-bold ${textMain}`}>{settings.currency}</span>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={e => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors(prev => ({ ...prev, amount: '' }));
                }}
                placeholder="0.00"
                className="bg-transparent text-3xl font-extrabold tracking-tight text-center focus:outline-none placeholder-slate-600 max-w-[200px]"
                id="amount-field-input"
                autoFocus
              />
            </div>
            {errors.amount && (
              <p className="text-[10px] text-rose-500 font-semibold mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Flow Type Selector Toggle */}
          <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-slate-500/5 border border-slate-800/10">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${type === 'expense' ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              <Info className="w-4 h-4" />
              <span>Expense Disbursal</span>
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${type === 'income' ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              <Check className="w-4 h-4" />
              <span>Income Revenue</span>
            </button>
          </div>

          {/* Title description field */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${textTitle}`}>Ledger Item Title</label>
            <input
              type="text"
              placeholder="e.g., Grocery Outflow, Freelancing Fee..."
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (errors.title) setErrors(prev => ({ ...prev, title: '' }));
              }}
              className={`w-full px-3.5 py-3 rounded-xl border ${borderStyle} bg-slate-500/5 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm ${textMain}`}
            />
            {errors.title && (
              <p className="text-[10px] text-rose-500 font-semibold mt-0.5">{errors.title}</p>
            )}
          </div>

          {/* Grid: Category and Date selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Category dropdown */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${textTitle}`}>Classification Cluster</label>
              <select
                value={category}
                onChange={e => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors(prev => ({ ...prev, category: '' }));
                }}
                className={`w-full px-3.5 py-3 rounded-xl border ${borderStyle} bg-slate-900/50 text-sm ${textMain} focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer`}
              >
                {activeCategoryList.map(cat => (
                  <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Lapse Date */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${textTitle}`}>Transaction Lapse Date</label>
              <input
                type="date"
                value={date}
                onChange={e => {
                  setDate(e.target.value);
                  if (errors.date) setErrors(prev => ({ ...prev, date: '' }));
                }}
                className={`w-full px-3.5 py-3 rounded-xl border ${borderStyle} bg-slate-900/50 text-sm ${textMain} focus:outline-none focus:ring-2 focus:ring-blue-500/40`}
              />
              {errors.date && (
                <p className="text-[10px] text-rose-500 font-semibold mt-0.5">{errors.date}</p>
              )}
            </div>

          </div>

          {/* Notes description */}
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold ${textTitle}`}>Operational Notes (Optional)</label>
            <textarea
              placeholder="Additional ledger context..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className={`w-full px-3.5 py-2.5 rounded-xl border ${borderStyle} bg-slate-500/5 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm ${textMain} resize-none`}
            />
          </div>

          {/* Save/Cancel Controls */}
          <div className="flex gap-3.5 pt-3.5 border-t border-slate-800/20">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-3 rounded-xl border ${borderStyle} hover:bg-slate-500/10 text-xs font-semibold ${textMain} transition cursor-pointer`}
            >
              Dismiss
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{editingTransaction ? 'Apply Revisions' : 'Add to Ledger'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
