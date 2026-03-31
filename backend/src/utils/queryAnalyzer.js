/**
 * ShopEase Query Performance Analyzer
 * Uses PostgreSQL EXPLAIN ANALYZE to benchmark key queries
 * Usage: node src/utils/queryAnalyzer.js
 */
require('dotenv').config();
const { pool } = require('../config/database');

const QUERIES = [
  {
    name: 'Product full-text search (pg_trgm)',
    sql: `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
          SELECT id, name, price, brand FROM products
          WHERE name ILIKE '%nike%' AND is_active = TRUE
          ORDER BY rating_avg DESC LIMIT 20`,
  },
  {
    name: 'Orders with JOIN across partitions (30 days)',
    sql: `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
          SELECT o.id, o.order_number, o.total_amount, u.email,
                 COUNT(oi.id) AS item_count
          FROM orders o
          JOIN users u ON u.id = o.user_id
          LEFT JOIN order_items oi ON oi.order_id = o.id
          WHERE o.created_at >= NOW() - INTERVAL '30 days'
          GROUP BY o.id, u.email
          ORDER BY o.created_at DESC LIMIT 50`,
  },
  {
    name: 'Sales report stored procedure',
    sql: `EXPLAIN (ANALYZE, FORMAT TEXT)
          SELECT * FROM get_sales_report(NOW() - INTERVAL '30 days', NOW(), 'day')`,
  },
  {
    name: 'Dashboard summary aggregation',
    sql: `EXPLAIN (ANALYZE, FORMAT TEXT) SELECT get_dashboard_summary()`,
  },
  {
    name: 'Top products stored procedure',
    sql: `EXPLAIN (ANALYZE, FORMAT TEXT) SELECT * FROM get_top_products(10)`,
  },
  {
    name: 'Cart with product join (index scan)',
    sql: `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
          SELECT ci.*, p.name, p.price, p.images, p.stock_quantity
          FROM carts c
          JOIN cart_items ci ON ci.cart_id = c.id
          JOIN products p ON p.id = ci.product_id
          WHERE c.user_id = (SELECT id FROM users WHERE role = 'customer' LIMIT 1)`,
  },
  {
    name: 'User order history (paginated)',
    sql: `EXPLAIN (ANALYZE, FORMAT TEXT)
          SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at
          FROM orders o
          WHERE o.user_id = (SELECT id FROM users WHERE role = 'customer' LIMIT 1)
          ORDER BY o.created_at DESC LIMIT 10 OFFSET 0`,
  },
];

async function analyzeQueries() {
  const client = await pool.connect();
  const results = [];

  console.log('\n🔍  ShopEase — PostgreSQL Query Performance Report');
  console.log('═'.repeat(65));
  console.log(`📅  ${new Date().toISOString()}`);
  console.log('═'.repeat(65));

  for (const q of QUERIES) {
    console.log(`\n▸  ${q.name}`);
    console.log('─'.repeat(65));
    try {
      const t0 = Date.now();
      const result = await client.query(q.sql);
      const ms = Date.now() - t0;
      const plan = result.rows.map(r => Object.values(r)[0]).join('\n');

      // Extract key metrics from plan
      const actualTime = plan.match(/actual time=[\d.]+\.\.([\d.]+)/)?.[1];
      const rows = plan.match(/rows=(\d+) loops/)?.[1];
      const cost = plan.match(/cost=[\d.]+\.\.([\d.]+)/)?.[1];

      console.log(plan);
      console.log(`\n  ⏱  Round-trip: ${ms}ms  |  Plan cost: ${cost || 'N/A'}  |  Est. rows: ${rows || 'N/A'}`);

      results.push({ name: q.name, ms, actualTime, rows, cost });
    } catch (err) {
      console.error(`  ❌  Error: ${err.message}`);
      results.push({ name: q.name, error: err.message });
    }
  }

  // Summary table
  console.log('\n' + '═'.repeat(65));
  console.log('📊  PERFORMANCE SUMMARY');
  console.log('─'.repeat(65));
  console.log('Query'.padEnd(45) + 'Time (ms)'.padStart(10) + '  Plan (ms)'.padStart(12));
  console.log('─'.repeat(65));
  results.forEach(r => {
    if (!r.error) {
      console.log(
        r.name.slice(0, 44).padEnd(45) +
        String(r.ms).padStart(10) +
        (r.actualTime ? `  ${r.actualTime}`.padStart(12) : '  N/A'.padStart(12))
      );
    }
  });
  console.log('═'.repeat(65));
  console.log('✅  Analysis complete\n');

  client.release();
  await pool.end();
}

analyzeQueries().catch(err => { console.error('Fatal:', err); process.exit(1); });
