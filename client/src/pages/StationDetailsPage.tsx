import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Zap,
  MapPin,
  Clock,
  Phone,
  Mail,
  ShieldCheck,
  AlertTriangle,
  Star,
  Bookmark,
  Share2,
  Navigation,
  Accessibility,
  Check,
  X,
  HelpCircle,
  MessageSquare,
  Coffee,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../services/api.js';
import { IChargingStation, IReview } from '../types/index.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { AccessibilityBadge } from '../components/AccessibilityBadge.js';
import { LeafletMap } from '../components/LeafletMap.js';
import { ReviewModal } from '../components/ReviewModal.js';
import { ReportModal } from '../components/ReportModal.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';

export const StationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isFavourite, toggleFavourite } = useAuth();
  const { showToast } = useToast();

  const [station, setStation] = useState<IChargingStation | null>(null);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const loadStationDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [st, revs] = await Promise.all([
        api.getStationById(id),
        api.getReviews(id),
      ]);
      setStation(st);
      setReviews(revs);
    } catch (err) {
      console.error('Failed to load station details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStationDetails();
  }, [id]);

  const handleShare = () => {
    if (navigator.share && station) {
      navigator.share({
        title: station.name,
        text: `Check out this EV charging station: ${station.name} (${station.chargingPower} kW)`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('Station link copied to clipboard!', 'info');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-16 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!station) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Station Not Found</h2>
        <p className="text-slate-500 mt-2">The requested charging station could not be found.</p>
        <Link
          to="/stations"
          className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm"
        >
          Back to Station Directory
        </Link>
      </div>
    );
  }

  const favourited = isFavourite(station._id);
  const getDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link */}
        <Link
          to="/stations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Stations</span>
        </Link>

        {/* Station Hero Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 lg:p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm relative space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-lg">
                  {station.operator}
                </span>

                {station.isVerified ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/40 px-3 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Verified Station Data
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    Sample Record (Pending Field Audit)
                  </span>
                )}

                <StatusBadge
                  status={station.availabilityStatus}
                  availableConnectors={station.availableConnectors}
                  totalConnectors={station.totalConnectors}
                />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {station.name}
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{station.address}, {station.city}, {station.state} — {station.pinCode}</span>
              </p>

              {/* Rating & Hours */}
              <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>{station.rating > 0 ? station.rating.toFixed(1) : 'New'}</span>
                  <span className="text-slate-400 font-normal">({station.reviewCount} Community Reviews)</span>
                </div>
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Open: {station.openingHours}</span>
                </div>
                <div className="text-slate-400">
                  <span>Last verified: {new Date(station.lastVerified).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons Toolbar */}
            <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
              <a
                href={getDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs shadow-md transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Get Directions</span>
              </a>

              <button
                onClick={() => toggleFavourite(station._id)}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  favourited
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${favourited ? 'fill-emerald-600 text-emerald-600' : ''}`} />
                <span>{favourited ? 'Saved in Favourites' : 'Save to Favourites'}</span>
              </button>

              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Station</span>
              </button>

              <button
                onClick={() => setIsReportModalOpen(true)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 text-xs font-semibold hover:bg-rose-100/60 transition-colors"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Report Issue</span>
              </button>
            </div>
          </div>
        </div>

        {/* Technical Specs & Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Charger Technical Capabilities */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-500" />
              Charging Specifications
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Power Output</span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {station.chargingPower} kW
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Classification</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {station.chargingType}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Total Connectors</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {station.totalConnectors} Guns
                </span>
              </div>

              <div className="pt-1">
                <span className="text-slate-500 block mb-1.5">Supported Plugs:</span>
                <div className="flex flex-wrap gap-1.5">
                  {station.connectorTypes.map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Tariffs */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <span className="text-emerald-600 font-extrabold text-lg">₹</span>
              Tariff & Pricing
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Energy Tariff</span>
                <span className="font-extrabold text-emerald-700 dark:text-emerald-400 text-base">
                  ₹{station.pricing.pricePerKWh} / kWh
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Parking Fee</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {station.pricing.parkingFee}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-750/50 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {station.pricing.tariffDetails || 'Includes state electricity duty and GST.'}
              </div>
            </div>
          </div>

          {/* Operator & Contact */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Phone className="w-4 h-4 text-cyan-500" />
              Operator & Helpline
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Network Host</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{station.operator}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">24/7 Helpline</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {station.contact.helpline || '1800 209 5161'}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Support Email</span>
                <span className="text-slate-700 dark:text-slate-300 truncate max-w-[150px]">
                  {station.contact.email || 'support@tatapower.com'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500">Data Source</span>
                <span className="text-[11px] text-slate-400">{station.dataSource}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ACCESSIBILITY AUDIT & ATTRIBUTES SECTION */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 lg:p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-700">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 mb-1">
                <Accessibility className="w-3.5 h-3.5" />
                <span>Physical & Mobility Accessibility Audit</span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Accessibility Attributes & On-Site Facilities
              </h2>
            </div>
            <Link
              to="/accessibility"
              className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline shrink-0"
            >
              Learn about our accessibility criteria ➔
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Attribute 1: Wheelchair Parking */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Wheelchair Accessible Parking
                </span>
                {station.accessibilityAttributes.wheelchairAccessibleParking === true ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : station.accessibilityAttributes.wheelchairAccessibleParking === false ? (
                  <X className="w-4 h-4 text-rose-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {station.accessibilityAttributes.wheelchairAccessibleParking === true
                  ? 'Dedicated 3.6m minimum width bay with accessibility demarcations'
                  : station.accessibilityAttributes.wheelchairAccessibleParking === false
                  ? 'Standard bay width only, no dedicated disabled clearance'
                  : 'Pending field measurement'}
              </p>
            </div>

            {/* Attribute 2: Ramps & Paths */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Level Entry & Curb Ramps
                </span>
                {station.accessibilityAttributes.accessibleEntryAndPathways === true ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : station.accessibilityAttributes.accessibleEntryAndPathways === false ? (
                  <X className="w-4 h-4 text-rose-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {station.accessibilityAttributes.accessibleEntryAndPathways === true
                  ? 'Flush pathway to charging kiosk without high step obstacles'
                  : 'High kerb or stairs present without a ramp'}
              </p>
            </div>

            {/* Attribute 3: Accessible Restrooms */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Accessible Restrooms
                </span>
                {station.accessibilityAttributes.accessibleRestrooms === true ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : station.accessibilityAttributes.accessibleRestrooms === false ? (
                  <X className="w-4 h-4 text-rose-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {station.accessibilityAttributes.accessibleRestrooms === true
                  ? 'Disabled-friendly toilet facilities within 100 meters'
                  : 'Restroom accessibility unconfirmed'}
              </p>
            </div>

            {/* Attribute 4: Screen Height */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Screen & RFID Touchpoint Height
                </span>
                {station.accessibilityAttributes.stationScreenHeightAccessible === true ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Mounted between 0.9m and 1.2m from ground level for seated reach.
              </p>
            </div>

            {/* Attribute 5: Cable Management */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Cable Weight Assistance
                </span>
                {station.accessibilityAttributes.cableManagementAssistance === true ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Counterbalanced suspension pulley or on-site attendant for heavy DC cables.
              </p>
            </div>

            {/* Attribute 6: Lighting & Safety */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Security & Night Lighting
                </span>
                {station.accessibilityAttributes.adequateLightingAndSafety === true ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Bright LED floodlighting and CCTV surveillance for night charging safety.
              </p>
            </div>
          </div>

          {station.accessibilityAttributes.notes && (
            <div className="p-4 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 text-xs text-cyan-900 dark:text-cyan-200">
              <strong>Auditor Notes:</strong> {station.accessibilityAttributes.notes}
            </div>
          )}

          {/* Nearby Amenities */}
          {station.nearbyAmenities?.length > 0 && (
            <div className="pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Nearby Amenities & Facilities
              </h4>
              <div className="flex flex-wrap gap-2">
                {station.nearbyAmenities.map((am) => (
                  <span
                    key={am}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-750 text-slate-700 dark:text-slate-300 text-xs font-medium"
                  >
                    <Coffee className="w-3.5 h-3.5 text-emerald-500" />
                    {am}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Location Map Preview */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              Exact Location Map
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              {station.latitude.toFixed(4)}° N, {station.longitude.toFixed(4)}° E
            </span>
          </div>

          <div className="h-72 w-full rounded-2xl overflow-hidden">
            <LeafletMap
              stations={[station]}
              selectedStation={station}
              center={[station.latitude, station.longitude]}
              zoom={15}
            />
          </div>
        </div>

        {/* COMMUNITY REVIEWS SECTION */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 lg:p-8 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-500" />
                Community Driver Reviews ({reviews.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Authentic charging feedback from verified EV owners.
              </p>
            </div>

            <button
              onClick={() => {
                if (!user) {
                  showToast('Please log in to write a review.', 'info');
                  return;
                }
                setIsReviewModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Write Review
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              No reviews yet for this station. Be the first EV driver to share your experience!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div
                  key={r._id}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-750/50 border border-slate-200/60 dark:border-slate-700 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                        {r.userName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">
                          {r.userName}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            r.rating >= star
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 text-xs leading-relaxed pt-1">
                    "{r.comment}"
                  </p>

                  {r.chargingExperience && (
                    <div className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg">
                      <strong>Charging telemetry:</strong> {r.chargingExperience}
                    </div>
                  )}

                  {r.accessibilityFeedback && (
                    <div className="text-[11px] text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40 p-2 rounded-lg">
                      <strong>Accessibility notes:</strong> {r.accessibilityFeedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      <ReviewModal
        stationId={station._id}
        stationName={station.name}
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onReviewSubmitted={loadStationDetails}
      />

      {/* Report Modal */}
      <ReportModal
        stationId={station._id}
        stationName={station.name}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </div>
  );
};
