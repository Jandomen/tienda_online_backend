import { Router } from 'express';
import { createProduct, getProducts, searchProducts, updateProduct, deleteProduct } from '../controllers/productController';
import upload from '../middleware/upload';

const router = Router();

router.post('/products', upload.array('images', 10), createProduct);
router.put('/products/:id', upload.array('images', 10), updateProduct);

router.get('/products', getProducts);
router.get('/products/search', searchProducts);
router.delete('/products/:id', deleteProduct);

export default router;
