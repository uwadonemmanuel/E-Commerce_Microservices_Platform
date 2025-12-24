const axios = require('axios');

const validateProducts = async (items) => {
  try {
    const productServiceUrl = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001';
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      if (!item.productId || !item.quantity) {
        return { valid: false, error: 'Product ID and quantity required for all items' };
      }

      try {
        // Fetch product from product service
        const response = await axios.get(`${productServiceUrl}/${item.productId}`, {
          timeout: 5000
        });

        const product = response.data;

        if (!product.isActive) {
          return { valid: false, error: `Product ${product.name} is not available` };
        }

        if (product.stock < item.quantity) {
          return { valid: false, error: `Insufficient stock for ${product.name}. Available: ${product.stock}` };
        }

        validatedItems.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          sku: product.sku
        });

        subtotal += product.price * item.quantity;
      } catch (error) {
        if (error.response && error.response.status === 404) {
          return { valid: false, error: `Product ${item.productId} not found` };
        }
        return { valid: false, error: `Error validating product ${item.productId}: ${error.message}` };
      }
    }

    return { valid: true, validatedItems, subtotal };
  } catch (error) {
    return { valid: false, error: `Validation error: ${error.message}` };
  }
};

module.exports = { validateProducts };


