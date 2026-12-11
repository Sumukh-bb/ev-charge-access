import mongoose, { Schema, Document } from 'mongoose';
import { IChargingStation } from '../types/index.js';

export interface IChargingStationDoc extends Document<string>, IChargingStation {}

const ChargingStationSchema = new Schema<IChargingStationDoc>({
  _id: { type: String, default: () => 'sta-' + Date.now() },
  name: { type: String, required: true, index: true },
  operator: { type: String, required: true, index: true },
  address: { type: String, required: true },
  city: { type: String, required: true, index: true },
  state: { type: String, required: true },
  pinCode: { type: String, required: true, index: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  connectorTypes: [{ type: String, index: true }],
  chargingPower: { type: Number, required: true, index: true },
  chargingType: { type: String, enum: ['AC', 'DC', 'AC/DC Fast'], required: true },
  totalConnectors: { type: Number, required: true },
  availableConnectors: { type: Number, default: null },
  availabilityStatus: {
    type: String,
    enum: ['Available', 'Occupied', 'Status unknown', 'Maintenance'],
    default: 'Status unknown',
    index: true,
  },
  pricing: {
    pricePerKWh: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    parkingFee: { type: String, default: 'Free' },
    tariffDetails: { type: String, default: '' },
  },
  openingHours: { type: String, default: '24/7' },
  accessibilityAttributes: {
    wheelchairAccessibleParking: { type: Boolean, default: null },
    accessibleEntryAndPathways: { type: Boolean, default: null },
    accessibleRestrooms: { type: Boolean, default: null },
    clearSignage: { type: Boolean, default: null },
    adequateLightingAndSafety: { type: Boolean, default: null },
    stationScreenHeightAccessible: { type: Boolean, default: null },
    cableManagementAssistance: { type: Boolean, default: null },
    notes: { type: String, default: '' },
  },
  nearbyAmenities: [{ type: String }],
  contact: {
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    helpline: { type: String, default: '' },
  },
  isVerified: { type: Boolean, default: false, index: true },
  isSampleData: { type: Boolean, default: false },
  dataSource: { type: String, default: 'Station Registry' },
  lastVerified: { type: String, default: () => new Date().toISOString() },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

// Geospatial / compound indexes
ChargingStationSchema.index({ latitude: 1, longitude: 1 });
ChargingStationSchema.index({ city: 1, chargingType: 1, chargingPower: 1 });

export const ChargingStation = mongoose.model<IChargingStationDoc>('ChargingStation', ChargingStationSchema);
