import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Zap,
  MapPin,
  Map as MapIcon,
  Search,
  Navigation,
  ShieldCheck,
  Compass,
  Calculator,
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Info,
  Clock,
  Layers,
} from 'lucide-react';
import { api } from '../services/api.js';
import { IChargingStation } from '../types/index.js';
import { StationCard } from '../components/StationCard.js';
import { useToast } from '../context/ToastContext.js';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredStations, setFeaturedStations] = useState<IChargingStation[]>([]);
  const [stats, setStats] = useState({
    totalStations: 25,
    availableStations: 14,
    fastStations: 18,
    citiesCovered: 7,
  });
  const [loading, setLoading] = useState(true);
  const [locatingUser, setLocatingUser] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [stationRes, statsRes] = await Promise.all([
          api.getStations({ limit: 6, verifiedOnly: true }),
          api.getAdminStats(),
        ]);
        setFeaturedStations(stationRes.stations);
        if (statsRes) {
          setStats({
            totalStations: statsRes.totalStations || 25,
            availableStations: statsRes.available || 14,
            fastStations: statsRes.fastChargingStations || 18,
            citiesCovered: statsRes.citiesCount || 7,
          });
        }
      } catch (err) {
        console.warn('Using offline cached home data');
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/stations?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/stations');
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    setLocatingUser(true);
    showToast('Requesting your current location...', 'info');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingUser(false);
        const { latitude, longitude } = pos.coords;
        showToast('Location detected! Opening interactive map.', 'success');
        navigate(`/map?lat=${latitude}&lng=${longitude}`);
      },
      (err) => {
        setLocatingUser(false);
        showToast('Location permission denied or unavailable. You can search by city or PIN.', 'info');
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B3D2E] via-[#093226] to-slate-900 text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Subtle decorative glowing mesh */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and Search */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>Next-Generation EV Charging Accessibility for India</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Charge Smarter. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-emerald-200">
                  Travel Farther.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Find accessible EV charging stations near you, check charger availability, compare charging costs, and travel confidently with EV Charge Access.
              </p>

              {/* Search Bar Input Container */}
              <div className="bg-white/10 dark:bg-slate-900/80 backdrop-blur-xl p-2 rounded-2xl border border-white/20 shadow-2xl max-w-xl">
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="relative flex-1 w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Enter your city, area, or PIN code..."
                      className="w-full pl-11 pr-4 py-3 bg-white/15 text-white placeholder-slate-300 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 border border-white/10"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-sm shadow-lg hover:shadow-emerald-500/25 transition-all shrink-0"
                  >
                    Find Stations
                  </button>
                </form>

                {/* Sub-actions: Current Location & Explore Map */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 px-2 text-xs text-slate-300">
                  <button
                    onClick={handleUseLocation}
                    disabled={locatingUser}
                    className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 hover:underline font-medium transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {locatingUser ? 'Detecting Location...' : 'Use My Current Location'}
                  </button>

                  <div className="flex items-center gap-2">
                    <span>Popular:</span>
                    <button
                      onClick={() => navigate('/stations?city=Bengaluru')}
                      className="hover:text-emerald-300 underline"
                    >
                      Bengaluru
                    </button>
                    <button
                      onClick={() => navigate('/stations?city=Mysuru')}
                      className="hover:text-emerald-300 underline"
                    >
                      Mysuru
                    </button>
                    <button
                      onClick={() => navigate('/stations?city=Mumbai')}
                      className="hover:text-emerald-300 underline"
                    >
                      Mumbai
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-900 font-bold text-sm shadow-md hover:bg-slate-100 transition-colors"
                >
                  <MapIcon className="w-4 h-4 text-emerald-600" />
                  Explore Live Map
                </Link>
                <Link
                  to="/trip-planner"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/20 transition-colors"
                >
                  <Compass className="w-4 h-4 text-cyan-300" />
                  Plan Highway Route
                </Link>
              </div>
            </div>

            {/* Right Column: Graphic Showcase Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-2xl p-6 rounded-3xl border border-white/20 shadow-2xl text-slate-100 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Smart Station Telemetry
                    </span>
                  </div>
                  <span className="text-[11px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-400/30">
                    Live Verified
                  </span>
                </div>

                {/* Simulated Station Preview */}
                <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-700/60 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Tata Power EZ Charge
                      </span>
                      <h4 className="font-bold text-sm text-white">Phoenix Marketcity Whitefield</h4>
                      <p className="text-xs text-slate-400">Bengaluru • 60 kW DC Fast</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Available (2/4)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-slate-800 p-2 rounded-lg">
                      <span className="text-slate-400 text-[10px]">Charging Tariff</span>
                      <p className="font-bold text-white">₹18.50 / kWh</p>
                    </div>
                    <div className="bg-slate-800 p-2 rounded-lg">
                      <span className="text-slate-400 text-[10px]">Accessibility</span>
                      <p className="font-bold text-cyan-300">Dedicated Wide Bay</p>
                    </div>
                  </div>
                </div>

                {/* Real-world Highway Trip Teaser */}
                <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-700/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-300">Bengaluru ➔ Mysuru Expressway</span>
                    <span className="text-emerald-400 font-mono">145 km</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-full w-3/4 rounded-full" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>1 Stop Suggested: Maddur (120 kW)</span>
                    <span>Arrival SoC: 28%</span>
                  </div>
                </div>

                <div className="pt-2 text-center text-xs text-slate-400">
                  <p>Open standards compliant with OCPI, OpenStreetMap, & Bureau of Indian Standards.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK STATISTICS BAR */}
      <section className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 py-8 relative -mt-8 mx-4 sm:mx-8 lg:mx-auto max-w-7xl rounded-2xl shadow-xl z-20">
        <div className="px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {stats.totalStations}+
              </span>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Charging Stations
              </p>
            </div>

            <div className="space-y-1 border-l border-slate-200 dark:border-slate-700">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {stats.availableStations}
              </span>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Currently Available
              </p>
            </div>

            <div className="space-y-1 border-l border-slate-200 dark:border-slate-700">
              <span className="text-2xl sm:text-3xl font-extrabold text-cyan-600 dark:text-cyan-400">
                {stats.fastStations}
              </span>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Fast Chargers (≥50 kW)
              </p>
            </div>

            <div className="space-y-1 border-l border-slate-200 dark:border-slate-700">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#0B3D2E] dark:text-emerald-300">
                {stats.citiesCovered}
              </span>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Major Hubs & Corridors
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Real-world demo dataset includes both verified operator feeds and clearly labeled sample records.
            </span>
          </div>
        </div>
      </section>

      {/* FEATURED CHARGING STATIONS SECTION */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 mb-2">
              <Zap className="w-3.5 h-3.5" />
              <span>Verified High-Speed Infrastructure</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Featured Charging Stations
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Equipped with high-speed DC fast chargers, verified accessibility access, and transparent pricing across major corridors.
            </p>
          </div>

          <Link
            to="/stations"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 group shrink-0"
          >
            <span>View All Stations</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Stations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredStations.slice(0, 6).map((station) => (
            <StationCard key={station._id} station={station} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-slate-100 dark:bg-slate-850/60 py-16 lg:py-20 border-y border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              How It Works
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Three seamless steps to power your electric vehicle journey with complete peace of mind.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-xl flex items-center justify-center">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Find</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Search nearby stations by city, locality, or PIN code. Filter by compatible connector types (CCS2, Type 2) and wheelchair accessibility.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 font-extrabold text-xl flex items-center justify-center">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Compare</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Check charging speed in kW, real-time connector availability status, transparent per-kWh tariffs, and verified accessibility attributes.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0B3D2E]/20 text-[#0B3D2E] dark:text-emerald-300 font-extrabold text-xl flex items-center justify-center">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Charge</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Navigate directly to the charging bay using OpenStreetMap or Google Maps turn-by-turn guidance and plug in with confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM BENEFITS SECTION */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300">
              <Accessibility className="w-3.5 h-3.5" />
              <span>Accessibility & Transparency First</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
              Designed for Every Driver, Every Vehicle, Every Journey.
            </h2>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              EV Charge Access was built from the ground up to eliminate range anxiety and physical barriers. We ensure that accessibility is not an afterthought, but a verified standard.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Accessible Station Audits</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Detailed reporting on wheelchair parking bays, flush curb ramps, screen mounting heights, and cable handling assistance.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-cyan-100 dark:bg-cyan-950/80 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Smart Trip Planner with Realistic Charging Stops</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Calculates battery consumption and recommends required highway stops based on battery capacity, SoC, and charger power.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Cost & Grid Energy Transparency</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Accounts for charging efficiency losses and tapering curves so you know exactly what each charge will cost.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                to="/accessibility"
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Read Accessibility Standards
              </Link>
              <Link
                to="/cost-calculator"
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Try Cost Calculator
              </Link>
            </div>
          </div>

          {/* Interactive Feature Highlights Box */}
          <div className="bg-gradient-to-br from-emerald-950 to-slate-900 p-8 rounded-3xl text-white space-y-6 shadow-xl border border-emerald-800/40">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              Indian EV Network Highlights
            </h3>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
                  <span>Major Networks Integrated</span>
                  <span>CCS2 & Type 2</span>
                </div>
                <p className="text-xs text-slate-300">
                  Tata Power EZ Charge, Ather Grid, Jio-bp pulse, Zeon Charging, Statiq, BESCOM, and ChargeZone.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-cyan-300">
                  <span>High-Traffic Expressways</span>
                  <span>120 kW Superchargers</span>
                </div>
                <p className="text-xs text-slate-300">
                  Bengaluru-Mysuru NH 275, Mumbai-Pune Expressway, and Chennai OMR corridor mapped with verified rest-stop amenities.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
                  <span>Community Verification</span>
                  <span>Direct Moderation</span>
                </div>
                <p className="text-xs text-slate-300">
                  Report incorrect tariffs or broken connectors to keep the nationwide charging map accurate and honest.
                </p>
              </div>
            </div>

            <div className="pt-2 text-center">
              <Link
                to="/register"
                className="inline-block w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-sm shadow-lg transition-all"
              >
                Join EV Charge Access Free
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
