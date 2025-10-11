import mongoose, { Schema, Document } from 'mongoose';
import { IProduct } from './Product';

export interface IOrder extends Document {
  customer: {
    name: string;
    curp: string;
    email: string;
    address: string;
  };
  products: {
    product: IProduct['_id'];
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  currency: string;
  paymentIntentId: string;
  status: 'pending' | 'paid' | 'failed';
  createdAt: Date;
}

const OrderSchema: Schema = new Schema({
  customer: {
    name: { type: String, required: true },
    curp: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, required: true },
  },
  products: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true },
    },
  ],
  total: { type: Number, required: true },
  currency: { type: String, required: true },
  paymentIntentId: { type: String, required: true },
  status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IOrder>('Order', OrderSchema);
