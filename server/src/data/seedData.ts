import bcrypt from 'bcryptjs';
import { IUser, IReview, IReport, ITripPlan } from '../types/index.js';

// Pre-hashed passwords for 'Admin@123' and 'User@123'
const adminHash = bcrypt.hashSync('Admin@123', 10);
const userHash = bcrypt.hashSync('User@123', 10);

export const initialUsers: IUser[] = [
  {
    _id: 'usr-admin-01',
    name: 'Aarav Sharma (Admin)',
    email: 'admin@evchargeaccess.in',
    password: adminHash,
    role: 'admin',
    favourites: ['blr-001', 'blr-003', 'mum-002'],
    recentViewed: ['blr-001', 'mys-002'],
    vehicle: {
      make: 'Tata',
      model: 'Nexon EV Long Range',
      batteryCapacityKWh: 40.5,
      connectorType: 'CCS2',
    },
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    _id: 'usr-demo-01',
    name: 'Priya Iyer',
    email: 'user@evchargeaccess.in',
    password: userHash,
    role: 'user',
    favourites: ['blr-001', 'blr-006'],
    recentViewed: ['blr-001', 'blr-003'],
    vehicle: {
      make: 'Mahindra',
      model: 'XUV400 EV',
      batteryCapacityKWh: 39.4,
      connectorType: 'CCS2',
    },
    createdAt: '2024-01-15T00:00:00Z',
  },
];

export const initialReviews: IReview[] = [
  {
    _id: 'rev-001',
    stationId: 'blr-001',
    userId: 'usr-demo-01',
    userName: 'Priya Iyer',
    userEmail: 'user@evchargeaccess.in',
    rating: 5,
    comment: 'Reliable 60kW DC charger. The dedicated wide parking bay made it very easy to plug in without door obstruction.',
    chargingExperience: 'Charged from 22% to 80% in 38 minutes on my Nexon EV.',
    accessibilityFeedback: 'Level access from parking to mall entrance. Marked disabled bay was kept clear.',
    status: 'approved',
    createdAt: '2025-02-10T14:20:00Z',
  },
  {
    _id: 'rev-002',
    stationId: 'blr-003',
    userId: 'usr-admin-01',
    userName: 'Aarav Sharma',
    userEmail: 'admin@evchargeaccess.in',
    rating: 5,
    comment: 'Outstanding 120kW speed! The attendant assisted with the heavy cable counterbalance.',
    chargingExperience: 'Peak charging speed hit 88kW.',
    accessibilityFeedback: 'Very accessible with broad ramps and excellent night-time lighting.',
    status: 'approved',
    createdAt: '2025-02-12T19:30:00Z',
  },
  {
    _id: 'rev-003',
    stationId: 'mys-002',
    userId: 'usr-demo-01',
    userName: 'Priya Iyer',
    userEmail: 'user@evchargeaccess.in',
    rating: 5,
    comment: 'Essential highway stop on the Bangalore-Mysore expressway. Clean restrooms and fast charger.',
    chargingExperience: 'Added 24kWh in 22 minutes while having breakfast.',
    accessibilityFeedback: 'Wheelchair ramp was smooth and clean.',
    status: 'approved',
    createdAt: '2025-02-14T08:45:00Z',
  },
  {
    _id: 'rev-004',
    stationId: 'blr-002',
    userId: 'usr-demo-01',
    userName: 'Siddharth M.',
    userEmail: 'siddharth@example.com',
    rating: 3,
    comment: 'Works fine, but screen is somewhat high and there is a high kerb. Not ideal if you have mobility challenges.',
    chargingExperience: '30kW steady output.',
    accessibilityFeedback: 'High curb stone without a ramp.',
    status: 'approved',
    createdAt: '2025-01-20T16:00:00Z',
  },
];

export const initialReports: IReport[] = [
  {
    _id: 'rep-001',
    stationId: 'mys-003',
    stationName: 'BESCOM City Hub — Sayyaji Rao Road Mysuru',
    reporterId: 'usr-demo-01',
    reporterEmail: 'user@evchargeaccess.in',
    reportType: 'INACCESSIBLE',
    description: 'High sidewalk curb without a ramp makes access difficult for wheelchair users.',
    status: 'pending',
    adminNotes: 'Field audit requested for ramp installation.',
    createdAt: '2025-02-15T11:00:00Z',
  },
  {
    _id: 'rep-002',
    stationId: 'chn-003',
    stationName: 'Relux Electric Hub — Guindy Industrial Estate',
    reporterEmail: 'driver99@example.com',
    reportType: 'WRONG_PRICING',
    description: 'Tariff displayed on site is ₹18.5/kWh instead of ₹17.5/kWh.',
    status: 'pending',
    adminNotes: '',
    createdAt: '2025-02-16T15:30:00Z',
  },
];

export const initialTripPlans: ITripPlan[] = [
  {
    _id: 'trip-001',
    userId: 'usr-demo-01',
    origin: 'Bengaluru (Indiranagar)',
    destination: 'Mysuru (Mysore Palace)',
    distanceKm: 145,
    batteryCapacityKWh: 40.5,
    currentBatteryPercent: 85,
    targetArrivalPercent: 25,
    energyConsumptionPer100Km: 15.5,
    energyRequiredKWh: 22.48,
    estimatedRemainingPercent: 29.5,
    suggestedStops: [
      {
        stationId: 'mys-002',
        stationName: 'Zeon Charging — Highway Star Expressway Hub (Mandya/Maddur)',
        city: 'Mysuru',
        chargingPower: 120,
        chargeDurationMins: 18,
        estimatedCost: 320,
        energyAddedKWh: 15.6,
        connectorTypes: ['CCS2', 'Type 2'],
      },
    ],
    assumptions: [
      'Assumes steady cruising speed of 80-90 km/h with moderate AC.',
      'Actual consumption may fluctuate with payload, tyre pressure, and elevation changes.',
      'Charging rate tapers as battery approaches 80% state of charge.',
    ],
    createdAt: '2025-02-16T10:00:00Z',
  },
];
