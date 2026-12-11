import mongoose, { Schema, Document } from 'mongoose';
import { ITripPlan } from '../types/index.js';

export interface ITripPlanDoc extends Document<string>, ITripPlan {}

const TripPlanSchema = new Schema<ITripPlanDoc>({
  _id: { type: String, default: () => 'trip-' + Date.now() },
  userId: { type: String, default: null, index: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  distanceKm: { type: Number, required: true },
  batteryCapacityKWh: { type: Number, required: true },
  currentBatteryPercent: { type: Number, required: true },
  targetArrivalPercent: { type: Number, required: true },
  energyConsumptionPer100Km: { type: Number, required: true },
  energyRequiredKWh: { type: Number, required: true },
  estimatedRemainingPercent: { type: Number, required: true },
  suggestedStops: [
    {
      stationId: { type: String, required: true },
      stationName: { type: String, required: true },
      city: { type: String, required: true },
      chargingPower: { type: Number, required: true },
      chargeDurationMins: { type: Number, required: true },
      estimatedCost: { type: Number, required: true },
      energyAddedKWh: { type: Number, required: true },
      connectorTypes: [{ type: String }],
    },
  ],
  assumptions: [{ type: String }],
}, { timestamps: true });

export const TripPlan = mongoose.model<ITripPlanDoc>('TripPlan', TripPlanSchema);
