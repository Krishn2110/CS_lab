import React from 'react';
import { Button } from './Button';

export const LoadingState = ({
  message = 'Loading laboratory environment...',
}) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-4" />
    <p className="text-sm font-medium text-text-muted">{message}</p>
  </div>
);

export const EmptyState = ({
  icon = 'inbox',
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="glass-card rounded-2xl p-12 flex flex-col items-center justify-center text-center">
    <div className="w-16 h-16 rounded-full bg-surface-container-high text-primary flex items-center justify-center mb-4">
      <span className="material-symbols-outlined text-[32px]">{icon}</span>
    </div>
    <h3 className="font-display font-semibold text-lg text-text-main mb-1">{title}</h3>
    <p className="text-sm text-text-muted max-w-sm mb-6">{description}</p>
    {actionLabel && onAction && (
      <Button variant="primary" size="md" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export const ErrorState = ({
  title = 'Something went wrong',
  message,
  onRetry,
}) => (
  <div className="glass-card rounded-2xl p-8 border border-error/30 bg-error/5 flex flex-col items-center justify-center text-center">
    <div className="w-12 h-12 rounded-full bg-error/10 text-error flex items-center justify-center mb-3">
      <span className="material-symbols-outlined text-[28px]">warning</span>
    </div>
    <h3 className="font-display font-semibold text-base text-text-main mb-1">{title}</h3>
    <p className="text-xs text-text-muted max-w-md mb-4">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try Again
      </Button>
    )}
  </div>
);
