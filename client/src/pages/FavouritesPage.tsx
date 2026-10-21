import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Zap, ArrowLeft } from 'lucide-react';
import { api } from '../services/api.js';
import { IChargingStation } from '../types/index.js';
import { StationCard } from '../components/StationCard.js';
import { useAuth } from '../context/AuthContext.js';

export const FavouritesPage: React.FC = () => {
  const { user } = useAuth();
  const [favourites, setFavourites] = useState<IChargingStation[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavourites = async () => {
    setLoading(true);
    try {
      const res = await api.getFavourites();
      setFavourites(res.favourites);
    } catch (err) {
      console.error('Failed to load favourites', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavourites();
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <Bookmark className="w-7 h-7 text-emerald-600 fill-emerald-600" />
              Saved Favourite Stations
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Quick access to your preferred charging locations, power ratings, and live directions.
            </p>
          </div>

          <Link
            to="/stations"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Browse More Stations
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 animate-pulse space-y-4"
              >
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                <div className="h-16 bg-slate-100 dark:bg-slate-750 rounded-xl" />
              </div>
            ))}
          </div>
        ) : favourites.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <Bookmark className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No saved stations yet
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              When exploring stations or viewing details, click the bookmark icon to save frequent charging stops to this list.
            </p>
            <Link
              to="/stations"
              className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-md"
            >
              Explore Stations Directory
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favourites.map((station) => (
              <StationCard key={station._id} station={station} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
