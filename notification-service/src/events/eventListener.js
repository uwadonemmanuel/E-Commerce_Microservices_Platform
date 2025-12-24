const amqplib = require('amqplib');
const { sendOrderConfirmation, sendOrderShipped, sendPaymentConfirmation } = require('../services/emailService');
const { sendOrderConfirmationSMS, sendOrderShippedSMS } = require('../services/smsService');

let channel = null;
let connection = null;

const connectRabbitMQ = async () => {
  try {
    if (connection) return channel;
    
    connection = await amqplib.connect(process.env.RABBITMQ_URL || 'amqp://localhost:5672');
    channel = await connection.createChannel();
    
    // Assert exchanges
    await channel.assertExchange('order_events', 'topic', { durable: true });
    await channel.assertExchange('payment_events', 'topic', { durable: true });
    
    // Setup queues
    const orderQueue = await channel.assertQueue('notification_order_queue', { durable: true });
    const paymentQueue = await channel.assertQueue('notification_payment_queue', { durable: true });
    
    // Bind queues to exchanges
    await channel.bindQueue(orderQueue.queue, 'order_events', 'order.created');
    await channel.bindQueue(orderQueue.queue, 'order_events', 'order.paid');
    await channel.bindQueue(orderQueue.queue, 'order_events', 'order.status.updated');
    await channel.bindQueue(paymentQueue.queue, 'payment_events', 'payment.completed');
    
    // Consume order events
    channel.consume(orderQueue.queue, async (msg) => {
      try {
        const routingKey = msg.fields.routingKey;
        const data = JSON.parse(msg.content.toString());
        await handleOrderEvent({ ...data, routingKey });
        channel.ack(msg);
      } catch (error) {
        console.error('Error processing order event:', error);
        channel.nack(msg, false, true);
      }
    });
    
    // Consume payment events
    channel.consume(paymentQueue.queue, async (msg) => {
      try {
        const routingKey = msg.fields.routingKey;
        const data = JSON.parse(msg.content.toString());
        await handlePaymentEvent({ ...data, routingKey });
        channel.ack(msg);
      } catch (error) {
        console.error('Error processing payment event:', error);
        channel.nack(msg, false, true);
      }
    });
    
    console.log('📨 Notification Service: RabbitMQ connected and listening');
    return channel;
  } catch (error) {
    console.error('RabbitMQ connection error:', error);
    setTimeout(connectRabbitMQ, 5000);
    return null;
  }
};

const handleOrderEvent = async (data) => {
  try {
    const { routingKey } = data;
    
    if (routingKey === 'order.created') {
      // Send order confirmation
      // Note: In a real system, you'd fetch user details from user service
      const email = data.userEmail || 'customer@example.com';
      const name = data.userName || 'Customer';
      
      await sendOrderConfirmation({
        email,
        name,
        orderNumber: data.orderNumber,
        items: data.items || [],
        totalAmount: data.totalAmount
      });
      
      // Send SMS if phone is available
      if (data.userPhone) {
        await sendOrderConfirmationSMS({
          phone: data.userPhone,
          orderNumber: data.orderNumber,
          totalAmount: data.totalAmount
        });
      }
    } else if (routingKey === 'order.status.updated' && data.status === 'shipped') {
      // Send shipping notification
      const email = data.userEmail || 'customer@example.com';
      const name = data.userName || 'Customer';
      
      await sendOrderShipped({
        email,
        name,
        orderNumber: data.orderNumber,
        trackingNumber: data.trackingNumber
      });
      
      // Send SMS if phone is available
      if (data.userPhone) {
        await sendOrderShippedSMS({
          phone: data.userPhone,
          orderNumber: data.orderNumber,
          trackingNumber: data.trackingNumber
        });
      }
    }
  } catch (error) {
    console.error('Error handling order event:', error);
  }
};

const handlePaymentEvent = async (data) => {
  try {
    if (data.routingKey === 'payment.completed') {
      // Send payment confirmation
      const email = data.userEmail || 'customer@example.com';
      const name = data.userName || 'Customer';
      
      await sendPaymentConfirmation({
        email,
        name,
        orderNumber: data.orderNumber,
        amount: data.amount
      });
    }
  } catch (error) {
    console.error('Error handling payment event:', error);
  }
};

// Initialize connection
connectRabbitMQ();

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  if (channel) await channel.close();
  if (connection) await connection.close();
});

module.exports = { connectRabbitMQ };

