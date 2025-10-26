import mongoose, { Document, Schema } from 'mongoose';
import { PropertyType, PropertyStatus, RentStatus } from '../../../types';

export interface IProperty extends Document {
  user: mongoose.Types.ObjectId;
  address: string;
  type: PropertyType;
  status: PropertyStatus;
  rentStatus: RentStatus;
  currentRent: number;
}

const propertySchema = new Schema<IProperty>({
  user: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  address: { type: String, required: true },
  type: { type: String, required: true, enum: Object.values(PropertyType) },
  status: { type: String, required: true, enum: Object.values(PropertyStatus) },
  rentStatus: { type: String, required: true, enum: Object.values(RentStatus) },
  currentRent: { type: Number, required: true },
}, { timestamps: true });

const Property = mongoose.model<IProperty>('Property', propertySchema);
export default Property;
