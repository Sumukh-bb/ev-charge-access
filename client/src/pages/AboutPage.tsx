import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Accessibility,
  ShieldCheck,
  Compass,
  CheckCircle2,
  Users,
  Target,
  Globe2,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 lg:py-16 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
            <Zap className="w-3.5 h-3.5" />
            <span>Our Mission & Values</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Democratizing EV Charging Across India
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            EV Charge Access was created to solve the two biggest barriers to electric mobility adoption in India: charging uncertainty and physical accessibility barriers.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 flex items-center justify-center">
              <Accessibility className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Accessibility by Design</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Charging an electric vehicle should never be limited by physical ability. We catalog critical accessibility attributes — such as extra-wide parking bays, step-free curb ramps, accessible screen heights, and cable weight assistance — with physical field audit verification.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Zero Simulated Data</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              We uphold strict telemetry transparency. If live charger occupancy cannot be verified via direct operator telemetry, we display "Status unknown" instead of fabricating real-time availability. Sample demonstration data is always clearly distinguished from verified feeds.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0B3D2E]/20 text-[#0B3D2E] dark:text-emerald-300 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Engineering-Accurate Trip Planning</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Our highway trip algorithms account for real-world EV physics: battery degradation reserve, cruising consumption at 85 km/h, AC load, and charging tapering curves above 80% State of Charge.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Interoperability Across India</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Supporting all prominent charging operators — including Tata Power EZ Charge, Ather Grid, Zeon Charging, Jio-bp pulse, Statiq, BESCOM, and Relux — in major metropolitan hubs like Bengaluru, Mysuru, Chennai, Hyderabad, Mumbai, Pune, and Delhi-NCR.
            </p>
          </div>
        </div>

        {/* Commitment Statement */}
        <div className="bg-gradient-to-br from-[#0B3D2E] to-slate-900 p-8 rounded-3xl text-white shadow-xl space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Our Open Data Commitment
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            EV Charge Access works in harmony with open standard initiatives including the Open Charge Map alliance, OpenStreetMap geocoding, and National e-Mobility registries. Every driver contribution undergoes community review to ensure the charging public always receives reliable information.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/stations"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all"
            >
              Explore Stations Directory
            </Link>
            <Link
              to="/accessibility"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              View Accessibility Guidelines
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
