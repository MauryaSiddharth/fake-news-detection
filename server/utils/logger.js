/**
 * Console Logger Utility with Timestamps and Prefixes
 */

const info = (msg, meta = '') => {
  console.log(`[${new Date().toISOString()}] [INFO] ${msg}`, meta);
};

const warn = (msg, meta = '') => {
  console.warn(`[${new Date().toISOString()}] [WARN] ${msg}`, meta);
};

const error = (msg, meta = '') => {
  console.error(`[${new Date().toISOString()}] [ERROR] ${msg}`, meta);
};

module.exports = { info, warn, error };
