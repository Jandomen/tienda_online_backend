import { Request, Response } from 'express';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import Order from '../models/Order';

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20' as any,
});

export const createPaymentIntent = async (req: Request, res: Response) => {
  try {
    const { amount, currency, customer, products } = req.body;

    if (!amount || !currency || !customer || !products) {
      return res.status(400).json({ message: 'Faltan parámetros requeridos' });
    }

    let amountInSmallestUnit = Math.round(amount * 100);
    const zeroDecimalCurrencies = ['jpy', 'krw'];
    if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
      amountInSmallestUnit = Math.round(amount);
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInSmallestUnit,
      currency: currency.toLowerCase(),
      payment_method_types: ['card'],
    });

    const order = await Order.create({
      customer,
      products,
      total: amount,
      currency,
      paymentIntentId: paymentIntent.id,
      status: 'pending',
    });

    res.json({ clientSecret: paymentIntent.client_secret, orderId: order._id });
  } catch (error) {
    console.error('Error al crear PaymentIntent:', error);
    res.status(500).json({ message: 'Error al procesar pago', error });
  }
};

export const confirmPayment = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'Falta orderId' });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });

    order.status = 'paid';
    await order.save();

    res.json({ message: 'Pedido pagado correctamente', order });
  } catch (error) {
    console.error('Error al actualizar pago:', error);
    res.status(500).json({ message: 'Error al actualizar pago', error });
  }
};
