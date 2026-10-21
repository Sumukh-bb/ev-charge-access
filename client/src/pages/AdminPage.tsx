import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  MessageSquare,
  BarChart3,
  Search,
  ExternalLink,
  Edit2,
  X,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { IChargingStation, IReport, IReview } from '../types/index.js';

export const AdminPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'stations' | 'reports' | 'reviews'>('stations');
  const [stats, setStats] = useState<any>(null);
  const [stations, setStations] = useState<IChargingStation[]>([]);
  const [reports, setReports] = useState<IReport[]>([]);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Add/Edit Station Modal State
  const [isStationModalOpen, setIsStationModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<IChargingStation | null>(null);

  // Form State for Station
  const [name, setName] = useState('');
  const [operator, setOperator] = useState('Tata Power EZ Charge');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [chargingPower, setChargingPower] = useState(60);
  const [chargingType, setChargingType] = useState<'AC' | 'DC' | 'AC/DC Fast'>('DC');
  const [pricePerKWh, setPricePerKWh] = useState(18.5);
  const [isVerified, setIsVerified] = useState(true);
  const [wheelchairParking, setWheelchairParking] = useState(true);
  const [levelPathways, setLevelPathways] = useState(true);
  const [submittingStation, setSubmittingStation] = useState(false);

  const [importCity, setImportCity] = useState('Bengaluru');
  const [importingOSM, setImportingOSM] = useState(false);

  const handleImportOSM = async () => {
    setImportingOSM(true);
    try {
      const res = await api.importOSM(importCity);
      showToast(res.message, res.importedCount > 0 ? 'success' : 'info');
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Import failed', 'error');
    } finally {
      setImportingOSM(false);
    }
  };

  useEffect(() => {
    if (!user || !isAdmin) {
      showToast('Access restricted to administrators only.', 'error');
      navigate('/login');
      return;
    }
    loadAdminData();
  }, [user, isAdmin]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, stationRes, reportRes, reviewRes] = await Promise.all([
        api.getAdminStats(),
        api.getStations({ limit: 100 }),
        api.getReports(),
        api.getAllReviews().catch(() => []),
      ]);
      setStats(statsRes);
      setStations(stationRes.stations);
      setReports(reportRes);
      setReviews(reviewRes || []);
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  const openNewStationModal = () => {
    setEditingStation(null);
    setName('');
    setOperator('Tata Power EZ Charge');
    setAddress('');
    setCity('Bengaluru');
    setLatitude(12.9716);
    setLongitude(77.5946);
    setChargingPower(60);
    setChargingType('DC');
    setPricePerKWh(18.5);
    setIsVerified(true);
    setWheelchairParking(true);
    setLevelPathways(true);
    setIsStationModalOpen(true);
  };

  const openEditStationModal = (st: IChargingStation) => {
    setEditingStation(st);
    setName(st.name);
    setOperator(st.operator);
    setAddress(st.address);
    setCity(st.city);
    setLatitude(st.latitude);
    setLongitude(st.longitude);
    setChargingPower(st.chargingPower);
    setChargingType(st.chargingType);
    setPricePerKWh(st.pricing.pricePerKWh);
    setIsVerified(st.isVerified);
    setWheelchairParking(Boolean(st.accessibilityAttributes.wheelchairAccessibleParking));
    setLevelPathways(Boolean(st.accessibilityAttributes.accessibleEntryAndPathways));
    setIsStationModalOpen(true);
  };

  const handleSaveStation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingStation(true);
    try {
      const stationPayload = {
        name,
        operator,
        address,
        city,
        state: 'India',
        pinCode: '560001',
        latitude: Number(latitude),
        longitude: Number(longitude),
        chargingPower: Number(chargingPower),
        chargingType,
        connectorTypes: ['CCS2', 'Type 2'],
        totalConnectors: 4,
        availableConnectors: 2,
        availabilityStatus: 'Available' as const,
        pricing: {
          pricePerKWh: Number(pricePerKWh),
          currency: 'INR',
          parkingFee: 'Free',
          tariffDetails: 'GST included',
        },
        accessibilityAttributes: {
          wheelchairAccessibleParking: wheelchairParking,
          accessibleEntryAndPathways: levelPathways,
          accessibleRestrooms: true,
          clearSignage: true,
          adequateLightingAndSafety: true,
          stationScreenHeightAccessible: true,
          cableManagementAssistance: true,
          notes: 'Admin audited accessibility attributes.',
        },
        isVerified,
        isSampleData: false,
        dataSource: 'Admin Portal Verified',
      };

      if (editingStation) {
        await api.updateStation(editingStation._id, stationPayload);
        showToast('Station updated successfully.', 'success');
      } else {
        await api.createStation(stationPayload);
        showToast('New station created successfully.', 'success');
      }

      setIsStationModalOpen(false);
      loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save station', 'error');
    } finally {
      setSubmittingStation(false);
    }
  };

  const handleDeleteStation = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this station?')) return;
    try {
      await api.deleteStation(id);
      showToast('Station deleted.', 'info');
      setStations((prev) => prev.filter((s) => s._id !== id));
    } catch (err: any) {
      showToast(err.message || 'Failed to delete station', 'error');
    }
  };

  const handleReportAction = async (reportId: string, status: 'resolved' | 'dismissed') => {
    try {
      await api.updateReport(reportId, { status, adminNotes: `Processed by ${user?.name}` });
      showToast(`Report marked as ${status}.`, 'success');
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status } : r))
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to update report', 'error');
    }
  };

  const handleReviewAction = async (reviewId: string, status: 'approved' | 'rejected') => {
    try {
      await api.updateReviewStatus(reviewId, status);
      showToast(`Review ${status}.`, 'info');
      setReviews((prev) =>
        prev.map((rv) => (rv._id === reviewId ? { ...rv, status } : rv))
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to update review status', 'error');
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 lg:py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 mb-2">
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <span>Administrative Operations & Moderation</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Admin Control Center
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Manage stations, moderate community bug reports, approve reviews, and verify physical accessibility telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <select
                value={importCity}
                onChange={(e) => setImportCity(e.target.value)}
                className="px-2.5 py-1.5 bg-transparent font-semibold text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="Bengaluru">Bengaluru</option>
                <option value="Chennai">Chennai</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Pune">Pune</option>
              </select>
              <button
                onClick={handleImportOSM}
                disabled={importingOSM}
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold transition-colors disabled:opacity-50"
              >
                {importingOSM ? 'Fetching...' : 'Import OSM Nodes'}
              </button>
            </div>

            <button
              onClick={openNewStationModal}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Station</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Total Stations</span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.totalStations}</p>
              <span className="text-[10px] text-emerald-600 font-medium">
                {stats.verifiedStations} verified • {stats.sampleStations} demo
              </span>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Available (Live)</span>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {stats.available}
              </p>
              <span className="text-[10px] text-slate-400">{stats.occupied} occupied</span>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Pending Reports</span>
              <p className="text-2xl font-extrabold text-amber-500">{stats.pendingReports}</p>
              <span className="text-[10px] text-slate-400">Awaiting field triage</span>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Community Reviews</span>
              <p className="text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">{stats.totalReviews}</p>
              <span className="text-[10px] text-slate-400">Published driver feedback</span>
            </div>
          </div>
        )}

        {/* Admin Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
          <button
            onClick={() => setActiveTab('stations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'stations'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Stations Registry ({stations.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === 'reports'
                ? 'bg-amber-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Community Reports ({reports.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Driver Reviews ({reviews.length})</span>
          </button>
        </div>

        {/* TAB 1: STATIONS LIST */}
        {activeTab === 'stations' && (
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-750 border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Station Details</th>
                    <th className="py-3 px-4">Operator</th>
                    <th className="py-3 px-4">Power & Tariff</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Verified</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-750">
                  {stations.map((st) => (
                    <tr key={st._id} className="hover:bg-slate-50 dark:hover:bg-slate-750/50">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white max-w-xs">
                        <div className="truncate">{st.name}</div>
                        <span className="text-[11px] font-normal text-slate-500">{st.city} • {st.address}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">
                        {st.operator}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 dark:text-slate-100">{st.chargingPower} kW {st.chargingType}</span>
                        <div className="text-[11px] text-emerald-600 font-semibold">₹{st.pricing.pricePerKWh}/kWh</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {st.availabilityStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {st.isVerified ? (
                          <span className="text-emerald-600 font-bold text-[11px]">Verified</span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Sample Demo</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditStationModal(st)}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                            title="Edit station"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteStation(st._id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete station"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            {reports.map((rep) => (
              <div
                key={rep._id}
                className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px]">
                      {rep.reportType}
                    </span>
                    <span
                      className={`font-semibold text-[10px] uppercase ${
                        rep.status === 'pending'
                          ? 'text-amber-500'
                          : rep.status === 'resolved'
                          ? 'text-emerald-500'
                          : 'text-slate-400'
                      }`}
                    >
                      Status: {rep.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    {rep.stationName}
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 text-xs">
                    "{rep.description}"
                  </p>
                  <span className="text-[11px] text-slate-400 block">
                    Reported by {rep.reporterEmail} on {new Date(rep.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rep.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleReportAction(rep._id, 'resolved')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                      >
                        Resolve & Verify
                      </button>
                      <button
                        onClick={() => handleReportAction(rep._id, 'dismissed')}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-xs"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {rev.userName} ({rev.rating} ★)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        rev.status === 'approved' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {rev.status}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-xs">"{rev.comment}"</p>
                  {rev.accessibilityFeedback && (
                    <p className="text-cyan-600 dark:text-cyan-400 text-[11px]">
                      Access Feedback: {rev.accessibilityFeedback}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rev.status !== 'approved' && (
                    <button
                      onClick={() => handleReviewAction(rev._id, 'approved')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                    >
                      Approve
                    </button>
                  )}
                  {rev.status !== 'rejected' && (
                    <button
                      onClick={() => handleReviewAction(rev._id, 'rejected')}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Station Modal */}
      {isStationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsStationModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {editingStation ? 'Edit Charging Station' : 'Add New Charging Station'}
            </h3>

            <form onSubmit={handleSaveStation} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Station Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jio-bp pulse — Indiranagar Hub"
                  required
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Operator *</label>
                  <input
                    type="text"
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">City *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Address *</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={latitude}
                    onChange={(e) => setLatitude(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={longitude}
                    onChange={(e) => setLongitude(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Power (kW)</label>
                  <input
                    type="number"
                    value={chargingPower}
                    onChange={(e) => setChargingPower(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Type</label>
                  <select
                    value={chargingType}
                    onChange={(e) => setChargingType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  >
                    <option value="DC">DC Fast</option>
                    <option value="AC">AC</option>
                    <option value="AC/DC Fast">AC/DC Fast</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Price (₹/kWh)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={pricePerKWh}
                    onChange={(e) => setPricePerKWh(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isVerified}
                    onChange={(e) => setIsVerified(e.target.checked)}
                    className="rounded text-emerald-600 w-4 h-4"
                  />
                  <span>Mark as Officially Verified Station</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={wheelchairParking}
                    onChange={(e) => setWheelchairParking(e.target.checked)}
                    className="rounded text-emerald-600 w-4 h-4"
                  />
                  <span>Dedicated Wheelchair Accessible Bay (≥3.6m width)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={levelPathways}
                    onChange={(e) => setLevelPathways(e.target.checked)}
                    className="rounded text-emerald-600 w-4 h-4"
                  />
                  <span>Flush Ramp & Step-Free Path to Kiosk</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsStationModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingStation}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold shadow-md"
                >
                  {submittingStation ? 'Saving...' : 'Save Station Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
