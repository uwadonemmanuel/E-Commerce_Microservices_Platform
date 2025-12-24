const amqp = require('amqplib');

let channel = null;
let connection = null;

const connectRabbitMQ = async () => {
  try {
    if (connection) return channel;
    
    connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost:5672');
    channel = await connection.createChannel();
    
    await channel.assertExchange('order_events', 'topic', { durable: true });
    
    console.log('📨 Order Service: RabbitMQ connected');
    return channel;
  } catch (error) {
    console.error('RabbitMQ connection error:', error);
    setTimeout(connectRabbitMQ, 5000);
    return null;
  }
};

// Initialize connection
connectRabbitMQ();

// Listen for payment events
const setupPaymentListener = async () => {
  try {
    if (!channel) {
      await connectRabbitMQ();
    }
    
    if (channel) {
      const paymentQueue = await channel.assertQueue('order_payment_queue', { durable: true });
      await channel.bindQueue(paymentQueue.queue, 'payment_events', 'payment.completed');
      
      channel.consume(paymentQueue.queue, async (msg) => {
        try {
          const data = JSON.parse(msg.content.toString());
          await handlePaymentCompleted(data);
          channel.ack(msg);
        } catch (error) {
          console.error('Error processing payment event:', error);
          channel.nack(msg, false, true);
        }
      });
      
      console.log('👂 Order Service: Listening for payment events');
    }
  } catch (error) {
    console.error('Error setting up payment listener:', error);
  }
};

const handlePaymentCompleted = async (data) => {
  try {
    const Order = require('../models/Order');
    const order = await Order.findByIdAndUpdate(
      data.orderId,
      {
        status: 'paid',
        paymentId: data.paymentId,
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (order) {
      await publishEvent('order.paid', {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        userId: order.userId,
        totalAmount: order.totalAmount
      });
    }
  } catch (error) {
    console.error('Error handling payment completed:', error);
  }
};

const publishEvent = async (routingKey, data) => {
  try {
    if (!channel) {
      await connectRabbitMQ();
    }
    
    if (channel) {
      const message = Buffer.from(JSON.stringify({
        ...data,
        timestamp: new Date().toISOString(),
        service: 'order-service'
      }));
      
      channel.publish('order_events', routingKey, message, { persistent: true });
      console.log(`📤 Published event: ${routingKey}`, data);
    } else {
      console.warn('⚠️ RabbitMQ not connected, event not published:', routingKey);
    }
  } catch (error) {
    console.error('Error publishing event:', error);
  }
};

// Setup payment listener after a delay to ensure RabbitMQ is ready
setTimeout(setupPaymentListener, 3000);

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  if (channel) await channel.close();
  if (connection) await connection.close();
});

module.exports = { publishEvent, connectRabbitMQ };


