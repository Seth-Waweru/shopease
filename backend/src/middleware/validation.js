const { validationResult, body, param, query } = require('express-validator');
const { AppError } = require('./errorHandler');

// ── Run validation and return errors ─────────────────────────
const validate = (validations) => async (req, res, next) => {
  for (const validation of validations) {
    const result = await validation.run(req);
    if (!result.isEmpty()) break;
  }
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map(e => `${e.path}: ${e.msg}`).join('; ');
    return next(new AppError(messages, 422));
  }
  next();
};

// ── Auth validators ───────────────────────────────────────────
const signupRules = [
  body('first_name').trim().notEmpty().withMessage('First name is required').isLength({ max: 100 }),
  body('last_name').trim().notEmpty().withMessage('Last name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/(?=.*[A-Z])(?=.*[0-9])/).withMessage('Password must contain a number and uppercase letter'),
  body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
];

const signinRules = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// ── Product validators ────────────────────────────────────────
const createProductRules = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 255 }),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock_quantity').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('compare_price').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Compare price must be positive'),
  body('category_id').optional({ nullable: true }).isUUID().withMessage('Invalid category ID'),
];

const updateProductRules = [
  param('id').isUUID().withMessage('Invalid product ID'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be positive'),
  body('stock_quantity').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative'),
];

// ── Order validators ──────────────────────────────────────────
const createOrderRules = [
  body('items').isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('items.*.product_id').isUUID().withMessage('Invalid product ID'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shipping_address').isObject().withMessage('Shipping address is required'),
  body('shipping_address.name').notEmpty().withMessage('Recipient name is required'),
  body('shipping_address.address').notEmpty().withMessage('Street address is required'),
  body('shipping_address.city').notEmpty().withMessage('City is required'),
];

// ── Payment validators ────────────────────────────────────────
const mpesaRules = [
  body('order_id').isUUID().withMessage('Valid order ID required'),
  body('phone').notEmpty().withMessage('Phone number required')
    .matches(/^(\+?254|0)[17]\d{8}$/).withMessage('Enter a valid Safaricom number (e.g. 0712345678)'),
];

// ── User validators ───────────────────────────────────────────
const updateProfileRules = [
  body('first_name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('last_name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('phone').optional().isMobilePhone(),
  body('bio').optional().isLength({ max: 500 }),
];

const changePasswordRules = [
  body('current_password').notEmpty().withMessage('Current password required'),
  body('new_password').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
];

// ── Cart validators ───────────────────────────────────────────
const addToCartRules = [
  body('product_id').isUUID().withMessage('Valid product ID required'),
  body('quantity').optional().isInt({ min: 1, max: 100 }).withMessage('Quantity must be 1–100'),
];

module.exports = {
  validate,
  signupRules,
  signinRules,
  createProductRules,
  updateProductRules,
  createOrderRules,
  mpesaRules,
  updateProfileRules,
  changePasswordRules,
  addToCartRules,
};
