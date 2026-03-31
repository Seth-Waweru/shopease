const { query } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const getCategories = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
       GROUP BY c.id ORDER BY c.sort_order, c.name`
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description, image_url, parent_id, is_active, sort_order } = req.body;

    const existing = await query('SELECT id FROM categories WHERE slug = $1', [slug]);
    if (existing.rows.length) throw new AppError('Slug already in use', 409);

    const { rows } = await query(
      `INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [name, slug, description, image_url, parent_id || null, is_active !== false, sort_order || 0]
    );
    res.status(201).json({ success: true, message: 'Category created', data: rows[0] });
  } catch (err) { next(err); }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, slug, description, image_url, parent_id, is_active, sort_order } = req.body;

    const { rows } = await query(
      `UPDATE categories SET
         name = COALESCE($1, name), slug = COALESCE($2, slug),
         description = COALESCE($3, description), image_url = COALESCE($4, image_url),
         parent_id = $5, is_active = COALESCE($6, is_active),
         sort_order = COALESCE($7, sort_order), updated_at = NOW()
       WHERE id = $8 RETURNING *`,
      [name, slug, description, image_url, parent_id || null, is_active, sort_order, id]
    );

    if (!rows.length) throw new AppError('Category not found', 404);
    res.json({ success: true, message: 'Category updated', data: rows[0] });
  } catch (err) { next(err); }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Unlink products first
    await query('UPDATE products SET category_id = NULL WHERE category_id = $1', [id]);
    await query('DELETE FROM categories WHERE id = $1', [id]);

    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { next(err); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
