const Payment = require('../models/Payment');
const { publishEvent } = require('../events/eventPublisher');
const { processStripePayment, processPaystackPayment } = require('../integrations/paymentProviders');

// Create Stripe payment
const createStripePayment = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.userId;
    const { orderId, amount, currency = 'usd', metadata } = req.body;

    if (!orderId || !amount) {
      return res.status(400).json({ error: 'Order ID and amount required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    // Create payment record
    const payment = new Payment({
      orderId,
      userId,
      amount,
      currency,
      paymentMethod: 'stripe',
      paymentProvider: 'stripe',
      status: 'pending',
      metadata: metadata || {}
    });

    await payment.save();

    // Process Stripe payment
    const result = await processStripePayment({
      amount,
      currency,
      orderId,
      metadata: {
        ...metadata,
        paymentId: payment._id.toString(),
        userId
      }
    });

    // Update payment with Stripe payment intent ID
    payment.paymentIntentId = result.paymentIntentId;
    payment.status = 'processing';
    await payment.save();

    // Publish event
    await publishEvent('payment.initiated', {
      paymentId: payment._id.toString(),
      orderId,
      userId,
      amount,
      provider: 'stripe'
    });

    res.json({
      paymentId: payment._id.toString(),
      clientSecret: result.clientSecret,
      paymentIntentId: result.paymentIntentId
    });
  } catch (error) {
    console.error('Create Stripe payment error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Create Paystack payment
const createPaystackPayment = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.userId;
    const { orderId, amount, email, metadata } = req.body;

    if (!orderId || !amount || !email) {
      return res.status(400).json({ error: 'Order ID, amount, and email required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    // Create payment record
    const payment = new Payment({
      orderId,
      userId,
      amount,
      currency: 'ngn', // Paystack default
      paymentMethod: 'paystack',
      paymentProvider: 'paystack',
      status: 'pending',
      metadata: {
        ...metadata,
        customerEmail: email
      }
    });

    await payment.save();

    // Process Paystack payment
    const result = await processPaystackPayment({
      amount,
      email,
      orderId,
      metadata: {
        ...metadata,
        paymentId: payment._id.toString(),
        userId
      }
    });

    // Update payment with transaction ID
    payment.transactionId = result.reference;
    payment.status = 'processing';
    await payment.save();

    // Publish event
    await publishEvent('payment.initiated', {
      paymentId: payment._id.toString(),
      orderId,
      userId,
      amount,
      provider: 'paystack'
    });

    res.json({
      paymentId: payment._id.toString(),
      authorizationUrl: result.authorizationUrl,
      reference: result.reference
    });
  } catch (error) {
    console.error('Create Paystack payment error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get payment status
const getPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers['x-user-id'];

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Check if user owns the payment
    if (userId && payment.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Get payment error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid payment ID' });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get payments by order
const getPaymentsByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.headers['x-user-id'];

    const payments = await Payment.find({ orderId })
      .sort({ createdAt: -1 });

    // Check if user owns the order
    if (userId && payments.length > 0 && payments[0].userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(payments);
  } catch (error) {
    console.error('Get payments by order error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Handle Stripe webhook
const handleStripeWebhook = async (req, res) => {
  try {
    const event = req.body;

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      
      const payment = await Payment.findOne({ paymentIntentId: paymentIntent.id });
      if (payment) {
        payment.status = 'completed';
        payment.transactionId = paymentIntent.id;
        await payment.save();

        // Publish event
        await publishEvent('payment.completed', {
          paymentId: payment._id.toString(),
          orderId: payment.orderId,
          userId: payment.userId,
          amount: payment.amount,
          paymentIntentId: paymentIntent.id
        });
      }
    } else if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object;
      
      const payment = await Payment.findOne({ paymentIntentId: paymentIntent.id });
      if (payment) {
        payment.status = 'failed';
        payment.failureReason = paymentIntent.last_payment_error?.message || 'Payment failed';
        await payment.save();

        // Publish event
        await publishEvent('payment.failed', {
          paymentId: payment._id.toString(),
          orderId: payment.orderId,
          userId: payment.userId,
          reason: payment.failureReason
        });
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Handle Paystack webhook
const handlePaystackWebhook = async (req, res) => {
  try {
    const event = req.body;

    if (event.event === 'charge.success') {
      const transaction = event.data;
      
      const payment = await Payment.findOne({ transactionId: transaction.reference });
      if (payment) {
        payment.status = 'completed';
        await payment.save();

        // Publish event
        await publishEvent('payment.completed', {
          paymentId: payment._id.toString(),
          orderId: payment.orderId,
          userId: payment.userId,
          amount: payment.amount,
          transactionId: transaction.reference
        });
      }
    } else if (event.event === 'charge.failed') {
      const transaction = event.data;
      
      const payment = await Payment.findOne({ transactionId: transaction.reference });
      if (payment) {
        payment.status = 'failed';
        payment.failureReason = transaction.gateway_response || 'Payment failed';
        await payment.save();

        // Publish event
        await publishEvent('payment.failed', {
          paymentId: payment._id.toString(),
          orderId: payment.orderId,
          userId: payment.userId,
          reason: payment.failureReason
        });
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Paystack webhook error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createStripePayment,
  createPaystackPayment,
  getPayment,
  getPaymentsByOrder,
  handleStripeWebhook,
  handlePaystackWebhook
};


