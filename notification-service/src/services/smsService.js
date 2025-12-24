const twilio = require('twilio');

let twilioClient = null;

const initSmsService = () => {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log('✅ SMS service initialized');
  } else {
    console.warn('⚠️ SMS service not configured (Twilio credentials missing)');
  }
};

const sendSMS = async ({ to, message }) => {
  if (!twilioClient) {
    console.warn('SMS service not configured, skipping SMS send');
    return { success: false, error: 'SMS service not configured' };
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });

    console.log(`📱 SMS sent to ${to}: ${result.sid}`);
    return { success: true, messageSid: result.sid };
  } catch (error) {
    console.error('SMS send error:', error);
    return { success: false, error: error.message };
  }
};

const sendOrderConfirmationSMS = async ({ phone, orderNumber, totalAmount }) => {
  const message = `Thank you for your order! Order #${orderNumber} for $${totalAmount.toFixed(2)} has been confirmed.`;
  return sendSMS({ to: phone, message });
};

const sendOrderShippedSMS = async ({ phone, orderNumber, trackingNumber }) => {
  const message = `Your order #${orderNumber} has shipped!${trackingNumber ? ` Track: ${trackingNumber}` : ''}`;
  return sendSMS({ to: phone, message });
};

// Initialize on module load
initSmsService();

module.exports = {
  sendSMS,
  sendOrderConfirmationSMS,
  sendOrderShippedSMS
};


