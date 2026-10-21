import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  MapPin,
  Star,
  Clock,
  Navigation,
  Bookmark,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { IChargingStation } from '../types/index.js';
import { StatusBadge } from './StatusBadge.js';
import { AccessibilityBadge } from './AccessibilityBadge.js';
import { useAuth } from '../context/AuthContext.js';

interface StationCardProps {
  station: IChargingStation;
  onSelect?: (station: IChargingStation) => void;
  isSelected?: boolean;
}

export const StationCard: React.FC<StationCardProps> = ({
  station,
  onSelect,
  isSelected = false,
}) => {
  const { isFavourite, toggleFavourite } = useAuth();
  const favourited = isFavourite(station._id);

  const getDirectionsUrl = () => {
    return `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
  };

  return (
    <div
      onClick={() => onSelect && onSelect(station)}
      className={`group relative bg-white dark:bg-slate-800 rounded-2xl p-5 border transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between ${
        isSelected
          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-emerald-500/10'
          : 'border-slate-200 dark:border-slate-700/80 hover:border-emerald-300 dark:hover:border-emerald-700'
      }`}
    >
      <div>
        {/* Top Header: Operator & Badges */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
              {station.operator}
            </span>

            {station.isVerified ? (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/40 px-2 py-0.5 rounded-md"
                title="Verified station specifications & location"
              >
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                Verified
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md"
                title="Sample demonstration record"
              >
                <AlertCircle className="w-3 h-3 text-slate-400" />
                Sample Record
              </span>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite(station._id);
            }}
            className={`p-1.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              favourited
                ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
            aria-label={favourited ? 'Remove from saved favourites' : 'Save to favourites'}
            title={favourited ? 'Saved in favourites' : 'Save to favourites'}
          >
            <Bookmark className={`w-4 h-4 ${favourited ? 'fill-emerald-600' : ''}`} />
          </button>
        </div>

        {/* Station Name */}
        <Link
          to={`/stations/${station._id}`}
          onClick={(e) => e.stopPropagation()}
          className="block group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors"
        >
          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug line-clamp-2">
            {station.name}
          </h3>
        </Link>

        {/* Address and Distance */}
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{station.address}</span>
          {station.distanceKm !== undefined && (
            <span className="font-semibold text-slate-700 dark:text-slate-300 ml-1 shrink-0">
              • {station.distanceKm.toFixed(1)} km
            </span>
          )}
        </p>

        {/* Status and Rating Row */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <StatusBadge
            status={station.availabilityStatus}
            availableConnectors={station.availableConnectors}
            totalConnectors={station.totalConnectors}
          />

          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{station.rating > 0 ? station.rating.toFixed(1) : 'New'}</span>
            <span className="text-slate-400 font-normal">({station.reviewCount})</span>
          </div>
        </div>

        {/* Technical Highlights Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400">Power</span>
            <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-0.5">
              <Zap className="w-3.5 h-3.5 text-emerald-500" />
              {station.chargingPower} kW
            </p>
          </div>

          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400">Type</span>
            <p className="font-semibold text-slate-800 dark:text-slate-100">{station.chargingType}</p>
          </div>

          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400">Tariff</span>
            <p className="font-bold text-emerald-700 dark:text-emerald-400">
              ₹{station.pricing.pricePerKWh}/kWh
            </p>
          </div>
        </div>

        {/* Connectors & Accessibility pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {station.connectorTypes.map((c) => (
            <span
              key={c}
              className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
            >
              {c}
            </span>
          ))}

          <AccessibilityBadge attributes={station.accessibilityAttributes} compact />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <Link
          to={`/stations/${station._id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 py-2 px-3 text-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition-colors"
        >
          View Details
        </Link>

        <a
          href={getDirectionsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-1 transition-colors"
          title="Open directions in maps"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Directions</span>
        </a>
      </div>
    </div>
  );
};
