const { query, transaction } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20, category, brand, search,
      min_price, max_price, sort = 'created_at', order = 'desc',
      featured, in_stock
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = ['p.is_active = TRUE'];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`(c.slug = $${params.length} OR c.id::TEXT = $${params.length})`);
    }
    if (brand) {
      params.push(brand);
      conditions.push(`p.brand ILIKE $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR p.brand ILIKE $${params.length})`);
    }
    if (min_price) { params.push(min_price); conditions.push(`p.price >= $${params.length}`); }
    if (max_price) { params.push(max_price); conditions.push(`p.price <= $${params.length}`); }
    if (featured === 'true') conditions.push('p.is_featured = TRUE');
    if (in_stock === 'true') conditions.push('p.stock_quantity > 0');

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSorts = { price: 'p.price', name: 'p.name', rating: 'p.rating_avg', created_at: 'p.created_at', popular: 'p.total_sold' };
    const sortField = allowedSorts[sort] || 'p.created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const [productsResult, countResult] = await Promise.all([
      query(
        `SELECT p.id, p.name, p.slug, p.short_description, p.sku, p.brand, p.price, p.compare_price,
                p.stock_quantity, p.images, p.tags, p.is_featured, p.rating_avg, p.rating_count,
                p.total_sold, p.created_at, c.name AS category_name, c.slug AS category_slug
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         ${whereClause}
         ORDER BY ${sortField} ${sortOrder}
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limit), offset]
      ),
      query(
        `SELECT COUNT(*) FROM products p LEFT JOIN categories c ON c.id = p.category_id ${whereClause}`,
        params
      )
    ]);

    const total = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: productsResult.rows,
      pagination: {
        total, page: parseInt(page), limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isUUID = /^[0-9a-f-]{36}$/.test(id);

    const { rows } = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              (SELECT json_agg(row_to_json(r.*)) FROM (
                SELECT rv.id, rv.rating, rv.title, rv.body, rv.created_at,
                       u.first_name, u.last_name, u.avatar_url
                FROM reviews rv
                JOIN users u ON u.id = rv.user_id
                WHERE rv.product_id = p.id AND rv.is_approved = TRUE
                ORDER BY rv.created_at DESC LIMIT 10
              ) r) AS reviews
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = TRUE AND (${isUUID ? 'p.id = $1' : 'p.slug = $1'})`,
      [id]
    );

    if (!rows.length) throw new AppError('Product not found', 404);

    const variants = await query(
      'SELECT * FROM product_variants WHERE product_id = $1 AND is_active = TRUE',
      [rows[0].id]
    );

    res.json({ success: true, data: { ...rows[0], variants: variants.rows } });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name, description, short_description, sku, category_id, brand, price,
      compare_price, cost_price, stock_quantity, weight, images, tags,
      is_active, is_featured, meta_title, meta_description, variants
    } = req.body;

    const slug = name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') + '-' + Date.now();

    const result = await transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO products (name, slug, description, short_description, sku, category_id, brand,
          price, compare_price, cost_price, stock_quantity, weight, images, tags, is_active, is_featured,
          meta_title, meta_description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         RETURNING *`,
        [name, slug, description, short_description, sku, category_id, brand,
         price, compare_price, cost_price, stock_quantity || 0, weight,
         JSON.stringify(images || []), tags, is_active !== false, is_featured || false,
         meta_title || name, meta_description]
      );

      const product = rows[0];

      if (variants && variants.length) {
        for (const v of variants) {
          await client.query(
            `INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, attributes)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [product.id, v.name, v.sku, v.price, v.stock_quantity || 0, JSON.stringify(v.attributes || {})]
          );
        }
      }

      return product;
    });

    res.status(201).json({ success: true, message: 'Product created', data: result });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { rows: existing } = await query('SELECT id FROM products WHERE id = $1', [id]);
    if (!existing.length) throw new AppError('Product not found', 404);

    const fields = [];
    const values = [];
    let idx = 1;

    const allowed = ['name','description','short_description','sku','category_id','brand','price',
                     'compare_price','cost_price','stock_quantity','weight','images','tags',
                     'is_active','is_featured','meta_title','meta_description'];

    for (const key of allowed) {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(key === 'images' ? JSON.stringify(updates[key]) : updates[key]);
      }
    }

    if (!fields.length) throw new AppError('No valid fields to update', 400);

    values.push(id);
    const { rows } = await query(
      `UPDATE products SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    res.json({ success: true, message: 'Product updated', data: rows[0] });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows } = await query('SELECT id FROM products WHERE id = $1', [id]);
    if (!rows.length) throw new AppError('Product not found', 404);

    // Soft delete
    await query('UPDATE products SET is_active = FALSE WHERE id = $1', [id]);

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const getFeaturedProducts = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.id, p.name, p.slug, p.price, p.compare_price, p.images,
              p.rating_avg, p.rating_count, p.brand, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = TRUE AND p.is_featured = TRUE
       ORDER BY p.created_at DESC LIMIT 12`
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

const getCategories = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
       WHERE c.is_active = TRUE
       GROUP BY c.id
       ORDER BY c.sort_order, c.name`
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getFeaturedProducts, getCategories };
