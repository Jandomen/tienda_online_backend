import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  currency: string;
  images: string[];
  stock: number;
}

const ProductSchema: Schema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  currency: { type: String, required: true },
  images: { type: [String], default: [] }, 
  stock: { type: Number, required: true },
});

export default mongoose.model<IProduct>('Product', ProductSchema);