import React from 'react';
import { Shield, Lock } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 lg:py-16 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-white dark:bg-slate-800 p-8 sm:p-12 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <div className="space-y-2 border-b border-slate-100 dark:border-slate-700 pb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
            <Lock className="w-3.5 h-3.5" />
            <span>Data Privacy Commitment</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
          <p className="text-xs text-slate-400">Effective Date: October 2026 • EV Charge Access India</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Geolocation & User Position Data</h2>
          <p>
            EV Charge Access utilizes the browser's Geolocation API solely to compute distances to nearby charging stations and highlight your location on the Leaflet OpenStreetMap view. We <strong>never</strong> access your device's coordinates without explicit browser permission, and your real-time coordinates are never stored, sold, or shared with third-party advertising networks.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Information We Collect</h2>
          <p>When you register for an account, we collect:</p>
          <ul className="list-disc list-inside space-y-1 pl-2">
            <li>Your name and contact email address.</li>
            <li>Cryptographically salted and hashed passwords (plain passwords are never stored).</li>
            <li>Optional vehicle parameters (battery capacity in kWh, connector type) used to provide tailored trip calculations.</li>
            <li>Saved favourite charging stations and community reviews you choose to submit.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Third-Party Map & Routing APIs</h2>
          <p>
            Map tiles are loaded via OpenStreetMap in strict adherence to their tile usage policy. External routing queries for distance calculations do not transmit personally identifiable user data.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">4. User Rights & Account Deletion</h2>
          <p>
            You retain full control over your saved favourites, reviews, and account details. You may request complete removal of your profile data at any time by contacting privacy@evchargeaccess.in.
          </p>
        </section>
      </div>
    </div>
  );
};
