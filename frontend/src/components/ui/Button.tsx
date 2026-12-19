import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'violet';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  icon,
  iconPosition = 'left',
  className = '',
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 shadow-sm',
    md: 'text-xs md:text-sm px-4 py-2.5 gap-2 shadow-sm',
    lg: 'text-sm md:text-base px-6 py-3 gap-2.5 shadow-md',
  }[size];

  const variantClasses = {
    primary:
      'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 dark:from-emerald-500 dark:via-teal-500 dark:to-pink-500 dark:hover:from-emerald-400 dark:hover:to-pink-400 text-white keep-white shadow-blue-500/25 dark:shadow-emerald-500/25 hover:shadow-blue-500/40 dark:hover:shadow-pink-500/35 focus:ring-blue-500 dark:focus:ring-pink-400 border border-blue-400/20 dark:border-emerald-400/30 active:scale-[0.98]',
    violet:
      'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 dark:from-pink-600 dark:to-rose-500 dark:hover:from-pink-500 dark:hover:to-rose-400 text-white keep-white shadow-violet-500/25 dark:shadow-pink-500/30 focus:ring-violet-500 border border-violet-400/20 dark:border-pink-400/30 active:scale-[0.98]',
    secondary:
      'bg-sky-50 hover:bg-sky-100 dark:bg-pink-950/45 dark:hover:bg-pink-900/55 text-blue-700 dark:text-pink-200 border border-sky-200 dark:border-pink-500/35 focus:ring-blue-500 dark:focus:ring-pink-400 active:scale-[0.98]',
    outline:
      'bg-white hover:bg-sky-50 text-slate-700 hover:text-blue-700 border border-sky-200 hover:border-blue-300 focus:ring-blue-500',
    ghost:
      'bg-transparent hover:bg-sky-50 text-slate-600 hover:text-blue-700 focus:ring-blue-500',
    danger:
      'bg-rose-600/90 hover:bg-rose-600 text-white border border-rose-500/40 shadow-rose-600/20 hover:shadow-rose-600/30 focus:ring-rose-500 active:scale-[0.98]',
    success:
      'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/40 shadow-emerald-600/20 hover:shadow-emerald-600/30 focus:ring-emerald-500 active:scale-[0.98]',
  }[variant];

  return (
    <button
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && <span className="flex-shrink-0">{icon}</span>}
          <span>{children}</span>
          {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
        </>
      )}
    </button>
  );
};
