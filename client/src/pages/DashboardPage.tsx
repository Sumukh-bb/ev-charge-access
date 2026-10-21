import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Car,
  Bookmark,
  Compass,
  Clock,
  Shield,
  Zap,
  Save,
  Trash2,
  Navigation,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';
import { IChargingStation, ITripPlan } from '../types/index.js';
import { StationCard } from '../components/StationCard.js';
import { useToast } from '../context/ToastContext.js';

export const DashboardPage: React.FC = () => {
  const { user, isAdmin, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [favourites, setFavourites] = useState<IChargingStation[]>([]);
  const [trips, setTrips] = useState<ITripPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [name, setName] = useState(user?.name || '');
  const [make, setMake] = useState(user?.vehicle?.make || 'Tata');
  const [model, setModel] = useState(user?.vehicle?.model || 'Nexon EV');
  const [batteryCapacity, setBatteryCapacity] = useState(user?.vehicle?.batteryCapacityKWh || 40.5);
  const [connectorType, setConnectorType] = useState(user?.vehicle?.connectorType || 'CCS2');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadDashboardData = async () => {
      try {
        const [favRes, tripRes] = await Promise.all([
          api.getFavourites(),
          api.getUserTrips().catch(() => []),
        ]);
        setFavourites(favRes.favourites);
        setTrips(tripRes || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({
        name,
        vehicle: {
          make,
          model,
          batteryCapacityKWh: Number(batteryCapacity),
          connectorType,
        },
      });
      await refreshUser();
      showToast('Profile and vehicle details updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* User Welcome Banner */}
        <div className="bg-gradient-to-r from-[#0B3D2E] via-[#093226] to-slate-900 rounded-3xl p-6 lg:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-400 text-slate-950 font-extrabold text-2xl flex items-center justify-center shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold">{user.name}</h1>
                {isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Administrator
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{user.email}</p>
              <p className="text-xs text-emerald-400 font-semibold mt-1">
                Vehicle: {user.vehicle?.make} {user.vehicle?.model} ({user.vehicle?.batteryCapacityKWh} kWh, {user.vehicle?.connectorType})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/favourites"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-colors"
            >
              Saved Stations ({favourites.length})
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold shadow-md hover:bg-amber-400 transition-colors flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>

        {/* Dashboard Grid: Vehicle Settings & Saved Stations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Vehicle & Profile Settings */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Car className="w-5 h-5 text-emerald-500" />
              EV Profile & Preferences
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Driver Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">EV Manufacturer</label>
                <input
                  type="text"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">EV Model</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Battery (kWh)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={batteryCapacity}
                    onChange={(e) => setBatteryCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Plug Type</label>
                  <select
                    value={connectorType}
                    onChange={(e) => setConnectorType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                  >
                    <option value="CCS2">CCS2</option>
                    <option value="Type 2">Type 2</option>
                    <option value="GB/T">GB/T</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full mt-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition-colors flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Favourite Stations & Trip History */}
          <div className="lg:col-span-8 space-y-6">
            {/* Favourite Stations Box */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-emerald-500" />
                  Saved Favourite Stations ({favourites.length})
                </h3>
                <Link
                  to="/stations"
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Browse Stations ➔
                </Link>
              </div>

              {favourites.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                  <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
                  <p>You haven't bookmarked any stations yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {favourites.slice(0, 4).map((station) => (
                    <StationCard key={station._id} station={station} />
                  ))}
                </div>
              )}
            </div>

            {/* Recent Trip Plans */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-cyan-500" />
                  Recent Highway Trip Plans ({trips.length})
                </h3>
                <Link
                  to="/trip-planner"
                  className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  New Trip Plan ➔
                </Link>
              </div>

              {trips.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                  <Compass className="w-8 h-8 text-slate-300 mx-auto" />
                  <p>No saved trips yet. Plan your first route using our highway calculator.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {trips.slice(0, 3).map((trip) => (
                    <div
                      key={trip._id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-sm">
                          {trip.origin} ➔ {trip.destination}
                        </div>
                        <span className="text-slate-500 text-[11px]">
                          {trip.distanceKm} km • {trip.energyRequiredKWh} kWh required
                        </span>
                      </div>
                      <Link
                        to={`/trip-planner`}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold"
                      >
                        View Plan
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
