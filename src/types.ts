/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string | number;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export type ThemePreset = 'classic-cobalt' | 'cyber-emerald' | 'midnight-amethyst' | 'solar-gold' | 'crimson-ruby';

export interface UserProfile {
  name: string;
  email: string;
  currency: string; // symbol or short code: '₹', '$', '€', '£'
  theme: 'light' | 'dark';
  themePreset?: ThemePreset;
  language: string;
  avatar: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  themePreset: ThemePreset;
  currency: '₹' | '$' | '€' | '£';
  notifications: boolean;
  autoSave: boolean;
  language: string;
}

export type ActiveTab = 'dashboard' | 'transactions' | 'analytics' | 'settings' | 'about';

export interface FilterState {
  search: string;
  type: 'all' | 'income' | 'expense';
  category: string;
  dateRange: 'all' | 'today' | 'week' | 'month' | 'custom';
  startDate?: string;
  endDate?: string;
}
