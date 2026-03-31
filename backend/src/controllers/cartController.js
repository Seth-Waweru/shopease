const { query, transaction } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const getCart = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT ci.id, ci.quantity, ci.added_at,
              p.id AS product_id, p.name, p.price, p.compare_price,
              p.images, p.stock_quantity, p.brand, p.slug,
              pv.id AS variant_id, pv.name AS variant_name, pv.attributes
       FROM carts c
       JOIN cart_items ci ON ci.cart_id = c.id
       JOIN products p ON p.id = ci.product_id
       LEFT JOIN product_variants pv ON pv.id = ci.variant_id
       WHERE c.user_id = $1 AND p.is_active = TRUE
       ORDER BY ci.added_at DESC`,
      [req.user.id]
    );

    const subtotal = rows.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + (subtotal > 5000 ? 0 : 200);

    res.json({
      success: true,
      data: {
        items: rows,
        subtotal,
        shipping: subtotal > 5000 ? 0 : 200,
        total,
        item_count: rows.reduce((sum, item) => sum + item.quantity, 0)
      }
    });
  } catch (err) { next(err); }
};

const addToCart = async (req, res, next) => {
  try {
    const { product_id, quantity = 1, variant_id } = req.body;

    const { rows: products } = await query(
      'SELECT id, stock_quantity FROM products WHERE id = $1 AND is_active = TRUE',
      [product_id]
    );
    if (!products.length) throw new AppError('Product not found', 404);
    if (products[0].stock_quantity < quantity) throw new AppError('Insufficient stock', 400);

    const { rows: carts } = await query('SELECT id FROM carts WHERE user_id = $1', [req.user.id]);
    if (!carts.length) throw new AppError('Cart not found', 404);

    await query(
      `INSERT INTO cart_items (cart_id, product_id, variant_id, quantity)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (cart_id, product_id, variant_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [carts[0].id, product_id, variant_id || null, quantity]
    );

    await query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [carts[0].id]);

    res.json({ success: true, message: 'Added to cart' });
  } catch (err) { next(err); }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (quantity < 1) {
      return removeFromCart({ ...req, params: { itemId } }, res, next);
    }

    const { rows } = await query(
      `UPDATE cart_items ci SET quantity = $1
       FROM carts c WHERE ci.cart_id = c.id AND ci.id = $2 AND c.user_id = $3
       RETURNING ci.*`,
      [quantity, itemId, req.user.id]
    );

    if (!rows.length) throw new AppError('Cart item not found', 404);
    res.json({ success: true, message: 'Cart updated', data: rows[0] });
  } catch (err) { next(err); }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    await query(
      `DELETE FROM cart_items ci USING carts c
       WHERE ci.cart_id = c.id AND ci.id = $1 AND c.user_id = $2`,
      [itemId, req.user.id]
    );

    res.json({ success: true, message: 'Item removed from cart' });
  } catch (err) { next(err); }
};

const clearCart = async (req, res, next) => {
  try {
    await query(
      `DELETE FROM cart_items WHERE cart_id = (SELECT id FROM carts WHERE user_id = $1)`,
      [req.user.id]
    );
    res.json({ success: true, message: 'Cart cleared' });
  } catch (err) { next(err); }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
