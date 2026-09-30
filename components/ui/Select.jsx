import React from 'react';

export const Select = React.forwardRef(
  ({ label, error, fullWidth = true, children, className = '', id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''}`}>
        {label && (
          <label htmlFor={selectId} className="font-medium text-xs text-on-surface">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={`w-full py-2.5 px-4 pr-10 bg-surface-container-low border ${
              error ? 'border-error' : 'border-outline-variant/40'
            } rounded-full text-sm text-text-main appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm cursor-pointer ${className}`}
            {...props}
          >
            {children}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </div>
        </div>
        {error && <span className="text-xs text-error mt-0.5">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
