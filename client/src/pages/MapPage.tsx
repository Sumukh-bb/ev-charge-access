import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Navigation,
  Search,
  Filter,
  Layers,
  MapPin,
  List,
  Map as MapIcon,
  ShieldCheck,
  Accessibility,
  Zap,
} from 'lucide-react';
import { api } from '../services/api.js';
import { IChargingStation } from '../types/index.js';
import { LeafletMap } from '../components/LeafletMap.js';
import { StationCard } from '../components/StationCard.js';
import { useToast } from '../context/ToastContext.js';

export const MapPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [stations, setStations] = useState<IChargingStation[]>([]);
  const [selectedStation, setSelectedStation] = useState<IChargingStation | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // ALL, AVAILABLE, FAST, ACCESSIBLE
  const [activeTab, setActiveTab] = useState<'map' | 'list'>('map'); // for mobile toggle
  const [loading, setLoading] = useState(true);

  // Initial location params
  useEffect(() => {
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    if (lat && lng) {
      setUserLocation([Number(lat), Number(lng)]);
    }
  }, [searchParams]);

  useEffect(() => {
    const loadStations = async () => {
      try {
        const res = await api.getStations({ limit: 100 });
        setStations(res.stations);
        if (res.stations.length > 0 && !selectedStation) {
          setSelectedStation(res.stations[0]);
        }
      } catch (err) {
        console.error('Failed to load map stations', err);
      } finally {
        setLoading(false);
      }
    };
    loadStations();
  }, []);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    showToast('Locating your position...', 'info');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        showToast('Location updated on map!', 'success');
      },
      (err) => {
        showToast('Unable to retrieve location. Please check browser permissions.', 'error');
      },
      { timeout: 10000 }
    );
  };

  // Filtered stations on map
  const filteredStations = stations.filter((s) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.operator.toLowerCase().includes(q) ||
        s.pinCode.includes(q);
      if (!match) return false;
    }

    if (filterType === 'AVAILABLE' && s.availabilityStatus !== 'Available') return false;
    if (filterType === 'FAST' && s.chargingPower < 50) return false;
    if (
      filterType === 'ACCESSIBLE' &&
      s.accessibilityAttributes.wheelchairAccessibleParking !== true &&
      s.accessibilityAttributes.accessibleEntryAndPathways !== true
    )
      return false;

    return true;
  });

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-slate-100 dark:bg-slate-900 transition-colors">
      {/* Top Map Control Bar */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700/80 px-4 py-3 z-30 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter stations by city or name..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Quick Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filterType === 'ALL'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              All ({stations.length})
            </button>

            <button
              onClick={() => setFilterType('AVAILABLE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filterType === 'AVAILABLE'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              Available Only
            </button>

            <button
              onClick={() => setFilterType('FAST')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filterType === 'FAST'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300'
              }`}
            >
              Fast (≥50 kW)
            </button>

            <button
              onClick={() => setFilterType('ACCESSIBLE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
                filterType === 'ACCESSIBLE'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Accessibility className="w-3 h-3 text-cyan-400" />
              Accessible
            </button>
          </div>

          {/* Right Action: Locate Me & Mobile Switch */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            <button
              onClick={handleLocateMe}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Locate Me</span>
            </button>

            {/* Mobile View Toggle */}
            <div className="flex md:hidden bg-slate-100 dark:bg-slate-700 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('map')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                  activeTab === 'map' ? 'bg-white dark:bg-slate-800 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                Map
              </button>
              <button
                onClick={() => setActiveTab('list')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                  activeTab === 'list' ? 'bg-white dark:bg-slate-800 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List ({filteredStations.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Body: Synchronized Station List & Map */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Station List */}
        <div
          className={`w-full md:w-96 lg:w-[420px] bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700/80 overflow-y-auto p-4 space-y-4 shrink-0 transition-all ${
            activeTab === 'list' ? 'block' : 'hidden md:block'
          }`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {filteredStations.length} Stations Found
            </span>
            <span className="text-[11px] text-slate-400">Click card to zoom map pin</span>
          </div>

          {filteredStations.map((station) => (
            <StationCard
              key={station._id}
              station={station}
              isSelected={selectedStation?._id === station._id}
              onSelect={(st) => {
                setSelectedStation(st);
                setActiveTab('map'); // switch back to map on mobile click
              }}
            />
          ))}

          {filteredStations.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-xs">
              No charging stations match your current map filter.
            </div>
          )}
        </div>

        {/* Map Container */}
        <div
          className={`flex-1 h-full w-full relative ${
            activeTab === 'map' ? 'block' : 'hidden md:block'
          }`}
        >
          <LeafletMap
            stations={filteredStations}
            selectedStation={selectedStation}
            onSelectStation={(st) => setSelectedStation(st)}
            userLocation={userLocation}
          />

          {/* Map Status Legend Floating Overlay */}
          <div className="absolute top-4 left-4 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-3 border border-slate-200 dark:border-slate-700 shadow-lg text-xs space-y-2 pointer-events-auto">
            <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px] uppercase tracking-wider">
              Marker Status Key
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#22C55E]" />
              <span className="text-slate-700 dark:text-slate-300">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
              <span className="text-slate-700 dark:text-slate-300">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#64748B]" />
              <span className="text-slate-700 dark:text-slate-300">Status unknown</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
