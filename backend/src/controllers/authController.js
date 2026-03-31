const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, transaction } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const generateTokens = (userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
  return { token, refreshToken };
};

const signup = async (req, res, next) => {
  try {
    const { first_name, last_name, email, password, phone } = req.body;

    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length) {
      throw new AppError('Email already registered', 409);
    }

    const password_hash = await bcrypt.hash(password, 12);

    const result = await transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO users (first_name, last_name, email, phone, password_hash, role, status, email_verified)
         VALUES ($1, $2, $3, $4, $5, 'customer', 'active', TRUE)
         RETURNING id, first_name, last_name, email, role, status, created_at`,
        [first_name, last_name, email.toLowerCase(), phone, password_hash]
      );
      const user = rows[0];

      await client.query(
        `INSERT INTO user_profiles (user_id, country) VALUES ($1, 'Kenya')`,
        [user.id]
      );

      await client.query(
        `INSERT INTO carts (user_id) VALUES ($1)`,
        [user.id]
      );

      return user;
    });

    const { token, refreshToken } = generateTokens(result.id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { user: result, token, refreshToken },
    });
  } catch (err) {
    next(err);
  }
};

const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { rows } = await query(
      `SELECT u.*, up.address_line1, up.city, up.country
       FROM users u
       LEFT JOIN user_profiles up ON up.user_id = u.id
       WHERE u.email = $1`,
      [email.toLowerCase()]
    );

    if (!rows.length) throw new AppError('Invalid email or password', 401);

    const user = rows[0];

    if (user.status === 'banned') throw new AppError('Account has been banned', 403);
    if (user.status === 'suspended') throw new AppError('Account is suspended. Contact support.', 403);

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) throw new AppError('Invalid email or password', 401);

    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const { token, refreshToken } = generateTokens(user.id);

    const { password_hash, ...safeUser } = user;

    res.json({
      success: true,
      message: 'Signed in successfully',
      data: { user: safeUser, token, refreshToken },
    });
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: rt } = req.body;
    if (!rt) throw new AppError('Refresh token required', 400);

    const decoded = jwt.verify(rt, process.env.JWT_REFRESH_SECRET);

    const { rows } = await query(
      'SELECT id, email, role, status FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (!rows.length) throw new AppError('User not found', 404);
    if (rows[0].status === 'banned') throw new AppError('Account banned', 403);

    const tokens = generateTokens(rows[0].id);

    res.json({ success: true, data: tokens });
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return next(new AppError('Invalid refresh token', 401));
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.status, u.avatar_url,
              u.email_verified, u.last_login, u.created_at,
              up.bio, up.date_of_birth, up.gender, up.address_line1, up.address_line2,
              up.city, up.state, up.country, up.postal_code
       FROM users u
       LEFT JOIN user_profiles up ON up.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (!rows.length) throw new AppError('User not found', 404);

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const {
      first_name, last_name, phone, bio, date_of_birth, gender,
      address_line1, address_line2, city, state, country, postal_code
    } = req.body;

    await transaction(async (client) => {
      await client.query(
        `UPDATE users SET first_name = COALESCE($1, first_name),
                          last_name = COALESCE($2, last_name),
                          phone = COALESCE($3, phone)
         WHERE id = $4`,
        [first_name, last_name, phone, req.user.id]
      );

      await client.query(
        `UPDATE user_profiles SET
           bio = COALESCE($1, bio), date_of_birth = COALESCE($2, date_of_birth),
           gender = COALESCE($3, gender), address_line1 = COALESCE($4, address_line1),
           address_line2 = COALESCE($5, address_line2), city = COALESCE($6, city),
           state = COALESCE($7, state), country = COALESCE($8, country),
           postal_code = COALESCE($9, postal_code)
         WHERE user_id = $10`,
        [bio, date_of_birth, gender, address_line1, address_line2, city, state, country, postal_code, req.user.id]
      );
    });

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const valid = await bcrypt.compare(current_password, rows[0].password_hash);
    if (!valid) throw new AppError('Current password is incorrect', 400);

    const hash = await bcrypt.hash(new_password, 12);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, signin, refreshToken, getMe, updateProfile, changePassword };
