const amqp = require('amqplib');

let channel = null;
let connection = null;

const connectRabbitMQ = async () => {
  try {
    if (connection) return channel;
    
    connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost:5672');
    channel = await connection.createChannel();
    
    await channel.assertExchange('product_events', 'topic', { durable: true });
    
    console.log('📨 Product Service: RabbitMQ connected');
    return channel;
  } catch (error) {
    console.error('RabbitMQ connection error:', error);
    // Retry connection after 5 seconds
    setTimeout(connectRabbitMQ, 5000);
    return null;
  }
};

// Initialize connection
connectRabbitMQ();

const publishEvent = async (routingKey, data) => {
  try {
    if (!channel) {
      await connectRabbitMQ();
    }
    
    if (channel) {
      const message = Buffer.from(JSON.stringify({
        ...data,
        timestamp: new Date().toISOString(),
        service: 'product-service'
      }));
      
      channel.publish('product_events', routingKey, message, { persistent: true });
      console.log(`📤 Published event: ${routingKey}`, data);
    } else {
      console.warn('⚠️ RabbitMQ not connected, event not published:', routingKey);
    }
  } catch (error) {
    console.error('Error publishing event:', error);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  if (channel) await channel.close();
  if (connection) await connection.close();
});

module.exports = { publishEvent, connectRabbitMQ };


