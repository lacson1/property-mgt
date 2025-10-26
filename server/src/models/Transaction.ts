import mongoose, { Document, Schema } from 'mongoose';
import { TransactionType } from '../../../types';

export interface ITransaction extends Document {
  user: mongoose.Types.ObjectId;
  property: mongoose.Types.ObjectId;
  type: TransactionType;
  description: string;
  amount: number;
  date: string;
}

const transactionSchema = new Schema<ITransaction>({
  user: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  property: { type: Schema.Types.ObjectId, required: true, ref: 'Property' },
  type: { type: String, required: true, enum: Object.values(TransactionType) },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: String, required: true },
}, { timestamps: true });

const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
export default Transaction;
