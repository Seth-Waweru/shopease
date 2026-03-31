const { query } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const getDashboard = async (req, res, next) => {
  try {
    const [summary, recentOrders, topProducts, userGrowth, salesChart] = await Promise.all([
      query('SELECT get_dashboard_summary() AS summary'),

      query(
        `SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
                u.first_name, u.last_name, u.email
         FROM orders o
         JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC LIMIT 10`
      ),

      query(`SELECT * FROM get_top_products(5, NOW() - INTERVAL '30 days', NOW())`),

      query(
        `SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS date, COUNT(*) AS count
         FROM users WHERE role = 'customer' AND created_at >= NOW() - INTERVAL '30 days'
         GROUP BY 1 ORDER BY 1`
      ),

      query(
        `SELECT * FROM get_sales_report(NOW() - INTERVAL '30 days', NOW(), 'day')
         ORDER BY period`
      )
    ]);

    res.json({
      success: true,
      data: {
        summary: summary.rows[0].summary,
        recent_orders: recentOrders.rows,
        top_products: topProducts.rows,
        user_growth: userGrowth.rows,
        sales_chart: salesChart.rows
      }
    });
  } catch (err) { next(err); }
};

const getSalesReport = async (req, res, next) => {
  try {
    const { start_date, end_date, group_by = 'day' } = req.query;
    const start = start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const end = end_date || new Date().toISOString();

    const { rows } = await query(
      'SELECT * FROM get_sales_report($1, $2, $3)',
      [start, end, group_by]
    );

    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, role, status } = req.query;
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(u.first_name ILIKE $${params.length} OR u.last_name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
    }
    if (role) { params.push(role); conditions.push(`u.role = $${params.length}`); }
    if (status) { params.push(status); conditions.push(`u.status = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [users, count] = await Promise.all([
      query(
        `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.status,
                u.email_verified, u.last_login, u.created_at,
                COUNT(o.id) AS order_count, COALESCE(SUM(o.total_amount), 0) AS total_spent
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id AND o.status NOT IN ('cancelled','refunded')
         ${where}
         GROUP BY u.id
         ORDER BY u.created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limit), offset]
      ),
      query(`SELECT COUNT(*) FROM users u ${where}`, params)
    ]);

    res.json({
      success: true,
      data: users.rows,
      pagination: {
        total: parseInt(count.rows[0].count),
        page: parseInt(page), limit: parseInt(limit),
        pages: Math.ceil(parseInt(count.rows[0].count) / parseInt(limit))
      }
    });
  } catch (err) { next(err); }
};

const getUserById = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.*, up.*,
              json_agg(json_build_object(
                'id', o.id, 'order_number', o.order_number, 'status', o.status,
                'total_amount', o.total_amount, 'created_at', o.created_at
              ) ORDER BY o.created_at DESC) FILTER (WHERE o.id IS NOT NULL) AS orders
       FROM users u
       LEFT JOIN user_profiles up ON up.user_id = u.id
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.id = $1
       GROUP BY u.id, up.id`,
      [req.params.id]
    );

    if (!rows.length) throw new AppError('User not found', 404);
    const { password_hash, ...user } = rows[0];
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'suspended', 'banned', 'pending'].includes(status)) {
      throw new AppError('Invalid status', 400);
    }

    const { rows } = await query(
      'UPDATE users SET status = $1 WHERE id = $2 AND role != $3 RETURNING id, email, status',
      [status, id, 'admin']
    );

    if (!rows.length) throw new AppError('User not found or cannot modify admin', 404);
    res.json({ success: true, message: `User ${status}`, data: rows[0] });
  } catch (err) { next(err); }
};

const createUser = async (req, res, next) => {
  try {
    const bcrypt = require('bcryptjs');
    const { first_name, last_name, email, password, phone, role = 'customer' } = req.body;

    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length) throw new AppError('Email already exists', 409);

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await query(
      `INSERT INTO users (first_name, last_name, email, phone, password_hash, role, status, email_verified)
       VALUES ($1,$2,$3,$4,$5,$6,'active',TRUE) RETURNING id, first_name, last_name, email, role`,
      [first_name, last_name, email.toLowerCase(), phone, hash, role]
    );

    await query('INSERT INTO user_profiles (user_id) VALUES ($1)', [rows[0].id]);
    await query('INSERT INTO carts (user_id) VALUES ($1)', [rows[0].id]);

    res.status(201).json({ success: true, message: 'User created', data: rows[0] });
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows } = await query('SELECT id, role FROM users WHERE id = $1', [id]);
    if (!rows.length) throw new AppError('User not found', 404);
    if (rows[0].role === 'admin') throw new AppError('Cannot delete admin user', 403);

    await query('UPDATE users SET status = $1 WHERE id = $2', ['banned', id]);
    res.json({ success: true, message: 'User removed from system' });
  } catch (err) { next(err); }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (status) { params.push(status); conditions.push(`o.status = $${params.length}`); }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(o.order_number ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [orders, count] = await Promise.all([
      query(
        `SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
                u.first_name, u.last_name, u.email, u.phone
         FROM orders o
         JOIN users u ON u.id = o.user_id
         ${where}
         ORDER BY o.created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limit), offset]
      ),
      query(`SELECT COUNT(*) FROM orders o JOIN users u ON u.id = o.user_id ${where}`, params)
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

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const { rows } = await query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, order_number, status',
      [status, id]
    );

    if (!rows.length) throw new AppError('Order not found', 404);
    res.json({ success: true, message: 'Order status updated', data: rows[0] });
  } catch (err) { next(err); }
};

const getProductAnalytics = async (req, res, next) => {
  try {
    const [categoryStats, topSelling, lowStock] = await Promise.all([
      query(
        `SELECT c.name, c.slug, COUNT(p.id) AS product_count,
                SUM(p.total_sold) AS total_sold,
                AVG(p.price) AS avg_price
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
         GROUP BY c.id, c.name, c.slug ORDER BY total_sold DESC NULLS LAST`
      ),
      query('SELECT * FROM get_top_products(10)'),
      query(
        `SELECT id, name, brand, stock_quantity, low_stock_threshold, price
         FROM products WHERE stock_quantity <= low_stock_threshold AND is_active = TRUE
         ORDER BY stock_quantity ASC LIMIT 20`
      )
    ]);

    res.json({
      success: true,
      data: {
        category_stats: categoryStats.rows,
        top_selling: topSelling.rows,
        low_stock: lowStock.rows
      }
    });
  } catch (err) { next(err); }
};

module.exports = {
  getDashboard, getSalesReport, getUsers, getUserById,
  updateUserStatus, createUser, deleteUser, getAllOrders,
  updateOrderStatus, getProductAnalytics
};
