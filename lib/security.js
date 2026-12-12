const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { authenticator } = require('otplib');

authenticator.options = { window: 1 };

function same(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function safeEqual(a, b) {
  try { return same(a, b); } catch { return false; }
}

async function checkPassword(plain, hash, fallbackPlain) {
  if (hash) return bcrypt.compare(String(plain || ''), hash);
  if (fallbackPlain) return safeEqual(plain, fallbackPlain);
  return false;
}

function checkTotp(token, secret) {
  if (!secret) return true;
  const code = String(token || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return false;
  try { return authenticator.check(code, secret); } catch { return false; }
}

function parseAllowIps(raw) {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function ipAllowed(ip, allow) {
  if (!allow.length) return true;
  const clean = String(ip || '').replace(/^::ffff:/, '');
  return allow.includes(clean) || allow.includes(ip);
}

function limiter(windowMs, max, lockMs) {
  const hits = new Map();
  return function limited(ip) {
    const now = Date.now();
    const row = hits.get(ip) || { n: 0, t: now, lock: 0 };
    if (row.lock && now < row.lock) return { blocked: true, locked: true };
    if (now - row.t > windowMs) { row.n = 0; row.t = now; }
    row.n += 1;
    if (row.n > max) {
      row.lock = now + lockMs;
      hits.set(ip, row);
      return { blocked: true, locked: true };
    }
    hits.set(ip, row);
    return { blocked: false };
  };
}

function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
}

module.exports = {
  same,
  safeEqual,
  checkPassword,
  checkTotp,
  parseAllowIps,
  ipAllowed,
  limiter,
  securityHeaders,
};
