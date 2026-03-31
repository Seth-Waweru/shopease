const { query, transaction } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const createOrder = async (req, res, next) => {
  try {
    const { items, shipping_address, billing_address, notes, coupon_code } = req.body;
    const userId = req.user.id;

    if (!items || !items.length) throw new AppError('Order must have at least one item', 400);

    const result = await transaction(async (client) => {
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        const { rows } = await client.query(
          'SELECT id, name, sku, price, stock_quantity FROM products WHERE id = $1 AND is_active = TRUE',
          [item.product_id]
        );

        if (!rows.length) throw new AppError(`Product ${item.product_id} not found`, 404);
        const product = rows[0];

        if (product.stock_quantity < item.quantity) {
          throw new AppError(`Insufficient stock for ${product.name}`, 400);
        }

        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;

        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          product_sku: product.sku,
          quantity: item.quantity,
          unit_price: product.price,
          total_price: itemTotal,
          variant_id: item.variant_id || null
        });
      }

      let discountAmount = 0;
      if (coupon_code) {
        const { rows: coupons } = await client.query(
          `SELECT * FROM coupons WHERE code = $1 AND is_active = TRUE
           AND (expires_at IS NULL OR expires_at > NOW())
           AND (max_uses IS NULL OR used_count < max_uses)`,
          [coupon_code.toUpperCase()]
        );

        if (coupons.length && subtotal >= coupons[0].min_order_amount) {
          const coupon = coupons[0];
          discountAmount = coupon.discount_type === 'percentage'
            ? (subtotal * coupon.discount_value / 100)
            : coupon.discount_value;

          await client.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [coupon.id]);
        }
      }

      const shippingAmount = subtotal > 5000 ? 0 : 200;
      const totalAmount = subtotal - discountAmount + shippingAmount;
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      const now = new Date();

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (order_number, user_id, status, subtotal, discount_amount, shipping_amount, total_amount,
                             shipping_address, billing_address, notes, created_at, updated_at)
         VALUES ($1,$2,'pending',$3,$4,$5,$6,$7,$8,$9,$10,$10)
         RETURNING *`,
        [orderNumber, userId, subtotal, discountAmount, shippingAmount, totalAmount,
         JSON.stringify(shipping_address), JSON.stringify(billing_address), notes, now]
      );

      const order = orderRows[0];

      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (order_id, order_created_at, product_id, variant_id, product_name, product_sku, quantity, unit_price, total_price)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [order.id, now, item.product_id, item.variant_id, item.product_name, item.product_sku, item.quantity, item.unit_price, item.total_price]
        );
      }

      // Clear cart
      await client.query(
        `DELETE FROM cart_items WHERE cart_id = (SELECT id FROM carts WHERE user_id = $1)`,
        [userId]
      );

      return order;
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: result
    });
  } catch (err) {
    next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const [orders, count] = await Promise.all([
      query(
        `SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
                json_agg(json_build_object(
                  'product_name', oi.product_name, 'quantity', oi.quantity,
                  'unit_price', oi.unit_price, 'total_price', oi.total_price
                )) AS items
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.id
         WHERE o.user_id = $1
         GROUP BY o.id, o.order_number, o.status, o.total_amount, o.created_at
         ORDER BY o.created_at DESC
         LIMIT $2 OFFSET $3`,
        [req.user.id, parseInt(limit), offset]
      ),
      query('SELECT COUNT(*) FROM orders WHERE user_id = $1', [req.user.id])
    ]);

    res.json({
      success: true,
      data: orders.rows,
      pagination: {
        total: parseInt(count.rows[0].count),
        page: parseInt(page), limit: parseInt(limit),
        pages: Math.ceil(parseInt(count.rows[0].count) / parseInt(limit))
      }
    });
  } catch (err) { next(err); }
};

const getOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT o.*, json_agg(json_build_object(
        'id', oi.id, 'product_id', oi.product_id, 'product_name', oi.product_name,
        'quantity', oi.quantity, 'unit_price', oi.unit_price, 'total_price', oi.total_price
      )) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = $1 ${req.user.role !== 'admin' ? 'AND o.user_id = $2' : ''}
       GROUP BY o.id`,
      req.user.role !== 'admin' ? [id, req.user.id] : [id]
    );

    if (!rows.length) throw new AppError('Order not found', 404);
    res.json({ success: true, data: rows[0] });
  } catch (err) { next(err); }
};

const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const { rows } = await query(
      'SELECT id, status, user_id FROM orders WHERE id = $1',
      [id]
    );

    if (!rows.length) throw new AppError('Order not found', 404);
    if (req.user.role !== 'admin' && rows[0].user_id !== req.user.id) {
      throw new AppError('Unauthorized', 403);
    }
    if (!['pending', 'confirmed'].includes(rows[0].status)) {
      throw new AppError('Order cannot be cancelled at this stage', 400);
    }

    await query(
      `UPDATE orders SET status = 'cancelled', cancelled_at = NOW(), cancellation_reason = $1 WHERE id = $2`,
      [reason, id]
    );

    res.json({ success: true, message: 'Order cancelled' });
  } catch (err) { next(err); }
};

module.exports = { createOrder, getMyOrders, getOrder, cancelOrder };
