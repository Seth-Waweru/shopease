const { query } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const createReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, title, body } = req.body;

    if (!rating || rating < 1 || rating > 5) throw new AppError('Rating must be between 1 and 5', 400);

    // Check product exists
    const { rows: product } = await query(
      'SELECT id FROM products WHERE id = $1 AND is_active = TRUE', [productId]
    );
    if (!product.length) throw new AppError('Product not found', 404);

    // Check if user purchased this product (verified purchase)
    const { rows: purchase } = await query(
      `SELECT oi.id FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE oi.product_id = $1 AND o.user_id = $2 AND o.status = 'delivered'
       LIMIT 1`,
      [productId, req.user.id]
    );
    const isVerifiedPurchase = purchase.length > 0;

    const { rows } = await query(
      `INSERT INTO reviews (product_id, user_id, rating, title, body, is_verified_purchase)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (product_id, user_id) DO UPDATE
         SET rating = EXCLUDED.rating, title = EXCLUDED.title,
             body = EXCLUDED.body, updated_at = NOW()
       RETURNING *`,
      [productId, req.user.id, rating, title, body, isVerifiedPurchase]
    );

    res.status(201).json({ success: true, message: 'Review submitted', data: rows[0] });
  } catch (err) { next(err); }
};

const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sort = 'recent' } = req.query;
    const offset = (page - 1) * limit;

    const sortMap = {
      recent: 'rv.created_at DESC',
      helpful: 'rv.helpful_votes DESC',
      highest: 'rv.rating DESC',
      lowest: 'rv.rating ASC',
    };
    const orderBy = sortMap[sort] || 'rv.created_at DESC';

    const [reviews, count, summary] = await Promise.all([
      query(
        `SELECT rv.id, rv.rating, rv.title, rv.body, rv.is_verified_purchase,
                rv.helpful_votes, rv.created_at,
                u.first_name, u.last_name, u.avatar_url
         FROM reviews rv
         JOIN users u ON u.id = rv.user_id
         WHERE rv.product_id = $1 AND rv.is_approved = TRUE
         ORDER BY ${orderBy}
         LIMIT $2 OFFSET $3`,
        [productId, parseInt(limit), offset]
      ),
      query('SELECT COUNT(*) FROM reviews WHERE product_id = $1 AND is_approved = TRUE', [productId]),
      query(
        `SELECT
           AVG(rating)::DECIMAL(3,2) AS avg_rating,
           COUNT(*) AS total,
           COUNT(*) FILTER (WHERE rating = 5) AS five_star,
           COUNT(*) FILTER (WHERE rating = 4) AS four_star,
           COUNT(*) FILTER (WHERE rating = 3) AS three_star,
           COUNT(*) FILTER (WHERE rating = 2) AS two_star,
           COUNT(*) FILTER (WHERE rating = 1) AS one_star
         FROM reviews WHERE product_id = $1 AND is_approved = TRUE`,
        [productId]
      )
    ]);

    res.json({
      success: true,
      data: reviews.rows,
      summary: summary.rows[0],
      pagination: {
        total: parseInt(count.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(parseInt(count.rows[0].count) / parseInt(limit))
      }
    });
  } catch (err) { next(err); }
};

const markHelpful = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    await query(
      'UPDATE reviews SET helpful_votes = helpful_votes + 1 WHERE id = $1',
      [reviewId]
    );
    res.json({ success: true, message: 'Marked as helpful' });
  } catch (err) { next(err); }
};

module.exports = { createReview, getProductReviews, markHelpful };
