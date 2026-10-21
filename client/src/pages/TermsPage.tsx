import React from 'react';
import { FileText } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 lg:py-16 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-white dark:bg-slate-800 p-8 sm:p-12 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <div className="space-y-2 border-b border-slate-100 dark:border-slate-700 pb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
            <FileText className="w-3.5 h-3.5" />
            <span>Terms of Service</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Terms and Conditions</h1>
          <p className="text-xs text-slate-400">Effective Date: October 2026 • EV Charge Access India</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Service Scope & Data Disclaimer</h2>
          <p>
            EV Charge Access is an independent informational and navigation platform designed to improve accessibility to electric vehicle charging infrastructure. While we actively verify station specifications, connector compatibility, and physical ramps, <strong>charging rates, parking fees, and live connector occupancy remain subject to the individual station operators</strong> (e.g., Tata Power, BESCOM, Zeon Charging, Jio-bp pulse).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Community Contributions & Moderation</h2>
          <p>
            Users who submit reviews, reports, or ratings agree to provide truthful, respectful feedback based on direct charging experiences. Defamatory, fraudulent, or abusive reviews will be moderated or removed by our administrative team.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Highway Range & Charging Estimations</h2>
          <p>
            All trip estimates and charging duration calculations are informational models based on stated vehicle capacities and standard cruising consumption. Actual vehicle range is inherently variable and depends on vehicle battery health, temperature, passenger/cargo payload, driving aggression, and headwind. Drivers are advised to never run their battery to 0% and to plan sufficient safety buffers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Limitation of Liability</h2>
          <p>
            EV Charge Access shall not be held liable for vehicle stranding, operator billing disputes, or equipment malfunctioning at physical charging sites. We encourage drivers to consult the respective operator mobile apps for real-time payment authentication.
          </p>
        </section>
      </div>
    </div>
  );
};
