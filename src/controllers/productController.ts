import { Request, Response } from 'express';
import Product from '../models/Product';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadFilesToCloudinary = async (files: Express.Multer.File[]): Promise<string[]> => {
  const uploadPromises = files.map(file => {
    return new Promise<string>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'tienda' },
        (error, result) => (error ? reject(error) : resolve(result!.secure_url))
      );
      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
  });
  return Promise.all(uploadPromises);
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, price, stock, currency } = req.body;
    if (!name || !description || !price || !stock || !currency) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    let images: string[] = [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      images = await uploadFilesToCloudinary(req.files as Express.Multer.File[]);
    }

    const product = new Product({
      name,
      description,
      price: parseFloat(price),
      currency: currency.toLowerCase(),
      images,
      stock: parseInt(stock),
    });

    await product.save();
    res.status(201).json(product);
  } catch (error: any) {
    console.error('Error al crear producto:', error);
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ message: 'Campo de archivo inesperado. Usa el campo "images" para las imágenes.' });
    }
    res.status(500).json({ message: 'Error al crear producto', error: error.message });
  }
};

export const getProducts = async (_req: Request, res: Response) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos', error });
  }
};

export const searchProducts = async (req: Request, res: Response) => {
  try {
    const { q, minPrice, maxPrice, currency, inStock } = req.query;
    const filter: any = {};
    if (q && typeof q === 'string') {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (currency && typeof currency === 'string') {
      filter.currency = currency.toLowerCase();
    }
    if (inStock === 'true') filter.stock = { $gt: 0 };

    const products = await Product.find(filter);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error al buscar productos', error });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, currency } = req.body;
    const updatedFields: any = {
      name,
      description,
      price: price ? parseFloat(price) : undefined,
      stock: stock ? parseInt(stock) : undefined,
      currency: currency?.toLowerCase(),
    };

    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      updatedFields.images = await uploadFilesToCloudinary(req.files as Express.Multer.File[]);
    }

    const product = await Product.findByIdAndUpdate(id, updatedFields, { new: true });
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });

    res.json(product);
  } catch (error: any) {
    console.error('Error al actualizar producto:', error);
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ message: 'Campo de archivo inesperado. Usa el campo "images" para las imágenes.' });
    }
    res.status(500).json({ message: 'Error al actualizar producto', error: error.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar producto', error });
  }
};