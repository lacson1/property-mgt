import mongoose, { Document, Schema } from 'mongoose';
import { MaintenanceStatus, MaintenanceUrgency } from '../../../types';

export interface IMaintenanceRequest extends Document {
  user: mongoose.Types.ObjectId;
  property: mongoose.Types.ObjectId;
  issue: string;
  status: MaintenanceStatus;
  urgency: MaintenanceUrgency;
  suggestedTradesperson: string;
  reportedDate: string;
  cost: number;
}

const maintenanceRequestSchema = new Schema<IMaintenanceRequest>({
  user: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  property: { type: Schema.Types.ObjectId, required: true, ref: 'Property' },
  issue: { type: String, required: true },
  status: { type: String, required: true, enum: Object.values(MaintenanceStatus) },
  urgency: { type: String, required: true, enum: Object.values(MaintenanceUrgency) },
  suggestedTradesperson: { type: String, required: true },
  reportedDate: { type: String, required: true },
  cost: { type: Number, required: true, default: 0 },
}, { timestamps: true });

const MaintenanceRequest = mongoose.model<IMaintenanceRequest>('MaintenanceRequest', maintenanceRequestSchema);
export default MaintenanceRequest;
