import React from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  CheckCircle2,
  ShieldCheck,
  Eye,
  Sliders,
  Keyboard,
  Maximize2,
  Lightbulb,
  ExternalLink,
} from 'lucide-react';

export const AccessibilityPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 lg:py-16 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300">
            <Accessibility className="w-3.5 h-3.5" />
            <span>Universal Design Standards</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            EV Charging Accessibility Guide & Standards
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Our mission is to make electric vehicle charging barrier-free across India through verified physical station audits and WCAG 2.2 AA digital accessibility.
          </p>
        </div>

        {/* Section 1: Physical Station Standards */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 lg:p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              Physical EV Charging Station Standards
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Guidelines derived from the Indian CPWD Harmonised Guidelines and International Universal Access standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Standard 1 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200/60 dark:border-slate-700 space-y-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center text-xs">1</span>
                Dedicated Extra-Wide Parking Bays
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Accessible EV charging stalls require a minimum width of <strong>3.6 meters</strong> (including a 1.2m side access aisle) to enable wheelchair deployment and vehicle egress without hitting bollards or adjacent vehicles.
              </p>
            </div>

            {/* Standard 2 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200/60 dark:border-slate-700 space-y-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-cyan-100 dark:bg-cyan-950 text-cyan-600 flex items-center justify-center text-xs">2</span>
                Zero-Step Flush Curb Ramps
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                The pathway connecting the vehicle parking bay to the charging kiosk must have a maximum slope of <strong>1:12 (8.33%)</strong> with zero-curb drop-offs. High road curbs without ramps prevent independent wheelchair charging.
              </p>
            </div>

            {/* Standard 3 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200/60 dark:border-slate-700 space-y-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center text-xs">3</span>
                Accessible Touchscreen & Holster Heights
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Operating displays, emergency stop buttons, RFID readers, and connector holsters must be mounted between <strong>0.9m and 1.2m</strong> above the ground surface to ensure comfortable seated reach.
              </p>
            </div>

            {/* Standard 4 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200/60 dark:border-slate-700 space-y-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-cyan-100 dark:bg-cyan-950 text-cyan-600 flex items-center justify-center text-xs">4</span>
                Cable Management & Counterbalance
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Liquid-cooled 120kW+ DC cables weigh upwards of 5-8 kg. Accessible stations must provide counterbalanced overhead suspension retractors or on-site attendants to assist drivers with physical limitations.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Platform WCAG 2.2 AA Compliance */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 lg:p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-cyan-500" />
              Digital Platform Accessibility (WCAG 2.2 AA)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Features built directly into the EV Charge Access web experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Sliders className="w-4 h-4 text-emerald-500" />
                Non-Color Dependent Indicators
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Station availability is never conveyed by color alone. Every badge includes clear text and distinct icons (Checkmark, Clock, AlertTriangle).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Keyboard className="w-4 h-4 text-cyan-500" />
                Full Keyboard Navigation
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Every interactive button, modal, form input, and station card is fully accessible using Tab, Enter, and arrow keys with visible high-contrast focus rings.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Maximize2 className="w-4 h-4 text-emerald-500" />
                High Contrast Colors
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                Color palette adheres to a minimum 4.5:1 contrast ratio against both light (#F8FAFC) and dark (#0B1320) backgrounds.
              </p>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="bg-emerald-50 dark:bg-emerald-950/40 p-8 rounded-3xl border border-emerald-200 dark:border-emerald-800 text-center space-y-4">
          <h3 className="text-xl font-bold text-emerald-950 dark:text-emerald-200">
            Have Feedback on Station Accessibility?
          </h3>
          <p className="text-xs text-emerald-800 dark:text-emerald-300 max-w-lg mx-auto">
            Report any station where physical access barriers exist, or suggest a new accessible EV charging hub.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/stations"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors"
            >
              Search Accessible Stations
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-semibold text-xs transition-colors"
            >
              Report a Barrier
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
