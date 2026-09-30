import React from 'react';
import Link from 'next/link';

export const Breadcrumbs = ({ items }) => {
  return (
    <nav className="flex items-center gap-1.5 text-xs text-text-muted mb-4 select-none">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;

        return (
          <React.Fragment key={idx}>
            {idx > 0 && (
              <span className="material-symbols-outlined text-[14px] text-outline-variant">
                chevron_right
              </span>
            )}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="hover:text-primary hover:underline transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-text-main font-medium' : ''}>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
