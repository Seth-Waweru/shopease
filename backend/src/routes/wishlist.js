const express = require('express');
const wishlistRouter = express.Router();
const reviewRouter = express.Router();

const wishCtrl = require('../controllers/wishlistController');
const reviewCtrl = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

// ── WISHLIST ROUTES ───────────────────────────────────────────

/**
 * @swagger
 * /api/wishlist:
 *   get:
 *     tags: [Wishlist]
 *     summary: Get user's wishlist
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wishlist items
 */
wishlistRouter.get('/', authenticate, wishCtrl.getWishlist);

/**
 * @swagger
 * /api/wishlist:
 *   post:
 *     tags: [Wishlist]
 *     summary: Add product to wishlist
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id]
 *             properties:
 *               product_id: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Added to wishlist
 */
wishlistRouter.post('/', authenticate, wishCtrl.addToWishlist);

/**
 * @swagger
 * /api/wishlist/{productId}:
 *   delete:
 *     tags: [Wishlist]
 *     summary: Remove product from wishlist
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Removed from wishlist
 */
wishlistRouter.delete('/:productId', authenticate, wishCtrl.removeFromWishlist);

/**
 * @swagger
 * /api/wishlist/{productId}/check:
 *   get:
 *     tags: [Wishlist]
 *     summary: Check if product is in wishlist
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Wishlist status
 */
wishlistRouter.get('/:productId/check', authenticate, wishCtrl.checkWishlist);

/**
 * @swagger
 * /api/wishlist/{productId}/move-to-cart:
 *   post:
 *     tags: [Wishlist]
 *     summary: Move wishlist item to cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Moved to cart
 */
wishlistRouter.post('/:productId/move-to-cart', authenticate, wishCtrl.moveToCart);

// ── REVIEW ROUTES ─────────────────────────────────────────────

/**
 * @swagger
 * /api/products/{productId}/reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: Get reviews for a product
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [recent, helpful, highest, lowest] }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Product reviews with summary statistics
 */
reviewRouter.get('/:productId/reviews', reviewCtrl.getProductReviews);

/**
 * @swagger
 * /api/products/{productId}/reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Submit a review for a product
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [rating]
 *             properties:
 *               rating: { type: integer, minimum: 1, maximum: 5 }
 *               title: { type: string }
 *               body: { type: string }
 *     responses:
 *       201:
 *         description: Review submitted
 */
reviewRouter.post('/:productId/reviews', authenticate, reviewCtrl.createReview);

/**
 * @swagger
 * /api/products/reviews/{reviewId}/helpful:
 *   post:
 *     tags: [Reviews]
 *     summary: Mark a review as helpful
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Marked helpful
 */
reviewRouter.post('/reviews/:reviewId/helpful', authenticate, reviewCtrl.markHelpful);

module.exports = { wishlistRouter, reviewRouter };
