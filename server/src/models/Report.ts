import mongoose, { Schema, Document } from 'mongoose';
import { IReport } from '../types/index.js';

export interface IReportDoc extends Document<string>, IReport {}

const ReportSchema = new Schema<IReportDoc>({
  _id: { type: String, default: () => 'rep-' + Date.now() },
  stationId: { type: String, required: true, index: true },
  stationName: { type: String, required: true },
  reporterId: { type: String, default: null },
  reporterEmail: { type: String, required: true },
  reportType: {
    type: String,
    enum: ['BROKEN_CHARGER', 'INCORRECT_LOCATION', 'WRONG_PRICING', 'INACCESSIBLE', 'CLOSED', 'OTHER'],
    required: true,
  },
  description: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'dismissed'],
    default: 'pending',
    index: true,
  },
  adminNotes: { type: String, default: '' },
}, { timestamps: true });

export const Report = mongoose.model<IReportDoc>('Report', ReportSchema);
