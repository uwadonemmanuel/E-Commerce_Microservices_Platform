const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const axios = require('axios');

// Process Stripe payment
const processStripePayment = async ({ amount, currency, orderId, metadata }) => {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Stripe secret key not configured');
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      metadata: {
        orderId,
        ...metadata
      },
      automatic_payment_methods: {
        enabled: true
      }
    });

    return {
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret
    };
  } catch (error) {
    console.error('Stripe payment error:', error);
    throw new Error(`Stripe payment failed: ${error.message}`);
  }
};

// Process Paystack payment
const processPaystackPayment = async ({ amount, email, orderId, metadata }) => {
  try {
    if (!process.env.PAYSTACK_SECRET_KEY) {
      throw new Error('Paystack secret key not configured');
    }

    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email,
        amount: Math.round(amount * 100), // Convert to kobo
        metadata: {
          orderId,
          ...metadata
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    if (response.data.status) {
      return {
        reference: response.data.data.reference,
        authorizationUrl: response.data.data.authorization_url
      };
    } else {
      throw new Error(response.data.message || 'Paystack payment initialization failed');
    }
  } catch (error) {
    console.error('Paystack payment error:', error);
    if (error.response) {
      throw new Error(`Paystack payment failed: ${error.response.data.message || error.message}`);
    }
    throw new Error(`Paystack payment failed: ${error.message}`);
  }
};

module.exports = {
  processStripePayment,
  processPaystackPayment
};


