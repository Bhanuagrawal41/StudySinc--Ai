import mongoose, { Schema } from 'mongoose';
import type { PlanData } from '../types';

interface IPlan {
  subject: string;
  daysLeft: number;
  hoursPerDay: number;
  planData: PlanData;
  createdAt: Date;
}

const PlanSchema = new Schema<IPlan>({
  subject: { type: String, required: true },
  daysLeft: { type: Number, required: true },
  hoursPerDay: { type: Number, required: true },
  planData: { type: Schema.Types.Mixed, required: true }, // full AI response
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IPlan>('Plan', PlanSchema);
