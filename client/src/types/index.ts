export interface IAccessibilityAttributes {
  wheelchairAccessibleParking: boolean | null;
  accessibleEntryAndPathways: boolean | null;
  accessibleRestrooms: boolean | null;
  clearSignage: boolean | null;
  adequateLightingAndSafety: boolean | null;
  stationScreenHeightAccessible: boolean | null;
  cableManagementAssistance: boolean | null;
  notes: string;
}

export interface IPricing {
  pricePerKWh: number;
  currency: string;
  parkingFee: string;
  tariffDetails: string;
}

export interface IContact {
  phone: string;
  email: string;
  helpline: string;
}

export interface IChargingStation {
  _id: string;
  name: string;
  operator: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
  connectorTypes: string[];
  chargingPower: number; // in kW
  chargingType: 'AC' | 'DC' | 'AC/DC Fast';
  totalConnectors: number;
  availableConnectors: number | null;
  availabilityStatus: 'Available' | 'Occupied' | 'Status unknown' | 'Maintenance';
  pricing: IPricing;
  openingHours: string;
  accessibilityAttributes: IAccessibilityAttributes;
  nearbyAmenities: string[];
  contact: IContact;
  isVerified: boolean;
  isSampleData: boolean;
  dataSource: string;
  lastVerified: string;
  rating: number;
  reviewCount: number;
  createdAt?: string;
  updatedAt?: string;
  distanceKm?: number;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  favourites: string[];
  recentViewed?: string[];
  vehicle?: {
    make: string;
    model: string;
    batteryCapacityKWh: number;
    connectorType: string;
  };
  createdAt?: string;
}

export interface IReview {
  _id: string;
  stationId: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  chargingExperience?: string;
  accessibilityFeedback?: string;
  status: 'approved' | 'pending' | 'rejected';
  createdAt: string;
}

export interface IReport {
  _id: string;
  stationId: string;
  stationName: string;
  reporterId?: string | null;
  reporterEmail: string;
  reportType: 'BROKEN_CHARGER' | 'INCORRECT_LOCATION' | 'WRONG_PRICING' | 'INACCESSIBLE' | 'CLOSED' | 'OTHER';
  description: string;
  status: 'pending' | 'resolved' | 'dismissed';
  adminNotes?: string;
  createdAt: string;
}

export interface ITripPlan {
  _id?: string;
  origin: string;
  destination: string;
  distanceKm: number;
  batteryCapacityKWh: number;
  currentBatteryPercent: number;
  targetArrivalPercent: number;
  energyConsumptionPer100Km: number;
  energyRequiredKWh: number;
  estimatedRemainingPercent: number;
  needsChargingStop?: boolean;
  suggestedStops: Array<{
    stationId: string;
    stationName: string;
    operator?: string;
    address?: string;
    city: string;
    chargingPower: number;
    chargingType?: string;
    chargeDurationMins: number;
    estimatedCost: number;
    energyAddedKWh: number;
    connectorTypes: string[];
    isVerified?: boolean;
    coordinates?: [number, number];
  }>;
  routePolyline?: [number, number][];
  assumptions: string[];
  createdAt?: string;
}

export interface ICostCalculationResult {
  batteryCapacityKWh: number;
  currentPercentage: number;
  targetPercentage: number;
  energyRequiredKWh: number;
  gridEnergyKWh: number;
  energyLossKWh: number;
  efficiencyPercent: number;
  pricePerKWh: number;
  totalCostINR: number;
  estimatedDurationMins: number;
  chargerPowerKw: number;
  operatorComparisons: Array<{
    provider: string;
    ratePerKWh: number;
    estimatedCost: number;
    type: string;
  }>;
  assumptions: string[];
}
