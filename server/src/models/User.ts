import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from '../types/index.js';

export interface IUserDoc extends Document<string>, IUser {}

const UserSchema = new Schema<IUserDoc>({
  _id: { type: String, default: () => 'usr-' + Date.now() },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  favourites: [{ type: String }],
  recentViewed: [{ type: String }],
  vehicle: {
    make: { type: String, default: '' },
    model: { type: String, default: '' },
    batteryCapacityKWh: { type: Number, default: 40 },
    connectorType: { type: String, default: 'CCS2' },
  },
}, { timestamps: true });

export const User = mongoose.model<IUserDoc>('User', UserSchema);
