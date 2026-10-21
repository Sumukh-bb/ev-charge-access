import React, { useState } from 'react';
import {
  Compass,
  Zap,
  MapPin,
  ArrowRight,
  Clock,
  BatteryCharging,
  Navigation,
  Info,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api.js';
import { ITripPlan, IChargingStation } from '../types/index.js';
import { LeafletMap } from '../components/LeafletMap.js';
import { useToast } from '../context/ToastContext.js';

const POPULAR_CORRIDORS = [
  { origin: 'Bengaluru', destination: 'Mysuru', label: 'Bengaluru ↔ Mysuru (NH 275 Expressway)' },
  { origin: 'Mumbai', destination: 'Pune', label: 'Mumbai ↔ Pune Expressway' },
  { origin: 'Bengaluru', destination: 'Chennai', label: 'Bengaluru ↔ Chennai Corridor' },
  { origin: 'Bengaluru', destination: 'Hyderabad', label: 'Bengaluru ↔ Hyderabad (NH 44)' },
];

export const TripPlannerPage: React.FC = () => {
  const { showToast } = useToast();

  // Inputs
  const [origin, setOrigin] = useState('Bengaluru');
  const [destination, setDestination] = useState('Mysuru');
  const [batteryCapacity, setBatteryCapacity] = useState(40.5); // Tata Nexon EV LR
  const [currentSoC, setCurrentSoC] = useState(80);
  const [targetArrivalSoC, setTargetArrivalSoC] = useState(25);
  const [consumptionRate, setConsumptionRate] = useState(15.5); // kWh / 100 km

  // Result & State
  const [tripPlan, setTripPlan] = useState<ITripPlan | null>(null);
  const [calculating, setCalculating] = useState(false);

  const handleCalculateTrip = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      showToast('Please enter both origin and destination.', 'error');
      return;
    }

    setCalculating(true);
    try {
      const plan = await api.estimateTrip({
        origin,
        destination,
        batteryCapacityKWh: Number(batteryCapacity),
        currentBatteryPercent: Number(currentSoC),
        targetArrivalPercent: Number(targetArrivalSoC),
        energyConsumptionPer100Km: Number(consumptionRate),
      });

      setTripPlan(plan);
      showToast('Trip route & charging plan computed!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error planning trip route', 'error');
    } finally {
      setCalculating(false);
    }
  };

  // Convert suggested stops to mock station objects for Leaflet rendering
  const mapStopStations: IChargingStation[] = (tripPlan?.suggestedStops || []).map((stop) => ({
    _id: stop.stationId,
    name: stop.stationName,
    operator: stop.operator || 'Fast Charger',
    address: stop.address || stop.city,
    city: stop.city,
    state: '',
    pinCode: '',
    latitude: stop.coordinates ? stop.coordinates[0] : 12.5841,
    longitude: stop.coordinates ? stop.coordinates[1] : 77.0427,
    connectorTypes: stop.connectorTypes || ['CCS2'],
    chargingPower: stop.chargingPower,
    chargingType: 'DC',
    totalConnectors: 4,
    availableConnectors: 2,
    availabilityStatus: 'Available',
    pricing: { pricePerKWh: 20, currency: 'INR', parkingFee: 'Free', tariffDetails: '' },
    openingHours: '24/7',
    accessibilityAttributes: {
      wheelchairAccessibleParking: true,
      accessibleEntryAndPathways: true,
      accessibleRestrooms: true,
      clearSignage: true,
      adequateLightingAndSafety: true,
      stationScreenHeightAccessible: true,
      cableManagementAssistance: true,
      notes: '',
    },
    nearbyAmenities: ['Rest stop'],
    contact: { phone: '', email: '', helpline: '' },
    isVerified: true,
    isSampleData: false,
    dataSource: 'Highway Network',
    lastVerified: new Date().toISOString(),
    rating: 4.8,
    reviewCount: 30,
  }));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Smart Inter-City Navigation</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            EV Trip Planner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Plan multi-city highway routes with realistic energy modeling, required charging stop identification, and battery arrival estimates.
          </p>
        </div>

        {/* Popular Corridors Quick Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
            Quick Corridors:
          </span>
          {POPULAR_CORRIDORS.map((c) => (
            <button
              key={c.label}
              onClick={() => {
                setOrigin(c.origin);
                setDestination(c.destination);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-emerald-500 shrink-0 transition-colors"
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Top Split: Form Inputs & Map/Output */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Form: Vehicle & Route Parameters */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-500" />
              Route & EV Parameters
            </h2>

            <form onSubmit={handleCalculateTrip} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Origin City
                  </label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Destination City
                  </label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Mysuru"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Battery Capacity (kWh)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={batteryCapacity}
                  onChange={(e) => setBatteryCapacity(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <span className="text-[10px] text-slate-400">
                  Standard Nexon EV LR: 40.5 kWh • XUV400: 39.4 kWh • ZS EV: 50.3 kWh
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Starting SoC (%)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={currentSoC}
                    onChange={(e) => setCurrentSoC(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Target Arrival SoC (%)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="50"
                    value={targetArrivalSoC}
                    onChange={(e) => setTargetArrivalSoC(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Consumption Rate (kWh / 100 km)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={consumptionRate}
                  onChange={(e) => setConsumptionRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <span className="text-[10px] text-slate-400">
                  Highway cruising at 85 km/h with AC typically consumes 14.5 - 16.5 kWh/100km.
                </span>
              </div>

              <button
                type="submit"
                disabled={calculating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4" />
                <span>{calculating ? 'Calculating Highway Route...' : 'Calculate Route & Stops'}</span>
              </button>
            </form>
          </div>

          {/* Right Map & Results Visualization */}
          <div className="lg:col-span-7 space-y-6">
            {/* Interactive Leaflet Route Map */}
            <div className="h-80 w-full rounded-3xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
              <LeafletMap
                stations={mapStopStations}
                routePolyline={tripPlan?.routePolyline}
                zoom={9}
              />
            </div>

            {/* Trip Plan Summary Output */}
            {tripPlan ? (
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-5 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{tripPlan.origin}</span>
                      <ArrowRight className="w-4 h-4 text-emerald-500" />
                      <span>{tripPlan.destination}</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Estimated Distance: <strong className="text-slate-900 dark:text-white">{tripPlan.distanceKm} km</strong>
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-bold ${
                      tripPlan.needsChargingStop
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300'
                    }`}
                  >
                    {tripPlan.needsChargingStop ? '1+ Charging Stop Advised' : 'Direct Journey Achievable'}
                  </span>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-100 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Energy Required</span>
                    <p className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      {tripPlan.energyRequiredKWh} kWh
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-100 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Direct Arrival SoC</span>
                    <p
                      className={`font-extrabold text-sm sm:text-base ${
                        tripPlan.estimatedRemainingPercent < tripPlan.targetArrivalPercent
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {tripPlan.estimatedRemainingPercent}%
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-100 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Stops Suggested</span>
                    <p className="font-extrabold text-sm sm:text-base text-cyan-600 dark:text-cyan-400">
                      {tripPlan.suggestedStops.length} Stops
                    </p>
                  </div>
                </div>

                {/* Suggested Charging Stops Details */}
                {tripPlan.suggestedStops.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Recommended Highway Charging Stops
                    </h4>

                    {tripPlan.suggestedStops.map((stop, idx) => (
                      <div
                        key={stop.stationId}
                        className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                              Stop #{idx + 1} • {stop.operator}
                            </span>
                            <h5 className="font-bold text-slate-900 dark:text-white text-sm">
                              {stop.stationName}
                            </h5>
                            <p className="text-slate-500 text-[11px]">{stop.address || stop.city}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-extrabold text-xs">
                            {stop.chargingPower} kW DC
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1 text-slate-700 dark:text-slate-300 text-center font-medium bg-white/70 dark:bg-slate-900/60 p-2 rounded-xl">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Charge Duration</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              ~{stop.chargeDurationMins} mins
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Energy Added</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              +{stop.energyAddedKWh} kWh
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Estimated Cost</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              ₹{stop.estimatedCost}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-400">
                            Connectors: {stop.connectorTypes.join(', ')}
                          </span>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${
                              stop.coordinates ? `${stop.coordinates[0]},${stop.coordinates[1]}` : stop.stationName
                            }`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            Navigate to Station
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Engineering Assumptions & Warnings */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200 dark:border-slate-700 space-y-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                    <Info className="w-4 h-4 text-cyan-500" />
                    <span>Calculation Assumptions & Disclaimers</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px]">
                    {tripPlan.assumptions.map((asm, i) => (
                      <li key={i}>{asm}</li>
                    ))}
                    <li className="text-amber-600 dark:text-amber-400">
                      <strong>Important:</strong> Actual charging times and range depend on ambient temperature, charging tapers above 80% SoC, wind resistance, and payload. Never deplete battery below 15% on long highway legs.
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm text-center text-xs text-slate-500 space-y-2">
                <Compass className="w-8 h-8 text-slate-300 mx-auto" />
                <p>Click "Calculate Route & Stops" to simulate corridor range and charger recommendations.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
