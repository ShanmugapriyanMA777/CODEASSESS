import React from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string | number;
    positive?: boolean;
    label?: string;
  };
  accentColor?: 'indigo' | 'violet' | 'blue' | 'emerald' | 'amber' | 'rose';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  accentColor = 'indigo',
  className = '',
}) => {
  const iconBgs = {
    indigo: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/25 dark:bg-pink-500/15 dark:text-pink-400 dark:border-pink-500/30',
    violet: 'bg-violet-500/15 text-violet-400 border-violet-500/25 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/25 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/25 dark:bg-pink-500/15 dark:text-pink-400 dark:border-pink-500/30',
    rose: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
  }[accentColor];

  return (
    <div
      className={`bg-white dark:bg-[#091713]/95 border border-sky-100 dark:border-emerald-500/25 rounded-2xl p-5 shadow-sm hover:border-blue-300 dark:hover:border-pink-400/50 transition-all ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide">{title}</p>
          <h4 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">{value}</h4>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {icon && (
          <div className={`p-2.5 rounded-xl border flex-shrink-0 ${iconBgs}`}>
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3.5 pt-3 border-t border-sky-100 dark:border-slate-800/60 flex items-center text-xs">
          <span
            className={`font-semibold mr-1.5 ${
              trend.positive !== false ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {trend.value}
          </span>
          {trend.label && <span className="text-slate-400">{trend.label}</span>}
        </div>
      )}
    </div>
  );
};
