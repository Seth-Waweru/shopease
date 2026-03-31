const express = require('express');
const orderRouter = express.Router();
const cartRouter = express.Router();
const paymentRouter = express.Router();
const adminRouter = express.Router();

const orderCtrl = require('../controllers/orderController');
const cartCtrl = require('../controllers/cartController');
const payCtrl = require('../controllers/paymentController');
const adminCtrl = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// ==================== ORDERS ====================
/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Place a new order
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items, shipping_address]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product_id: { type: string, format: uuid }
 *                     quantity: { type: integer }
 *                     variant_id: { type: string, format: uuid }
 *               shipping_address:
 *                 type: object
 *                 properties:
 *                   name: { type: string }
 *                   phone: { type: string }
 *                   address: { type: string }
 *                   city: { type: string }
 *                   country: { type: string }
 *               coupon_code: { type: string }
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: Order placed
 *       400:
 *         description: Insufficient stock or invalid data
 */
orderRouter.post('/', authenticate, orderCtrl.createOrder);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: Get my orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Orders list
 */
orderRouter.get('/', authenticate, orderCtrl.getMyOrders);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Order details
 */
orderRouter.get('/:id', authenticate, orderCtrl.getOrder);

/**
 * @swagger
 * /api/orders/{id}/cancel:
 *   post:
 *     tags: [Orders]
 *     summary: Cancel an order
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason: { type: string }
 *     responses:
 *       200:
 *         description: Order cancelled
 */
orderRouter.post('/:id/cancel', authenticate, orderCtrl.cancelOrder);

// ==================== CART ====================
/**
 * @swagger
 * /api/cart:
 *   get:
 *     tags: [Cart]
 *     summary: Get current user's cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart contents with totals
 */
cartRouter.get('/', authenticate, cartCtrl.getCart);

/**
 * @swagger
 * /api/cart:
 *   post:
 *     tags: [Cart]
 *     summary: Add item to cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id]
 *             properties:
 *               product_id: { type: string, format: uuid }
 *               quantity: { type: integer, default: 1 }
 *               variant_id: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Added to cart
 */
cartRouter.post('/', authenticate, cartCtrl.addToCart);

/**
 * @swagger
 * /api/cart/{itemId}:
 *   put:
 *     tags: [Cart]
 *     summary: Update cart item quantity
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity: { type: integer }
 *     responses:
 *       200:
 *         description: Cart updated
 */
cartRouter.put('/:itemId', authenticate, cartCtrl.updateCartItem);

/**
 * @swagger
 * /api/cart/{itemId}:
 *   delete:
 *     tags: [Cart]
 *     summary: Remove item from cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Item removed
 */
cartRouter.delete('/:itemId', authenticate, cartCtrl.removeFromCart);
cartRouter.delete('/', authenticate, cartCtrl.clearCart);

// ==================== PAYMENTS ====================
/**
 * @swagger
 * /api/payments/mpesa/stk-push:
 *   post:
 *     tags: [Payments]
 *     summary: Initiate M-Pesa STK Push payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [order_id, phone]
 *             properties:
 *               order_id: { type: string, format: uuid }
 *               phone: { type: string, example: '0712345678' }
 *     responses:
 *       200:
 *         description: STK Push sent to phone
 *       400:
 *         description: M-Pesa request failed
 */
paymentRouter.post('/mpesa/stk-push', authenticate, payCtrl.stkPush);

/**
 * @swagger
 * /api/payments/mpesa/callback:
 *   post:
 *     tags: [Payments]
 *     summary: M-Pesa payment callback (called by Safaricom)
 *     description: This endpoint is called by Safaricom Daraja API. Do not call directly.
 *     responses:
 *       200:
 *         description: Callback processed
 */
paymentRouter.post('/mpesa/callback', payCtrl.mpesaCallback);

/**
 * @swagger
 * /api/payments/status/{order_id}:
 *   get:
 *     tags: [Payments]
 *     summary: Check payment status for an order
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Payment status
 */
paymentRouter.get('/status/:order_id', authenticate, payCtrl.checkPaymentStatus);

// ==================== ADMIN ====================
const adminAuth = [authenticate, authorize('admin')];

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     tags: [Admin]
 *     summary: Get admin dashboard analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data including sales, orders, users, and charts
 */
adminRouter.get('/dashboard', ...adminAuth, adminCtrl.getDashboard);

/**
 * @swagger
 * /api/admin/sales-report:
 *   get:
 *     tags: [Admin]
 *     summary: Get sales report for a period
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: end_date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: group_by
 *         schema: { type: string, enum: [hour, day, week, month, year] }
 *     responses:
 *       200:
 *         description: Sales report data
 */
adminRouter.get('/sales-report', ...adminAuth, adminCtrl.getSalesReport);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: List all users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [admin, customer] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, pending, suspended, banned] }
 *     responses:
 *       200:
 *         description: Users list
 */
adminRouter.get('/users', ...adminAuth, adminCtrl.getUsers);
adminRouter.get('/users/:id', ...adminAuth, adminCtrl.getUserById);
adminRouter.post('/users', ...adminAuth, adminCtrl.createUser);
adminRouter.patch('/users/:id/status', ...adminAuth, adminCtrl.updateUserStatus);
adminRouter.delete('/users/:id', ...adminAuth, adminCtrl.deleteUser);

/**
 * @swagger
 * /api/admin/orders:
 *   get:
 *     tags: [Admin]
 *     summary: Get all orders (admin view)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All orders
 */
adminRouter.get('/orders', ...adminAuth, adminCtrl.getAllOrders);
adminRouter.patch('/orders/:id/status', ...adminAuth, adminCtrl.updateOrderStatus);
adminRouter.get('/product-analytics', ...adminAuth, adminCtrl.getProductAnalytics);

// Category management
const catCtrl = require('../controllers/categoryController');
/**
 * @swagger
 * /api/admin/categories:
 *   get:
 *     tags: [Admin]
 *     summary: List all categories (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categories with product counts
 */
adminRouter.get('/categories', ...adminAuth, catCtrl.getCategories);
/**
 * @swagger
 * /api/admin/categories:
 *   post:
 *     tags: [Admin]
 *     summary: Create a new category
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, slug]
 *             properties:
 *               name: { type: string }
 *               slug: { type: string }
 *               description: { type: string }
 *               is_active: { type: boolean }
 *               sort_order: { type: integer }
 *     responses:
 *       201:
 *         description: Category created
 */
adminRouter.post('/categories', ...adminAuth, catCtrl.createCategory);
adminRouter.put('/categories/:id', ...adminAuth, catCtrl.updateCategory);
adminRouter.delete('/categories/:id', ...adminAuth, catCtrl.deleteCategory);

module.exports = { orderRouter, cartRouter, paymentRouter, adminRouter };
