const { query } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const getWishlist = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT w.id, w.added_at,
              p.id AS product_id, p.name, p.slug, p.price, p.compare_price,
              p.images, p.brand, p.stock_quantity, p.rating_avg, p.rating_count,
              c.name AS category_name, c.slug AS category_slug
       FROM wishlists w
       JOIN products p ON p.id = w.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = $1 AND p.is_active = TRUE
       ORDER BY w.added_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

const addToWishlist = async (req, res, next) => {
  try {
    const { product_id } = req.body;

    const { rows: product } = await query(
      'SELECT id FROM products WHERE id = $1 AND is_active = TRUE',
      [product_id]
    );
    if (!product.length) throw new AppError('Product not found', 404);

    await query(
      'INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, product_id]
    );

    res.json({ success: true, message: 'Added to wishlist' });
  } catch (err) { next(err); }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    await query(
      'DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2',
      [req.user.id, productId]
    );
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (err) { next(err); }
};

const checkWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rows } = await query(
      'SELECT id FROM wishlists WHERE user_id = $1 AND product_id = $2',
      [req.user.id, productId]
    );
    res.json({ success: true, data: { wishlisted: rows.length > 0 } });
  } catch (err) { next(err); }
};

const moveToCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const { rows: cart } = await query(
      'SELECT id FROM carts WHERE user_id = $1',
      [req.user.id]
    );
    if (!cart.length) throw new AppError('Cart not found', 404);

    await query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES ($1, $2, 1)
       ON CONFLICT (cart_id, product_id, variant_id) DO UPDATE SET quantity = cart_items.quantity + 1`,
      [cart[0].id, productId]
    );

    await query(
      'DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2',
      [req.user.id, productId]
    );

    res.json({ success: true, message: 'Moved to cart' });
  } catch (err) { next(err); }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist, checkWishlist, moveToCart };
