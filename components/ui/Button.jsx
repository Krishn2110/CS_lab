import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium font-body transition-all duration-150 focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const sizeStyles = {
    xs: 'px-3 py-1.5 text-xs rounded-lg gap-1.5 font-medium',
    sm: 'px-3.5 py-2 text-xs rounded-xl gap-2 font-semibold',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2 font-semibold',
    lg: 'px-6 py-3.5 text-base rounded-2xl gap-2.5 font-semibold',
  };

  const variantStyles = {
    primary:
      'bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container shadow-xs shadow-primary/20',
    secondary:
      'bg-surface text-text-main border border-outline-variant/50 hover:bg-surface-container-high shadow-xs',
    outline:
      'bg-surface text-primary border border-primary/30 hover:bg-primary/5 hover:border-primary shadow-xs',
    ghost:
      'text-text-muted hover:text-text-main hover:bg-surface-container-high bg-transparent',
    accent:
      'bg-[#F79D2A] text-white hover:bg-[#e08922] shadow-xs shadow-[#F79D2A]/20',
    success:
      'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs shadow-emerald-600/20',
    destructive:
      'bg-error text-white hover:bg-red-700 shadow-xs shadow-error/20',
  };

  // Determine effective icon
  const resolvedIcon = icon || leftIcon;

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${
        variantStyles[variant] || variantStyles.primary
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="material-symbols-outlined animate-spin text-[16px]">
          progress_activity
        </span>
      ) : resolvedIcon ? (
        typeof resolvedIcon === 'string' ? (
          <span className="material-symbols-outlined text-[16px] shrink-0">
            {resolvedIcon}
          </span>
        ) : (
          resolvedIcon
        )
      ) : null}
      {children && <span>{children}</span>}
      {!isLoading && rightIcon}
    </button>
  );
};
