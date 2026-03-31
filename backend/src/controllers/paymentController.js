const https = require('https');
const { query, transaction } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const getMpesaToken = async () => {
  const consumer_key = process.env.MPESA_CONSUMER_KEY;
  const consumer_secret = process.env.MPESA_CONSUMER_SECRET;
  const auth = Buffer.from(`${consumer_key}:${consumer_secret}`).toString('base64');

  const env = process.env.MPESA_ENV === 'production' ? 'api' : 'sandbox';

  return new Promise((resolve, reject) => {
    const options = {
      hostname: `${env}.safaricom.co.ke`,
      path: '/oauth/v1/generate?grant_type=client_credentials',
      method: 'GET',
      headers: { Authorization: `Basic ${auth}` }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(parsed.access_token);
        } catch (e) {
          reject(new Error('Failed to parse M-Pesa token'));
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
};

const stkPush = async (req, res, next) => {
  try {
    const { order_id, phone } = req.body;

    const { rows: orders } = await query(
      'SELECT id, order_number, total_amount, user_id, created_at FROM orders WHERE id = $1',
      [order_id]
    );

    if (!orders.length) throw new AppError('Order not found', 404);
    if (orders[0].user_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Unauthorized', 403);
    }

    const order = orders[0];
    const formattedPhone = phone.replace(/^\+/, '').replace(/^0/, '254');
    const env = process.env.MPESA_ENV === 'production' ? 'api' : 'sandbox';
    const shortcode = process.env.MPESA_SHORTCODE || '174379';
    const passkey = process.env.MPESA_PASSKEY || 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919';

    const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0, 14);
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
    const amount = Math.ceil(order.total_amount);

    const token = await getMpesaToken();

    const payload = JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: formattedPhone,
      PartyB: shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: `${process.env.MPESA_CALLBACK_URL || 'https://shopease.com/api/payments/mpesa/callback'}`,
      AccountReference: order.order_number,
      TransactionDesc: `ShopEase Order ${order.order_number}`
    });

    const stkResponse = await new Promise((resolve, reject) => {
      const options = {
        hostname: `${env}.safaricom.co.ke`,
        path: '/mpesa/stkpush/v1/processrequest',
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': payload.length
        }
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try { resolve(JSON.parse(data)); }
          catch (e) { reject(new Error('Failed to parse STK response')); }
        });
      });
      req.on('error', reject);
      req.write(payload);
      req.end();
    });

    if (stkResponse.ResponseCode !== '0') {
      throw new AppError(stkResponse.errorMessage || 'M-Pesa request failed', 400);
    }

    // Record payment intent
    await query(
      `INSERT INTO payments (order_id, order_created_at, method, status, amount, currency, transaction_id, mpesa_phone, gateway_response)
       VALUES ($1, $2, 'mpesa', 'pending', $3, 'KES', $4, $5, $6)`,
      [order.id, order.created_at, amount, stkResponse.CheckoutRequestID, formattedPhone, JSON.stringify(stkResponse)]
    );

    res.json({
      success: true,
      message: 'STK push sent. Enter your M-Pesa PIN to complete payment.',
      data: {
        checkout_request_id: stkResponse.CheckoutRequestID,
        merchant_request_id: stkResponse.MerchantRequestID
      }
    });
  } catch (err) {
    next(err);
  }
};

const mpesaCallback = async (req, res, next) => {
  try {
    const { Body } = req.body;
    const result = Body?.stkCallback;

    if (!result) {
      return res.json({ ResultCode: 1, ResultDesc: 'Invalid callback' });
    }

    const checkoutRequestId = result.CheckoutRequestID;
    const resultCode = result.ResultCode;

    const { rows: payments } = await query(
      'SELECT * FROM payments WHERE transaction_id = $1',
      [checkoutRequestId]
    );

    if (!payments.length) {
      return res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    const payment = payments[0];

    if (resultCode === 0) {
      const items = result.CallbackMetadata?.Item || [];
      const getMeta = (name) => items.find(i => i.Name === name)?.Value;

      const mpesaReceipt = getMeta('MpesaReceiptNumber');
      const amount = getMeta('Amount');
      const phone = getMeta('PhoneNumber');

      await transaction(async (client) => {
        await client.query(
          `UPDATE payments SET status = 'completed', mpesa_receipt_number = $1,
           mpesa_phone = $2, paid_at = NOW(), gateway_response = $3 WHERE id = $4`,
          [mpesaReceipt, phone?.toString(), JSON.stringify(result), payment.id]
        );

        await client.query(
          `UPDATE orders SET status = 'confirmed' WHERE id = $1`,
          [payment.order_id]
        );
      });
    } else {
      await query(
        `UPDATE payments SET status = 'failed', gateway_response = $1 WHERE id = $2`,
        [JSON.stringify(result), payment.id]
      );
    }

    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (err) {
    console.error('M-Pesa callback error:', err);
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
};

const checkPaymentStatus = async (req, res, next) => {
  try {
    const { order_id } = req.params;

    const { rows } = await query(
      `SELECT p.status, p.mpesa_receipt_number, p.paid_at, p.method
       FROM payments p
       WHERE p.order_id = $1
       ORDER BY p.created_at DESC LIMIT 1`,
      [order_id]
    );

    if (!rows.length) {
      return res.json({ success: true, data: { status: 'not_initiated' } });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) { next(err); }
};

module.exports = { stkPush, mpesaCallback, checkPaymentStatus };
