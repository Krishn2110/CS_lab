import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium font-body transition-all duration-150 focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-base rounded-full gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container shadow-sm shadow-primary/10',
    secondary:
      'bg-white text-text-main border border-outline-variant/40 hover:bg-surface-container-low shadow-sm',
    accent:
      'bg-[#F79D2A] text-white hover:bg-[#e08922] shadow-sm shadow-[#F79D2A]/20',
    outline:
      'border border-primary text-primary hover:bg-surface-container-low bg-transparent',
    ghost:
      'text-text-muted hover:text-text-main hover:bg-surface-container-high bg-transparent',
    destructive:
      'bg-error text-white hover:bg-red-700 shadow-sm shadow-error/20',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="material-symbols-outlined animate-spin text-[18px]">
          progress_activity
        </span>
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
