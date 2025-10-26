import mongoose, { Document, Schema } from 'mongoose';
import { DepositScheme } from '../../../types';

export interface ITenant extends Document {
  user: mongoose.Types.ObjectId;
  property: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  leaseStartDate: string;
  leaseEndDate: string;
  depositAmount: number;
  depositScheme: DepositScheme;
}

const tenantSchema = new Schema<ITenant>({
  user: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  property: { type: Schema.Types.ObjectId, required: true, ref: 'Property' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  leaseStartDate: { type: String, required: true },
  leaseEndDate: { type: String, required: true },
  depositAmount: { type: Number, required: true },
  depositScheme: { type: String, required: true, enum: Object.values(DepositScheme) },
}, { timestamps: true });

const Tenant = mongoose.model<ITenant>('Tenant', tenantSchema);
export default Tenant;
