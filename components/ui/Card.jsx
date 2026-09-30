import React from 'react';

export const Card = ({
  variant = 'glass',
  children,
  className = '',
  ...props
}) => {
  const variantStyles = {
    glass: 'glass-card',
    solid: 'bg-surface border border-outline-variant/30 shadow-sm',
    flat: 'bg-surface-container-low border border-outline-variant/20',
  };

  return (
    <div className={`rounded-xl ${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};
