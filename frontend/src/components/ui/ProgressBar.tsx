import React from 'react';

export interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showPercentage?: boolean;
  color?: 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose' | 'gradient' | 'blue';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showPercentage = true,
  color = 'indigo',
  size = 'md',
  className = '',
}) => {
  const percent = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  }[size];

  const colorClasses = {
    indigo: 'bg-indigo-500 dark:bg-pink-500',
    violet: 'bg-violet-500 dark:bg-pink-400',
    blue: 'bg-blue-500 dark:bg-emerald-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500 dark:bg-pink-500',
    gradient: 'bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 dark:from-emerald-400 dark:via-teal-400 dark:to-pink-500',
  }[color];

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          {label && <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>}
          {showPercentage && <span className="font-bold text-blue-700 dark:text-pink-300 font-mono">{percent}%</span>}
        </div>
      )}
      <div className={`w-full bg-sky-100 dark:bg-emerald-950/70 rounded-full overflow-hidden p-0.5 border border-sky-200 dark:border-emerald-500/30 ${sizeClasses}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorClasses}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
