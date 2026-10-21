import React from 'react';
import { Accessibility, Check, X, HelpCircle } from 'lucide-react';
import { IAccessibilityAttributes } from '../types/index.js';

interface AccessibilityBadgeProps {
  attributes: IAccessibilityAttributes;
  compact?: boolean;
}

export const AccessibilityBadge: React.FC<AccessibilityBadgeProps> = ({
  attributes,
  compact = false,
}) => {
  const isAccessible =
    attributes.wheelchairAccessibleParking === true ||
    attributes.accessibleEntryAndPathways === true;

  const isAuditPending =
    attributes.wheelchairAccessibleParking === null &&
    attributes.accessibleEntryAndPathways === null;

  if (compact) {
    if (isAccessible) {
      return (
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800"
          title="Verified accessible parking & pathway"
        >
          <Accessibility className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>Accessible</span>
        </span>
      );
    }
    if (isAuditPending) {
      return (
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-slate-50 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
          title="Accessibility features not yet audited"
        >
          <HelpCircle className="w-3 h-3 text-slate-400" />
          <span>Audit Pending</span>
        </span>
      );
    }
    return (
      <span
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
        title="Limited accessibility reported"
      >
        <Accessibility className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        <span>Limited Access</span>
      </span>
    );
  }

  // Expanded detailed checklist
  return (
    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-slate-200 dark:border-slate-700">
        <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Accessibility className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          Accessibility Attributes
        </span>
        <span className="text-[11px] text-slate-500">WCAG & CPWD Standards</span>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          {attributes.wheelchairAccessibleParking === true ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : attributes.wheelchairAccessibleParking === false ? (
            <X className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="text-slate-700 dark:text-slate-300">Accessible Parking</span>
        </div>

        <div className="flex items-center gap-1.5">
          {attributes.accessibleEntryAndPathways === true ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : attributes.accessibleEntryAndPathways === false ? (
            <X className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="text-slate-700 dark:text-slate-300">Level Ramps & Paths</span>
        </div>

        <div className="flex items-center gap-1.5">
          {attributes.accessibleRestrooms === true ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : attributes.accessibleRestrooms === false ? (
            <X className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="text-slate-700 dark:text-slate-300">Accessible Restrooms</span>
        </div>

        <div className="flex items-center gap-1.5">
          {attributes.adequateLightingAndSafety === true ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : attributes.adequateLightingAndSafety === false ? (
            <X className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="text-slate-700 dark:text-slate-300">Well-lit & Attended</span>
        </div>
      </div>

      {attributes.notes && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 italic">
          "{attributes.notes}"
        </p>
      )}
    </div>
  );
};
