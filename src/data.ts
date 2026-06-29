/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, UserSettings } from './types';

export const INITIAL_SETTINGS: UserSettings = {
  theme: 'dark',
  themePreset: 'classic-cobalt',
  currency: '₹',
  notifications: true,
  autoSave: true,
  language: 'English',
};

export const INCOME_CATEGORIES = [
  { name: 'Salary', icon: 'Briefcase', color: '#10B981' }, // emerald-500
  { name: 'Freelancing', icon: 'Laptop', color: '#2563EB' }, // blue-600
  { name: 'Business', icon: 'Building', color: '#8B5CF6' }, // violet-500
  { name: 'Investment', icon: 'TrendingUp', color: '#06B6D4' }, // cyan-500
  { name: 'Bonus', icon: 'Award', color: '#F59E0B' }, // amber-500
  { name: 'Gift', icon: 'Gift', color: '#EC4899' }, // pink-500
  { name: 'Refund', icon: 'RotateCcw', color: '#14B8A6' }, // teal-500
  { name: 'Other', icon: 'HelpCircle', color: '#64748B' }, // slate-500
];

export const EXPENSE_CATEGORIES = [
  { name: 'Food', icon: 'Utensils', color: '#F59E0B' }, // amber-500
  { name: 'Shopping', icon: 'ShoppingBag', color: '#EC4899' }, // pink-500
  { name: 'Travel', icon: 'Compass', color: '#06B6D4' }, // cyan-500
  { name: 'Education', icon: 'GraduationCap', color: '#3B82F6' }, // blue-500
  { name: 'Medical', icon: 'Heart', color: '#EF4444' }, // red-500
  { name: 'Bills', icon: 'Receipt', color: '#8B5CF6' }, // violet-500
  { name: 'Entertainment', icon: 'Clapperboard', color: '#A855F7' }, // purple-500
  { name: 'Rent', icon: 'Home', color: '#10B981' }, // emerald-500
  { name: 'EMI', icon: 'CreditCard', color: '#F43F5E' }, // rose-500
  { name: 'Fuel', icon: 'Fuel', color: '#F97316' }, // orange-500
  { name: 'Groceries', icon: 'ShoppingCart', color: '#14B8A6' }, // teal-500
  { name: 'Other', icon: 'HelpCircle', color: '#64748B' }, // slate-500
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    title: "Monthly Salary",
    amount: 50000,
    type: "income",
    category: "Salary",
    date: "2026-06-01",
    notes: "June Salary"
  },
  {
    id: 2,
    title: "Netflix",
    amount: 649,
    type: "expense",
    category: "Entertainment",
    date: "2026-06-03",
    notes: "Subscription"
  },
  {
    id: 3,
    title: "Groceries",
    amount: 3500,
    type: "expense",
    category: "Food",
    date: "2026-06-05",
    notes: "Monthly Grocery"
  },
  {
    id: 4,
    title: "Freelance Project",
    amount: 18000,
    type: "income",
    category: "Freelancing",
    date: "2026-06-10",
    notes: "Website Design"
  },
  {
    id: 5,
    title: "Fuel",
    amount: 2200,
    type: "expense",
    category: "Travel",
    date: "2026-06-12",
    notes: "Bike Fuel"
  },
  {
    id: 6,
    title: "Electricity Bill",
    amount: 1850,
    type: "expense",
    category: "Bills",
    date: "2026-06-15",
    notes: "Monthly Bill"
  },
  {
    id: 7,
    title: "Stock Dividend",
    amount: 2500,
    type: "income",
    category: "Investment",
    date: "2026-06-18",
    notes: "Dividend Income"
  },
  {
    id: 8,
    title: "Medical Checkup",
    amount: 1200,
    type: "expense",
    category: "Medical",
    date: "2026-06-20",
    notes: "Routine Checkup"
  },
  {
    id: 9,
    title: "Online Shopping",
    amount: 4999,
    type: "expense",
    category: "Shopping",
    date: "2026-06-22",
    notes: "Headphones"
  },
  {
    id: 10,
    title: "Performance Bonus",
    amount: 10000,
    type: "income",
    category: "Bonus",
    date: "2026-06-25",
    notes: "Performance Bonus"
  }
];

export const MONTHLY_ANALYTICS = [
  { month: "Jan", income: 60000, expense: 18000 },
  { month: "Feb", income: 55000, expense: 21000 },
  { month: "Mar", income: 72000, expense: 26000 },
  { month: "Apr", income: 65000, expense: 23000 },
  { month: "May", income: 70000, expense: 24000 },
  { month: "Jun", income: 80500, expense: 14398 }
];
