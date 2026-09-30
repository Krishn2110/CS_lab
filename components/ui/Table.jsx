import React from 'react';

export const Table = ({
  className = '',
  children,
  ...props
}) => (
  <div className="w-full overflow-x-auto">
    <table className={`w-full text-left border-collapse min-w-[700px] ${className}`} {...props}>
      {children}
    </table>
  </div>
);

export const TableHeader = ({
  className = '',
  children,
  ...props
}) => (
  <thead className={`bg-surface-container-lowest/60 border-b border-[#F1F5F9] ${className}`} {...props}>
    {children}
  </thead>
);

export const TableBody = ({
  className = '',
  children,
  ...props
}) => (
  <tbody className={`divide-y divide-[#F1F5F9] text-sm text-text-main ${className}`} {...props}>
    {children}
  </tbody>
);

export const TableRow = ({
  className = '',
  children,
  ...props
}) => (
  <tr className={`hover:bg-[#F8FAFC] transition-colors group ${className}`} {...props}>
    {children}
  </tr>
);

export const TableHead = ({
  className = '',
  children,
  ...props
}) => (
  <th
    className={`py-4 px-6 text-xs font-semibold text-text-muted uppercase tracking-wider ${className}`}
    {...props}
  >
    {children}
  </th>
);

export const TableCell = ({
  className = '',
  children,
  ...props
}) => (
  <td className={`py-4 px-6 ${className}`} {...props}>
    {children}
  </td>
);
