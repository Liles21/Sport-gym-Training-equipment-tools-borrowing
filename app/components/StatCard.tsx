'use client';

import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'orange' | 'purple';
}

const colorStyles = {
  blue: 'from-purple-500 to-violet-600 text-purple-600 bg-purple-50',
  green: 'from-green-500 to-emerald-600 text-green-600 bg-green-50',
  yellow: 'from-amber-500 to-orange-500 text-amber-600 bg-amber-50',
  red: 'from-red-500 to-rose-600 text-red-600 bg-red-50',
  orange: 'from-orange-500 to-red-500 text-orange-600 bg-orange-50',
  purple: 'from-violet-500 to-purple-600 text-violet-600 bg-violet-50'
};

const iconBgStyles = {
  blue: 'bg-gradient-to-br from-purple-500/20 to-violet-600/10',
  green: 'bg-gradient-to-br from-green-500/20 to-emerald-600/10',
  yellow: 'bg-gradient-to-br from-amber-500/20 to-orange-500/10',
  red: 'bg-gradient-to-br from-red-500/20 to-rose-600/10',
  orange: 'bg-gradient-to-br from-orange-500/20 to-red-500/10',
  purple: 'bg-gradient-to-br from-violet-500/20 to-purple-600/10'
};

export function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1 group-hover:scale-105 transition-transform origin-left">{value}</p>
        </div>
        <div className={`p-4 rounded-2xl ${iconBgStyles[color]} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`w-7 h-7 ${colorStyles[color].split(' ')[2]}`} />
        </div>
      </div>
      <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${colorStyles[color].split(' ')[0]} w-2/3 opacity-50 group-hover:w-full transition-all duration-500`} />
    </div>
  );
}
