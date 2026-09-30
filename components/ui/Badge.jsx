import React from 'react';

export const Badge = ({
  children,
  variant = 'neutral',
  showDot = false,
  size = 'md',
  className = '',
}) => {
  const variantStyles = {
    success: 'bg-[#D1FAE5]/70 text-[#059669] border-[#A7F3D0]',
    warning: 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]',
    error: 'bg-[#FEE2E2] text-error border-[#FECACA]',
    info: 'bg-[#E0F2FE]/70 text-[#0369A1] border-[#BAE6FD]',
    neutral: 'bg-surface-container-high text-text-muted border-outline-variant/30',
    primary: 'bg-primary-fixed/40 text-primary-container border-primary-fixed/60',
  };

  const dotColor = {
    success: 'bg-[#10B981]',
    warning: 'bg-[#F59E0B]',
    error: 'bg-[#EF4444]',
    info: 'bg-[#0284C7]',
    neutral: 'bg-text-muted',
    primary: 'bg-primary-container',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor[variant]}`} />}
      {children}
    </span>
  );
};
