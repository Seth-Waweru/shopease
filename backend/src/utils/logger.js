/**
 * Lightweight logger utility for ShopEase
 * Structured logging with levels and timestamps
 */
const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const MIN_LEVEL = LOG_LEVELS[process.env.LOG_LEVEL] ?? (process.env.NODE_ENV === 'production' ? 1 : 0);

const colors = {
  reset: '\x1b[0m', debug: '\x1b[90m', info: '\x1b[36m',
  warn: '\x1b[33m', error: '\x1b[31m', bold: '\x1b[1m',
};

function formatMessage(level, message, meta = {}) {
  const ts = new Date().toISOString();
  if (process.env.NODE_ENV === 'production') {
    return JSON.stringify({ ts, level, message, ...meta });
  }
  const color = colors[level] || colors.reset;
  const metaStr = Object.keys(meta).length ? ' ' + JSON.stringify(meta) : '';
  return `${colors.debug}${ts}${colors.reset} ${color}[${level.toUpperCase().padEnd(5)}]${colors.reset} ${message}${metaStr}`;
}

const logger = {
  debug: (msg, meta) => { if (LOG_LEVELS.debug >= MIN_LEVEL) console.debug(formatMessage('debug', msg, meta)); },
  info:  (msg, meta) => { if (LOG_LEVELS.info  >= MIN_LEVEL) console.info(formatMessage('info',  msg, meta)); },
  warn:  (msg, meta) => { if (LOG_LEVELS.warn  >= MIN_LEVEL) console.warn(formatMessage('warn',  msg, meta)); },
  error: (msg, meta) => { if (LOG_LEVELS.error >= MIN_LEVEL) console.error(formatMessage('error', msg, meta)); },

  // Request logger middleware
  request: (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - start;
      const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
      logger[level](`${req.method} ${req.originalUrl}`, {
        status: res.statusCode,
        ms,
        ip: req.ip,
      });
    });
    next();
  },
};

module.exports = logger;
