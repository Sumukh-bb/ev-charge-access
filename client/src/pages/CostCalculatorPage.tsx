import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Zap,
  TrendingDown,
  Info,
  DollarSign,
  Clock,
  Sparkles,
  HelpCircle,
  Battery,
  Car,
  MapPin,
} from 'lucide-react';
import { api } from '../services/api.js';
import { ICostCalculationResult, IChargingStation } from '../types/index.js';

const EV_PRESETS = [
  { name: 'Tata Nexon EV LR', capacity: 40.5, power: 60 },
  { name: 'Mahindra XUV400', capacity: 39.4, power: 50 },
  { name: 'MG ZS EV Excite', capacity: 50.3, power: 50 },
  { name: 'BYD Atto 3', capacity: 60.5, power: 80 },
  { name: 'Hyundai Ioniq 5', capacity: 72.6, power: 120 },
  { name: 'Tata Tiago EV', capacity: 24.0, power: 25 },
];

export const CostCalculatorPage: React.FC = () => {
  // Inputs
  const [batteryCapacity, setBatteryCapacity] = useState(40.5);
  const [currentPercentage, setCurrentPercentage] = useState(20);
  const [targetPercentage, setTargetPercentage] = useState(80);
  const [pricePerKWh, setPricePerKWh] = useState(18.5);
  const [chargingEfficiency, setChargingEfficiency] = useState(90);
  const [chargerPowerKw, setChargerPowerKw] = useState(60);

  // Stations for quick rate selection
  const [stations, setStations] = useState<IChargingStation[]>([]);
  const [selectedStationId, setSelectedStationId] = useState('');

  // Result
  const [result, setResult] = useState<ICostCalculationResult | null>(null);

  useEffect(() => {
    const loadStations = async () => {
      try {
        const res = await api.getStations({ limit: 50 });
        setStations(res.stations);
      } catch (err) {
        // fallback
      }
    };
    loadStations();
  }, []);

  const calculate = async () => {
    if (targetPercentage <= currentPercentage) return;
    try {
      const data = await api.calculateCost({
        batteryCapacity,
        currentPercentage,
        targetPercentage,
        pricePerKWh,
        chargingEfficiency,
        chargerPowerKw,
      });
      setResult(data);
    } catch (err) {
      console.error('Calculation failed', err);
    }
  };

  useEffect(() => {
    calculate();
  }, [batteryCapacity, currentPercentage, targetPercentage, pricePerKWh, chargingEfficiency, chargerPowerKw]);

  const handleStationSelect = (stationId: string) => {
    setSelectedStationId(stationId);
    const st = stations.find((s) => s._id === stationId);
    if (st) {
      setPricePerKWh(st.pricing.pricePerKWh);
      setChargerPowerKw(st.chargingPower);
    }
  };

  const handleApplyPreset = (preset: typeof EV_PRESETS[0]) => {
    setBatteryCapacity(preset.capacity);
    setChargerPowerKw(preset.power);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>Transparent Energy Accounting</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            EV Charging Cost Calculator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Estimate required battery energy, real-world grid electricity consumption (including AC/DC converter and thermal losses), and charging expenses across Indian networks.
          </p>
        </div>

        {/* EV Preset Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1">
            <Car className="w-3.5 h-3.5 text-emerald-600" />
            Vehicle Presets:
          </span>
          {EV_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => handleApplyPreset(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                batteryCapacity === p.capacity
                  ? 'bg-[#0B3D2E] text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500'
              }`}
            >
              {p.name} ({p.capacity} kWh)
            </button>
          ))}
        </div>

        {/* Calculator Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls / Inputs Box */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-500" />
              Vehicle & Tariff Parameters
            </h2>

            {/* Quick Station Tariff Selection */}
            {stations.length > 0 && (
              <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
                <label className="block text-[11px] font-bold uppercase text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Select Station for Exact Rates
                </label>
                <select
                  value={selectedStationId}
                  onChange={(e) => handleStationSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                >
                  <option value="">Custom Tariff Mode</option>
                  {stations.map((st) => (
                    <option key={st._id} value={st._id}>
                      {st.name} (₹{st.pricing.pricePerKWh}/kWh, {st.chargingPower} kW)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Battery Capacity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold uppercase text-slate-500">
                <span>Battery Pack Capacity</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                  {batteryCapacity} kWh
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="100"
                step="0.5"
                value={batteryCapacity}
                onChange={(e) => setBatteryCapacity(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>15 kWh (Tiago)</span>
                <span>40.5 kWh (Nexon LR)</span>
                <span>80+ kWh (Ioniq 5 / EV6)</span>
              </div>
            </div>

            {/* SoC Range Sliders */}
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase text-slate-500 block">
                  Current SoC: <strong className="text-slate-900 dark:text-white">{currentPercentage}%</strong>
                </span>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={currentPercentage}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < targetPercentage) setCurrentPercentage(val);
                  }}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase text-slate-500 block">
                  Target SoC: <strong className="text-slate-900 dark:text-white">{targetPercentage}%</strong>
                </span>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={targetPercentage}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > currentPercentage) setTargetPercentage(val);
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Price per kWh */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold uppercase text-slate-500">
                <span>Electricity Tariff / Price</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                  ₹{pricePerKWh.toFixed(2)} / kWh
                </span>
              </div>
              <input
                type="range"
                min="6"
                max="26"
                step="0.5"
                value={pricePerKWh}
                onChange={(e) => setPricePerKWh(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>₹6 (Home AC)</span>
                <span>₹18.5 (Tata Power)</span>
                <span>₹24 (Highway Ultra-Fast)</span>
              </div>
            </div>

            {/* Charging Efficiency */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold uppercase text-slate-500">
                <span>Charging Efficiency</span>
                <span className="text-cyan-600 dark:text-cyan-400 font-extrabold">
                  {chargingEfficiency}%
                </span>
              </div>
              <input
                type="range"
                min="75"
                max="98"
                step="1"
                value={chargingEfficiency}
                onChange={(e) => setChargingEfficiency(Number(e.target.value))}
                className="w-full accent-cyan-600 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                Standard DC chargers operate at 90-94% efficiency; AC chargers at 85-88%.
              </p>
            </div>

            {/* Charger Power */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold uppercase text-slate-500">
                <span>Charger Power Output</span>
                <span className="text-slate-900 dark:text-white font-extrabold">
                  {chargerPowerKw} kW
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[7.4, 30, 60, 120].map((p) => (
                  <button
                    key={p}
                    onClick={() => setChargerPowerKw(p)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      chargerPowerKw === p
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {p} kW
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Presentation Box */}
          <div className="lg:col-span-7 space-y-6">
            {result && (
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 lg:p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Estimated Charging Cost
                    </span>
                    <h3 className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
                      ₹{result.totalCostINR}
                    </h3>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Estimated Duration
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center justify-end gap-1.5">
                      <Clock className="w-5 h-5 text-cyan-500" />
                      ~{result.estimatedDurationMins} mins
                    </h3>
                  </div>
                </div>

                {/* Energy Flow Breakdown Grid */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block">
                      Battery Energy
                    </span>
                    <p className="text-lg font-extrabold text-emerald-950 dark:text-emerald-200">
                      {result.energyRequiredKWh} kWh
                    </p>
                    <span className="text-[10px] text-slate-500">Stored in pack</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800">
                    <span className="text-[10px] font-bold uppercase text-cyan-700 dark:text-cyan-400 block">
                      Grid Energy Drawn
                    </span>
                    <p className="text-lg font-extrabold text-cyan-950 dark:text-cyan-200">
                      {result.gridEnergyKWh} kWh
                    </p>
                    <span className="text-[10px] text-slate-500">Billed by dispenser</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                    <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 block">
                      Thermal & Loss
                    </span>
                    <p className="text-lg font-extrabold text-amber-950 dark:text-amber-200">
                      {result.energyLossKWh} kWh
                    </p>
                    <span className="text-[10px] text-slate-500">Inverter loss (~10%)</span>
                  </div>
                </div>

                {/* Network & Tariff Comparison Table */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Cost Comparison Across Different Charging Networks
                  </h4>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 font-bold uppercase text-[10px]">
                          <th className="py-2.5">Provider / Location</th>
                          <th className="py-2.5">Type & Speed</th>
                          <th className="py-2.5">Rate</th>
                          <th className="py-2.5 text-right">Est. Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-750">
                        {result.operatorComparisons.map((op) => (
                          <tr key={op.provider} className="hover:bg-slate-50 dark:hover:bg-slate-750/50">
                            <td className="py-2.5 font-bold text-slate-900 dark:text-white">
                              {op.provider}
                            </td>
                            <td className="py-2.5 text-slate-500">{op.type}</td>
                            <td className="py-2.5 text-slate-600 dark:text-slate-300">
                              ₹{op.ratePerKWh}/kWh
                            </td>
                            <td className="py-2.5 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                              ₹{op.estimatedCost}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Educational Notes */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 mb-1">
                    <Info className="w-4 h-4 text-cyan-500" />
                    <span>How this calculation works:</span>
                  </div>
                  <p>
                    • <strong>Energy Required:</strong> {batteryCapacity} kWh × ({targetPercentage}% − {currentPercentage}%) ÷ 100 = {result.energyRequiredKWh} kWh.
                  </p>
                  <p>
                    • <strong>Grid Energy:</strong> {result.energyRequiredKWh} kWh ÷ {chargingEfficiency / 100} = {result.gridEnergyKWh} kWh.
                  </p>
                  <p>
                    • <strong>Total Cost:</strong> {result.gridEnergyKWh} kWh × ₹{pricePerKWh} = ₹{result.totalCostINR}.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
