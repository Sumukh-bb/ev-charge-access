import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  Zap,
  RotateCcw,
  ShieldCheck,
  Accessibility,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../services/api.js';
import { IChargingStation } from '../types/index.js';
import { StationCard } from '../components/StationCard.js';

const CITIES = ['All', 'Bengaluru', 'Mysuru', 'Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi-NCR'];
const CONNECTORS = ['All', 'CCS2', 'Type 2', 'GB/T', 'CHAdeMO'];
const CHARGING_TYPES = ['All', 'DC', 'AC', 'AC/DC Fast'];

export const FindStationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters State
  const [city, setCity] = useState(searchParams.get('city') || 'All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [connector, setConnector] = useState(searchParams.get('connector') || 'All');
  const [chargingType, setChargingType] = useState(searchParams.get('type') || 'All');
  const [minPower, setMinPower] = useState(searchParams.get('power') ? Number(searchParams.get('power')) : 0);
  const [maxPrice, setMaxPrice] = useState(25);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('recommended');
  const [page, setPage] = useState(1);

  // Data & UI State
  const [stations, setStations] = useState<IChargingStation[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const fetchStations = async () => {
    setLoading(true);
    try {
      const res = await api.getStations({
        city: city !== 'All' ? city : undefined,
        search: search.trim() || undefined,
        connector: connector !== 'All' ? connector : undefined,
        chargingType: chargingType !== 'All' ? chargingType : undefined,
        powerMin: minPower > 0 ? minPower : undefined,
        priceMax: maxPrice < 25 ? maxPrice : undefined,
        availability: availableOnly ? 'Available' : undefined,
        verifiedOnly: verifiedOnly ? true : undefined,
        accessibleOnly: accessibleOnly ? true : undefined,
        sort: sort !== 'recommended' ? sort : undefined,
        page,
        limit: 9,
      });

      setStations(res.stations);
      setTotal(res.total);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error('Failed to load stations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStations();
  }, [city, search, connector, chargingType, minPower, maxPrice, verifiedOnly, accessibleOnly, availableOnly, sort, page]);

  const resetFilters = () => {
    setCity('All');
    setSearch('');
    setConnector('All');
    setChargingType('All');
    setMinPower(0);
    setMaxPrice(25);
    setVerifiedOnly(false);
    setAccessibleOnly(false);
    setAvailableOnly(false);
    setSort('recommended');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Find Charging Stations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, and verify high-speed EV chargers across India with verified accessibility information.
          </p>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
          {CITIES.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCity(c);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                city === c
                  ? 'bg-[#0B3D2E] text-white shadow-md shadow-emerald-950/20'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls Bar */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/80 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by station name, operator, area, or PIN code..."
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            <button
              onClick={() => setShowFiltersMobile(!showFiltersMobile)}
              className="md:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 whitespace-nowrap hidden sm:inline">
                Sort by:
              </span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="recommended">Recommended & Verified</option>
                <option value="power-desc">Highest Speed (kW)</option>
                <option value="price-asc">Lowest Price (₹/kWh)</option>
                <option value="rating-desc">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content Layout: Filters Sidebar + Station Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div
            className={`md:block md:col-span-1 space-y-6 bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-sm h-fit ${
              showFiltersMobile ? 'block mb-6' : 'hidden'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Filter className="w-4 h-4 text-emerald-600" />
                Filter Stations
              </h3>
              <button
                onClick={resetFilters}
                className="text-xs text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1"
                title="Reset all filters"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Connector Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Connector Standard
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CONNECTORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setConnector(c);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      connector === c
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Charging Power Filter */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                <span>Minimum Power</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {minPower > 0 ? `${minPower} kW+` : 'Any Speed'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[0, 50, 120].map((pw) => (
                  <button
                    key={pw}
                    onClick={() => {
                      setMinPower(pw);
                      setPage(1);
                    }}
                    className={`py-1.5 text-xs rounded-lg font-medium transition-colors ${
                      minPower === pw
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {pw === 0 ? 'All' : `${pw} kW`}
                  </button>
                ))}
              </div>
            </div>

            {/* Charging Type Filter */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Charger Mode
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CHARGING_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setChargingType(t);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      chargingType === t
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Max Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                <span>Max Tariff</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {maxPrice >= 25 ? 'Any Tariff' : `≤ ₹${maxPrice}/kWh`}
                </span>
              </div>
              <input
                type="range"
                min="14"
                max="25"
                step="1"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>₹14/kWh</span>
                <span>₹20/kWh</span>
                <span>₹25+/kWh</span>
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => {
                    setAvailableOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 accent-emerald-600"
                />
                <span>Available Chargers Only</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={accessibleOnly}
                  onChange={(e) => {
                    setAccessibleOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 accent-emerald-600"
                />
                <span className="flex items-center gap-1">
                  <Accessibility className="w-3.5 h-3.5 text-cyan-500" />
                  Wheelchair Accessible Only
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => {
                    setVerifiedOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 accent-emerald-600"
                />
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Verified Stations Only
                </span>
              </label>
            </div>
          </div>

          {/* Results Grid */}
          <div className="md:col-span-3 space-y-6">
            {/* Status bar */}
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Showing <strong className="text-slate-900 dark:text-white">{stations.length}</strong> of{' '}
                <strong className="text-slate-900 dark:text-white">{total}</strong> stations
              </span>
              {verifiedOnly && <span className="text-emerald-600 font-semibold">• Verified Records</span>}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 animate-pulse space-y-4"
                  >
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                    <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                    <div className="h-16 bg-slate-100 dark:bg-slate-750 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : stations.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-400 flex items-center justify-center mx-auto">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  No charging stations found
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Try adjusting your filter settings, selecting another city, or removing connector constraints.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-md"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stations.map((station) => (
                  <StationCard key={station._id} station={station} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-300"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 px-3">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-300"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
