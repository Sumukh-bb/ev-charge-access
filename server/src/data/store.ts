import { initialStations } from './seedStations.js';
import { initialUsers, initialReviews, initialReports, initialTripPlans } from './seedData.js';
import { IChargingStation, IUser, IReview, IReport, ITripPlan } from '../types/index.js';
import { ChargingStation } from '../models/ChargingStation.js';
import { User } from '../models/User.js';
import { Review } from '../models/Review.js';
import { Report } from '../models/Report.js';
import { TripPlan } from '../models/TripPlan.js';

// Dual-engine store: MongoDB via Mongoose when connected, with seamless in-memory fallback
class DataStore {
  private stations: IChargingStation[] = [...initialStations];
  private users: IUser[] = [...initialUsers];
  private reviews: IReview[] = [...initialReviews];
  private reports: IReport[] = [...initialReports];
  private tripPlans: ITripPlan[] = [...initialTripPlans];
  public isMongoConnected: boolean = false;
  private mongoSeeded: boolean = false;

  public setMongoConnected(status: boolean) {
    this.isMongoConnected = status;
  }

  public async seedMongoIfEmpty(): Promise<void> {
    if (!this.isMongoConnected || this.mongoSeeded) return;
    this.mongoSeeded = true;
    try {
      const [stationCount, userCount, reviewCount, reportCount, tripCount] = await Promise.all([
        ChargingStation.countDocuments(),
        User.countDocuments(),
        Review.countDocuments(),
        Report.countDocuments(),
        TripPlan.countDocuments(),
      ]);

      if (stationCount === 0) await ChargingStation.insertMany(initialStations);
      if (userCount === 0) await User.insertMany(initialUsers);
      if (reviewCount === 0) await Review.insertMany(initialReviews);
      if (reportCount === 0) await Report.insertMany(initialReports);
      if (tripCount === 0) await TripPlan.insertMany(initialTripPlans);
    } catch (err) {
      console.warn('MongoDB seed check warning:', err);
    }
  }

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
  }) {
    let result: IChargingStation[] = this.isMongoConnected
      ? ((await ChargingStation.find().lean()) as unknown as IChargingStation[])
      : [...this.stations];

    if (params.city && params.city !== 'All') {
      result = result.filter(
        (s) => s.city.toLowerCase() === params.city?.toLowerCase()
      );
    }

    if (params.search) {
      const q = params.search.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.operator.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.pinCode.includes(q)
      );
    }

    if (params.connector && params.connector !== 'All') {
      result = result.filter((s) => s.connectorTypes.includes(params.connector!));
    }

    if (params.chargingType && params.chargingType !== 'All') {
      result = result.filter((s) => s.chargingType === params.chargingType);
    }

    if (params.powerMin) {
      result = result.filter((s) => s.chargingPower >= params.powerMin!);
    }

    if (params.priceMax) {
      result = result.filter((s) => s.pricing.pricePerKWh <= params.priceMax!);
    }

    if (params.availability && params.availability !== 'All') {
      result = result.filter((s) => s.availabilityStatus === params.availability);
    }

    if (params.verifiedOnly) {
      result = result.filter((s) => s.isVerified);
    }

    if (params.accessibleOnly) {
      result = result.filter(
        (s) =>
          s.accessibilityAttributes.wheelchairAccessibleParking === true ||
          s.accessibilityAttributes.accessibleEntryAndPathways === true
      );
    }

    if (params.sort === 'price-asc') {
      result.sort((a, b) => a.pricing.pricePerKWh - b.pricing.pricePerKWh);
    } else if (params.sort === 'power-desc') {
      result.sort((a, b) => b.chargingPower - a.chargingPower);
    } else if (params.sort === 'rating-desc') {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      result.sort((a, b) => (b.isVerified ? 1 : 0) - (a.isVerified ? 1 : 0) || b.rating - a.rating);
    }

    const page = params.page || 1;
    const limit = params.limit || 50;
    const startIndex = (page - 1) * limit;
    const paginated = result.slice(startIndex, startIndex + limit);

    return {
      total: result.length,
      page,
      limit,
      totalPages: Math.ceil(result.length / limit),
      stations: paginated,
    };
  }

  async getStationById(id: string): Promise<IChargingStation | null> {
    if (this.isMongoConnected) {
      return (await ChargingStation.findById(id).lean()) as unknown as IChargingStation | null;
    }
    const s = this.stations.find((item) => item._id === id);
    return s || null;
  }

  async createStation(stationData: Partial<IChargingStation>): Promise<IChargingStation> {
    const newStation: IChargingStation = {
      _id: 'sta-' + Date.now(),
      name: stationData.name || 'Unnamed Station',
      operator: stationData.operator || 'Independent',
      address: stationData.address || '',
      city: stationData.city || 'Bengaluru',
      state: stationData.state || 'Karnataka',
      pinCode: stationData.pinCode || '560001',
      latitude: Number(stationData.latitude) || 12.9716,
      longitude: Number(stationData.longitude) || 77.5946,
      connectorTypes: stationData.connectorTypes || ['CCS2'],
      chargingPower: Number(stationData.chargingPower) || 60,
      chargingType: stationData.chargingType || 'DC',
      totalConnectors: Number(stationData.totalConnectors) || 2,
      availableConnectors: stationData.availableConnectors ?? null,
      availabilityStatus: stationData.availabilityStatus || 'Status unknown',
      pricing: stationData.pricing || {
        pricePerKWh: 18.0,
        currency: 'INR',
        parkingFee: 'Free',
        tariffDetails: '',
      },
      openingHours: stationData.openingHours || '24/7',
      accessibilityAttributes: stationData.accessibilityAttributes || {
        wheelchairAccessibleParking: null,
        accessibleEntryAndPathways: null,
        accessibleRestrooms: null,
        clearSignage: true,
        adequateLightingAndSafety: null,
        stationScreenHeightAccessible: null,
        cableManagementAssistance: null,
        notes: '',
      },
      nearbyAmenities: stationData.nearbyAmenities || [],
      contact: stationData.contact || { phone: '', email: '', helpline: '' },
      isVerified: Boolean(stationData.isVerified),
      isSampleData: Boolean(stationData.isSampleData),
      dataSource: stationData.dataSource || 'Community Added Listing',
      lastVerified: new Date().toISOString(),
      rating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (this.isMongoConnected) {
      const created = await ChargingStation.create(newStation);
      return created.toObject() as unknown as IChargingStation;
    }

    this.stations.unshift(newStation);
    return newStation;
  }

  async updateStation(id: string, updates: Partial<IChargingStation>): Promise<IChargingStation | null> {
    if (this.isMongoConnected) {
      return (await ChargingStation.findByIdAndUpdate(
        id,
        { ...updates, updatedAt: new Date().toISOString() },
        { new: true }
      ).lean()) as unknown as IChargingStation | null;
    }

    const idx = this.stations.findIndex((s) => s._id === id);
    if (idx === -1) return null;
    this.stations[idx] = {
      ...this.stations[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.stations[idx];
  }

  async deleteStation(id: string): Promise<boolean> {
    if (this.isMongoConnected) {
      const deleted = await ChargingStation.findByIdAndDelete(id);
      return Boolean(deleted);
    }

    const initialLen = this.stations.length;
    this.stations = this.stations.filter((s) => s._id !== id);
    return this.stations.length < initialLen;
  }

  // --- USERS ---
  async findUserByEmail(email: string): Promise<IUser | null> {
    if (this.isMongoConnected) {
      return (await User.findOne({ email: email.toLowerCase() }).lean()) as unknown as IUser | null;
    }
    const u = this.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
    return u || null;
  }

  async findUserById(id: string): Promise<IUser | null> {
    if (this.isMongoConnected) {
      return (await User.findById(id).lean()) as unknown as IUser | null;
    }
    const u = this.users.find((user) => user._id === id);
    return u || null;
  }

  async createUser(userData: Partial<IUser>): Promise<IUser> {
    const newUser: IUser = {
      _id: 'usr-' + Date.now(),
      name: userData.name || 'EV Driver',
      email: userData.email!.toLowerCase(),
      password: userData.password,
      role: userData.role || 'user',
      favourites: [],
      recentViewed: [],
      vehicle: userData.vehicle || {
        make: 'Tata',
        model: 'Nexon EV',
        batteryCapacityKWh: 40.5,
        connectorType: 'CCS2',
      },
      createdAt: new Date().toISOString(),
    };

    if (this.isMongoConnected) {
      const created = await User.create(newUser);
      return created.toObject() as unknown as IUser;
    }

    this.users.push(newUser);
    return newUser;
  }

  async updateUser(id: string, updates: Partial<IUser>): Promise<IUser | null> {
    if (this.isMongoConnected) {
      return (await User.findByIdAndUpdate(id, updates, { new: true }).lean()) as unknown as IUser | null;
    }

    const idx = this.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    this.users[idx] = {
      ...this.users[idx],
      ...updates,
    };
    return this.users[idx];
  }

  // --- REVIEWS ---
  async getReviews(stationId?: string): Promise<IReview[]> {
    if (this.isMongoConnected) {
      const query = stationId ? { stationId, status: 'approved' } : {};
      return (await Review.find(query).sort({ createdAt: -1 }).lean()) as unknown as IReview[];
    }

    if (stationId) {
      return this.reviews.filter((r) => r.stationId === stationId && r.status === 'approved');
    }
    return this.reviews;
  }

  async createReview(data: Partial<IReview>): Promise<IReview> {
    const review: IReview = {
      _id: 'rev-' + Date.now(),
      stationId: data.stationId!,
      userId: data.userId!,
      userName: data.userName || 'Community EV Driver',
      userEmail: data.userEmail || '',
      rating: Number(data.rating) || 5,
      comment: data.comment || '',
      chargingExperience: data.chargingExperience || '',
      accessibilityFeedback: data.accessibilityFeedback || '',
      status: 'approved',
      createdAt: new Date().toISOString(),
    };

    if (this.isMongoConnected) {
      await Review.create(review);
      const stationReviews = (await Review.find({
        stationId: review.stationId,
        status: 'approved',
      }).lean()) as unknown as IReview[];
      const avg = stationReviews.reduce((sum, r) => sum + r.rating, 0) / stationReviews.length;
      await this.updateStation(review.stationId, {
        rating: Number(avg.toFixed(1)),
        reviewCount: stationReviews.length,
      });
      return review;
    }

    this.reviews.unshift(review);

    const stationReviews = this.reviews.filter((r) => r.stationId === review.stationId && r.status === 'approved');
    const avg = stationReviews.reduce((sum, r) => sum + r.rating, 0) / stationReviews.length;
    await this.updateStation(review.stationId, {
      rating: Number(avg.toFixed(1)),
      reviewCount: stationReviews.length,
    });

    return review;
  }

  async updateReviewStatus(id: string, status: 'approved' | 'rejected'): Promise<IReview | null> {
    if (this.isMongoConnected) {
      return (await Review.findByIdAndUpdate(id, { status }, { new: true }).lean()) as unknown as IReview | null;
    }

    const idx = this.reviews.findIndex((r) => r._id === id);
    if (idx === -1) return null;
    this.reviews[idx].status = status;
    return this.reviews[idx];
  }

  // --- REPORTS ---
  async getReports(status?: string): Promise<IReport[]> {
    if (this.isMongoConnected) {
      const query = status ? { status } : {};
      return (await Report.find(query).sort({ createdAt: -1 }).lean()) as unknown as IReport[];
    }

    if (status) {
      return this.reports.filter((r) => r.status === status);
    }
    return this.reports;
  }

  async createReport(data: Partial<IReport>): Promise<IReport> {
    const report: IReport = {
      _id: 'rep-' + Date.now(),
      stationId: data.stationId || 'general',
      stationName: data.stationName || 'Unknown Station',
      reporterId: data.reporterId || null,
      reporterEmail: data.reporterEmail || 'anonymous@evchargeaccess.in',
      reportType: data.reportType || 'OTHER',
      description: data.description || '',
      status: 'pending',
      adminNotes: '',
      createdAt: new Date().toISOString(),
    };

    if (this.isMongoConnected) {
      await Report.create(report);
      return report;
    }

    this.reports.unshift(report);
    return report;
  }

  async updateReport(id: string, updates: Partial<IReport>): Promise<IReport | null> {
    if (this.isMongoConnected) {
      return (await Report.findByIdAndUpdate(id, updates, { new: true }).lean()) as unknown as IReport | null;
    }

    const idx = this.reports.findIndex((r) => r._id === id);
    if (idx === -1) return null;
    this.reports[idx] = { ...this.reports[idx], ...updates };
    return this.reports[idx];
  }

  // --- TRIP PLANS ---
  async getTripPlans(userId?: string): Promise<ITripPlan[]> {
    if (this.isMongoConnected) {
      const query = userId ? { userId } : {};
      return (await TripPlan.find(query).sort({ createdAt: -1 }).lean()) as unknown as ITripPlan[];
    }

    if (userId) {
      return this.tripPlans.filter((t) => t.userId === userId);
    }
    return this.tripPlans;
  }

  async createTripPlan(plan: Partial<ITripPlan>): Promise<ITripPlan> {
    const newPlan: ITripPlan = {
      _id: 'trip-' + Date.now(),
      userId: plan.userId,
      origin: plan.origin || '',
      destination: plan.destination || '',
      distanceKm: plan.distanceKm || 100,
      batteryCapacityKWh: plan.batteryCapacityKWh || 40,
      currentBatteryPercent: plan.currentBatteryPercent || 100,
      targetArrivalPercent: plan.targetArrivalPercent || 20,
      energyConsumptionPer100Km: plan.energyConsumptionPer100Km || 15,
      energyRequiredKWh: plan.energyRequiredKWh || 15,
      estimatedRemainingPercent: plan.estimatedRemainingPercent || 30,
      suggestedStops: plan.suggestedStops || [],
      assumptions: plan.assumptions || [],
      createdAt: new Date().toISOString(),
    };

    if (this.isMongoConnected) {
      await TripPlan.create(newPlan);
      return newPlan;
    }

    this.tripPlans.unshift(newPlan);
    return newPlan;
  }

  // --- ADMIN STATS ---
  async getAdminStats() {
    const stations = this.isMongoConnected
      ? ((await ChargingStation.find().lean()) as unknown as IChargingStation[])
      : this.stations;
    const usersCount = this.isMongoConnected ? await User.countDocuments() : this.users.length;
    const reviewsCount = this.isMongoConnected ? await Review.countDocuments() : this.reviews.length;
    const pendingReports = this.isMongoConnected
      ? await Report.countDocuments({ status: 'pending' })
      : this.reports.filter((r) => r.status === 'pending').length;

    const totalStations = stations.length;
    const verifiedStations = stations.filter((s) => s.isVerified).length;
    const fastChargingStations = stations.filter((s) => s.chargingPower >= 50).length;

    const available = stations.filter((s) => s.availabilityStatus === 'Available').length;
    const occupied = stations.filter((s) => s.availabilityStatus === 'Occupied').length;
    const unknown = stations.filter((s) => s.availabilityStatus === 'Status unknown').length;

    const cities = Array.from(new Set(stations.map((s) => s.city)));

    return {
      totalStations,
      verifiedStations,
      sampleStations: totalStations - verifiedStations,
      fastChargingStations,
      available,
      occupied,
      unknown,
      citiesCount: cities.length,
      cities,
      totalUsers: usersCount,
      totalReviews: reviewsCount,
      pendingReports,
    };
  }
}

export const store = new DataStore();
