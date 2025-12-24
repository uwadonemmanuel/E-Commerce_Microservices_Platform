const nodemailer = require('nodemailer');

let transporter = null;

const initEmailService = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    console.log('✅ Email service initialized');
  } else {
    console.warn('⚠️ Email service not configured (SMTP credentials missing)');
  }
};

const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    console.warn('Email service not configured, skipping email send');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
      text
    });

    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

const sendOrderConfirmation = async ({ email, name, orderNumber, items, totalAmount }) => {
  const html = `
    <h2>Order Confirmation</h2>
    <p>Hello ${name || 'Customer'},</p>
    <p>Thank you for your order!</p>
    <p><strong>Order Number:</strong> ${orderNumber}</p>
    <p><strong>Total Amount:</strong> $${totalAmount.toFixed(2)}</p>
    <h3>Items:</h3>
    <ul>
      ${items.map(item => `<li>${item.name} x ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`).join('')}
    </ul>
    <p>We'll send you another email when your order ships.</p>
  `;

  return sendEmail({
    to: email,
    subject: `Order Confirmation - ${orderNumber}`,
    html
  });
};

const sendOrderShipped = async ({ email, name, orderNumber, trackingNumber }) => {
  const html = `
    <h2>Your Order Has Shipped!</h2>
    <p>Hello ${name || 'Customer'},</p>
    <p>Great news! Your order ${orderNumber} has been shipped.</p>
    ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
    <p>You can track your order using the tracking number above.</p>
  `;

  return sendEmail({
    to: email,
    subject: `Order Shipped - ${orderNumber}`,
    html
  });
};

const sendPaymentConfirmation = async ({ email, name, orderNumber, amount }) => {
  const html = `
    <h2>Payment Confirmed</h2>
    <p>Hello ${name || 'Customer'},</p>
    <p>Your payment for order ${orderNumber} has been confirmed.</p>
    <p><strong>Amount Paid:</strong> $${amount.toFixed(2)}</p>
    <p>Thank you for your purchase!</p>
  `;

  return sendEmail({
    to: email,
    subject: `Payment Confirmed - ${orderNumber}`,
    html
  });
};

// Initialize on module load
initEmailService();

module.exports = {
  sendEmail,
  sendOrderConfirmation,
  sendOrderShipped,
  sendPaymentConfirmation
};


