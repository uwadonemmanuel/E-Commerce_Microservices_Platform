const express = require('express');
const router = express.Router();
const {
  createStripePayment,
  createPaystackPayment,
  getPayment,
  getPaymentsByOrder,
  handleStripeWebhook,
  handlePaystackWebhook
} = require('../controllers/paymentController');

router.post('/stripe', createStripePayment);
router.post('/paystack', createPaystackPayment);
router.get('/:id', getPayment);
router.get('/order/:orderId', getPaymentsByOrder);
router.post('/webhooks/stripe', handleStripeWebhook);
router.post('/webhooks/paystack', handlePaystackWebhook);

module.exports = router;


