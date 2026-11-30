import React from 'react';
import { Button, ButtonProps } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
    variant?: ButtonProps['variant'];
    icon?: React.ReactNode;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 border border-dashed border-slate-800 rounded-2xl bg-slate-900/40 ${className}`}
    >
      {icon && (
        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-slate-400 mb-4 shadow-inner">
          {icon}
        </div>
      )}
      <h4 className="text-base font-bold text-slate-200">{title}</h4>
      {description && (
        <p className="text-xs text-slate-400 max-w-sm mt-1.5 leading-relaxed">{description}</p>
      )}
      {action && (
        <div className="mt-5">
          <Button
            variant={action.variant || 'primary'}
            size="sm"
            onClick={action.onClick}
            icon={action.icon}
          >
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
};
