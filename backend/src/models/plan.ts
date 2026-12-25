import mongoose, { Schema, Types } from 'mongoose';
import type { PlanData } from '../types';

interface IPlan {
  userId?: Types.ObjectId;
  subject: string;
  daysLeft: number;
  hoursPerDay: number;
  planData: PlanData;
  createdAt: Date;
}

const PlanSchema = new Schema<IPlan>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  subject: { type: String, required: true },
  daysLeft: { type: Number, required: true },
  hoursPerDay: { type: Number, required: true },
  planData: { type: Schema.Types.Mixed, required: true }, // full AI response
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IPlan>('Plan', PlanSchema);
