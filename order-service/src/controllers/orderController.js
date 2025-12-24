const Order = require('../models/Order');
const { publishEvent } = require('../events/eventPublisher');
const { validateProducts } = require('../utils/productValidator');

// Create order
const createOrder = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items required' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ error: 'Shipping address required' });
    }

    // Validate products and calculate totals
    const validationResult = await validateProducts(items);
    if (!validationResult.valid) {
      return res.status(400).json({ error: validationResult.error });
    }

    const { subtotal, validatedItems } = validationResult;

    // Calculate totals
    const tax = subtotal * 0.1; // 10% tax (configurable)
    const shipping = shippingAddress.country === 'USA' ? 0 : 10; // Free shipping in USA
    const totalAmount = subtotal + tax + shipping;

    const order = new Order({
      userId,
      items: validatedItems,
      subtotal,
      tax,
      shipping,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || 'stripe',
      status: 'pending'
    });

    await order.save();

    // Publish event
    await publishEvent('order.created', {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      userId: order.userId,
      totalAmount: order.totalAmount,
      items: order.items
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get orders
const getOrders = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.userId;
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (userId) filter.userId = userId;
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 })
      .select('-__v');

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get single order
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers['x-user-id'];

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user owns the order
    if (userId && order.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid order ID' });
    }
    res.status(500).json({ error: error.message });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, trackingNumber, notes } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status required' });
    }

    const validStatuses = ['pending', 'confirmed', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updateData = { status, updatedAt: Date.now() };
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (notes) updateData.notes = notes;

    const order = await Order.findByIdAndUpdate(id, updateData, { new: true });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Publish event
    await publishEvent('order.status.updated', {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      status: order.status,
      userId: order.userId
    });

    res.json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers['x-user-id'];

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user owns the order
    if (userId && order.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Only allow cancellation if order is pending or confirmed
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ error: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    order.updatedAt = Date.now();
    await order.save();

    // Publish event
    await publishEvent('order.cancelled', {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      userId: order.userId
    });

    res.json(order);
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder
};


