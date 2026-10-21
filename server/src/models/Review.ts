import mongoose, { Schema, Document } from 'mongoose';
import { IReview } from '../types/index.js';

export interface IReviewDoc extends Document, Omit<IReview, '_id'> {}

const ReviewSchema = new Schema<IReviewDoc>({
  stationId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  chargingExperience: { type: String, default: '' },
  accessibilityFeedback: { type: String, default: '' },
  status: { type: String, enum: ['approved', 'pending', 'rejected'], default: 'approved' },
}, { timestamps: true });

export const Review = mongoose.model<IReviewDoc>('Review', ReviewSchema);
