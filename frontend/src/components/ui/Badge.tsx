import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'primary'
    | 'indigo'
    | 'violet'
    | 'success'
    | 'warning'
    | 'danger'
    | 'outline'
    | 'easy'
    | 'medium'
    | 'hard';
  size?: 'xs' | 'sm' | 'md';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  dot = false,
  className = '',
  ...props
}) => {
  const sizeClasses = {
    xs: 'text-[10px] px-2 py-0.5 font-medium gap-1',
    sm: 'text-xs px-2.5 py-0.5 font-semibold gap-1.5',
    md: 'text-xs md:text-sm px-3 py-1 font-semibold gap-2',
  }[size];

  const variantClasses = {
    default: 'bg-sky-50 text-slate-700 border border-sky-200',
    primary: 'bg-blue-50 text-blue-700 border border-blue-200',
    indigo: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    violet: 'bg-violet-50 text-violet-700 border border-violet-200',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    outline: 'bg-white text-slate-700 border border-sky-200',
    easy: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    medium: 'bg-amber-50 text-amber-800 border border-amber-200',
    hard: 'bg-rose-50 text-rose-700 border border-rose-200',
  }[variant];

  const dotColors = {
    default: 'bg-slate-400',
    primary: 'bg-indigo-400',
    indigo: 'bg-indigo-400',
    violet: 'bg-violet-400',
    success: 'bg-emerald-400',
    warning: 'bg-amber-400',
    danger: 'bg-rose-400',
    outline: 'bg-slate-400',
    easy: 'bg-emerald-400',
    medium: 'bg-amber-400',
    hard: 'bg-rose-400',
  }[variant];

  return (
    <span
      className={`inline-flex items-center rounded-full tracking-wide transition-colors ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors} animate-pulse`} />}
      {children}
    </span>
  );
};
