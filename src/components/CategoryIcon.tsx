/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Briefcase,
  Laptop,
  Building,
  TrendingUp,
  Award,
  Gift,
  RotateCcw,
  HelpCircle,
  Utensils,
  ShoppingBag,
  Compass,
  GraduationCap,
  Heart,
  Receipt,
  Clapperboard,
  Home,
  CreditCard,
  Fuel,
  ShoppingCart,
  User,
  Info,
  Calendar,
  Wallet
} from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = "w-5 h-5" }) => {
  switch (name) {
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Laptop':
      return <Laptop className={className} />;
    case 'Building':
      return <Building className={className} />;
    case 'TrendingUp':
      return <TrendingUp className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Gift':
      return <Gift className={className} />;
    case 'RotateCcw':
      return <RotateCcw className={className} />;
    case 'Utensils':
      return <Utensils className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'Receipt':
      return <Receipt className={className} />;
    case 'Clapperboard':
      return <Clapperboard className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'CreditCard':
      return <CreditCard className={className} />;
    case 'Fuel':
      return <Fuel className={className} />;
    case 'ShoppingCart':
      return <ShoppingCart className={className} />;
    case 'User':
      return <User className={className} />;
    case 'Calendar':
      return <Calendar className={className} />;
    case 'Wallet':
      return <Wallet className={className} />;
    case 'Info':
      return <Info className={className} />;
    default:
      return <HelpCircle className={className} />;
  }
};
