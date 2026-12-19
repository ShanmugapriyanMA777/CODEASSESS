import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  glow = false,
  ...props
}) => {
  return (
    <div
      className={`bg-white dark:bg-[#091713]/95 border border-sky-100 dark:border-emerald-500/25 rounded-2xl p-5 md:p-6 shadow-sm transition-all duration-200 ${
        hover
          ? 'hover:border-blue-300 dark:hover:border-pink-400/50 hover:shadow-lg hover:shadow-blue-500/5 dark:hover:shadow-pink-500/10 hover:-translate-y-0.5'
          : ''
      } ${glow ? 'border-blue-300 dark:border-pink-500/40 shadow-blue-500/10 dark:shadow-emerald-500/15 shadow-lg' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={`flex items-center justify-between gap-4 pb-4 border-b border-sky-100 dark:border-slate-800/60 mb-5 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <h3 className={`text-base md:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2 ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <p className={`text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={`${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={`mt-5 pt-4 border-t border-sky-100 dark:border-slate-800/60 flex items-center justify-between gap-3 ${className}`} {...props}>
    {children}
  </div>
);
