import React from 'react';
import { CheckCircle2, Clock, HelpCircle, AlertTriangle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'Available' | 'Occupied' | 'Status unknown' | 'Maintenance' | string;
  availableConnectors?: number | null;
  totalConnectors?: number;
  showCount?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  availableConnectors,
  totalConnectors,
  showCount = true,
}) => {
  if (status === 'Available') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
        title="Verified available charging bays"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>
          Available
          {showCount && availableConnectors !== null && availableConnectors !== undefined && totalConnectors
            ? ` (${availableConnectors}/${totalConnectors})`
            : ''}
        </span>
      </span>
    );
  }

  if (status === 'Occupied') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
        title="All connectors currently in use"
      >
        <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        <span>Occupied {showCount && totalConnectors ? `(0/${totalConnectors})` : ''}</span>
      </span>
    );
  }

  if (status === 'Maintenance') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800"
        title="Under maintenance or out of order"
      >
        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
        <span>Maintenance</span>
      </span>
    );
  }

  // Default: Status unknown (Transparent, no false live claims)
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-600"
      title="Live occupancy data not connected. Check operator app on arrival."
    >
      <HelpCircle className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
      <span>Status unknown</span>
    </span>
  );
};
