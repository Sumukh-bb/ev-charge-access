import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  ShieldCheck,
  Accessibility,
  Mail,
  Phone,
  AlertCircle,
  ExternalLink,
  Heart,
} from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B3D2E] to-emerald-500 flex items-center justify-center text-white shadow-lg">
                <Zap className="w-5 h-5 text-emerald-300 fill-emerald-300" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                EV Charge <span className="text-emerald-400">Access</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Empowering India's electric vehicle transition with real-time station discovery, verified accessibility standards, transparent pricing, and smart trip planning.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 rounded-xl p-3 max-w-sm">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                <strong>Data Transparency Promise:</strong> We never simulate fake live availability. Unverified data is clearly flagged as "Status unknown".
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/stations" className="hover:text-emerald-400 transition-colors">
                  Find Charging Stations
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-emerald-400 transition-colors">
                  Interactive Map
                </Link>
              </li>
              <li>
                <Link to="/trip-planner" className="hover:text-emerald-400 transition-colors">
                  EV Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/cost-calculator" className="hover:text-emerald-400 transition-colors">
                  Charging Cost Calculator
                </Link>
              </li>
              <li>
                <Link to="/favourites" className="hover:text-emerald-400 transition-colors">
                  Saved Stations
                </Link>
              </li>
            </ul>
          </div>

          {/* Accessibility & Community */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Accessibility</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/accessibility" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <Accessibility className="w-4 h-4 text-cyan-400" />
                  Standards & Guidelines
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-400 transition-colors">
                  About Our Mission
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  Report a Station
                </Link>
              </li>
              <li>
                <a
                  href="https://openchargemap.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1 text-slate-400 text-xs"
                >
                  Open Charge Map Alliance <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Legal & Help</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-emerald-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-emerald-400 transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-emerald-400 transition-colors">
                  Contact Support
                </Link>
              </li>
              <li className="pt-2 flex items-center gap-2 text-xs text-slate-400">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                <span>support@evchargeaccess.in</span>
              </li>
              <li className="flex items-center gap-2 text-xs text-slate-400">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>1800 200 EV99 (24/7 Helpline)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Cities Covered Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800">
          <p className="text-xs text-slate-400 mb-3 font-semibold uppercase tracking-wider">
            Active Hubs & Supported Corridors
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            {['Bengaluru', 'Mysuru', 'Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi-NCR', 'Bengaluru-Mysuru NH 275', 'Mumbai-Pune Expressway'].map(
              (city) => (
                <Link
                  key={city}
                  to={`/stations?city=${encodeURIComponent(city.split(' ')[0])}`}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-300 hover:text-emerald-400 hover:bg-slate-750 transition-colors"
                >
                  {city}
                </Link>
              )
            )}
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} EV Charge Access Platform. Designed with accessibility & clean mobility in mind.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              Built for India with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            </span>
            <span className="text-emerald-400 font-mono">v1.0.0 Production</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
