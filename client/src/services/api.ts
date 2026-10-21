import {
  IChargingStation,
  IUser,
  IReview,
  IReport,
  ITripPlan,
  ICostCalculationResult,
} from '../types/index.js';

const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('ev_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // --- AUTH ---
  async login(email: string, password: string): Promise<{ token: string; user: IUser }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  async register(
    name: string,
    email: string,
    password: string,
    vehicle?: any
  ): Promise<{ token: string; user: IUser }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, vehicle }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    return data;
  },

  async getMe(): Promise<IUser> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch user');
    return data.user;
  },

  async updateProfile(updates: Partial<IUser>): Promise<IUser> {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update profile');
    return data.user;
  },

  // --- STATIONS ---
  async getStations(params: {
    city?: string;
    search?: string;
    connector?: string;
    chargingType?: string;
    powerMin?: number;
    priceMax?: number;
    availability?: string;
    verifiedOnly?: boolean;
    accessibleOnly?: boolean;
    sort?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    stations: IChargingStation[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });

    const res = await fetch(`${API_BASE}/stations?${query.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch stations');
    return data;
  },

  async getStationById(id: string): Promise<IChargingStation> {
    const res = await fetch(`${API_BASE}/stations/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Station not found');
    return data.station;
  },

  async createStation(stationData: Partial<IChargingStation>): Promise<IChargingStation> {
    const res = await fetch(`${API_BASE}/stations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(stationData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create station');
    return data.station;
  },

  async updateStation(id: string, updates: Partial<IChargingStation>): Promise<IChargingStation> {
    const res = await fetch(`${API_BASE}/stations/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update station');
    return data.station;
  },

  async deleteStation(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/stations/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete station');
  },

  // --- FAVOURITES ---
  async getFavourites(): Promise<{ favourites: IChargingStation[]; ids: string[] }> {
    const res = await fetch(`${API_BASE}/favourites`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch favourites');
    return data;
  },

  async addFavourite(stationId: string): Promise<string[]> {
    const res = await fetch(`${API_BASE}/favourites/${stationId}`, {
      method: 'POST',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to add favourite');
    return data.favourites;
  },

  async removeFavourite(stationId: string): Promise<string[]> {
    const res = await fetch(`${API_BASE}/favourites/${stationId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to remove favourite');
    return data.favourites;
  },

  // --- REVIEWS ---
  async getReviews(stationId: string): Promise<IReview[]> {
    const res = await fetch(`${API_BASE}/stations/${stationId}/reviews`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch reviews');
    return data.reviews;
  },

  async submitReview(
    stationId: string,
    review: {
      rating: number;
      comment: string;
      chargingExperience?: string;
      accessibilityFeedback?: string;
    }
  ): Promise<IReview> {
    const res = await fetch(`${API_BASE}/stations/${stationId}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(review),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to submit review');
    return data.review;
  },

  // --- REPORTS ---
  async submitReport(report: {
    stationId: string;
    stationName: string;
    reportType: string;
    description: string;
    reporterEmail?: string;
  }): Promise<IReport> {
    const res = await fetch(`${API_BASE}/reports`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(report),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to submit report');
    return data.report;
  },

  async getReports(status?: string): Promise<IReport[]> {
    const query = status ? `?status=${status}` : '';
    const res = await fetch(`${API_BASE}/admin/reports${query}`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch reports');
    return data.reports;
  },

  async updateReport(id: string, updates: { status: string; adminNotes?: string }): Promise<IReport> {
    const res = await fetch(`${API_BASE}/admin/reports/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update report');
    return data.report;
  },

  // --- TRIP PLANNER ---
  async estimateTrip(params: {
    origin: string;
    destination: string;
    batteryCapacityKWh: number;
    currentBatteryPercent: number;
    targetArrivalPercent: number;
    energyConsumptionPer100Km: number;
  }): Promise<ITripPlan> {
    const res = await fetch(`${API_BASE}/trips/estimate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to calculate trip estimate');
    return data.tripPlan;
  },

  async getUserTrips(): Promise<ITripPlan[]> {
    const res = await fetch(`${API_BASE}/trips/my-trips`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch trips');
    return data.trips;
  },

  // --- COST CALCULATOR ---
  async calculateCost(params: {
    batteryCapacity: number;
    currentPercentage: number;
    targetPercentage: number;
    pricePerKWh: number;
    chargingEfficiency: number;
    chargerPowerKw?: number;
  }): Promise<ICostCalculationResult> {
    const res = await fetch(`${API_BASE}/charging/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Calculation failed');
    return data.data;
  },

  // --- ADMIN STATS & OSM IMPORT ---
  async getAdminStats(): Promise<any> {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to load admin stats');
    return data.stats;
  },

  async importOSM(city: string): Promise<{ success: boolean; message: string; importedCount: number }> {
    const res = await fetch(`${API_BASE}/admin/import-osm`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ city }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to import OSM data');
    return data;
  },

  async getAllReviews(): Promise<IReview[]> {
    const res = await fetch(`${API_BASE}/admin/reviews`, {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to load reviews');
    return data.reviews;
  },

  async updateReviewStatus(id: string, status: 'approved' | 'rejected'): Promise<IReview> {
    const res = await fetch(`${API_BASE}/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update review');
    return data.review;
  },
};
