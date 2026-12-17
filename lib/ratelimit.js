'use strict';

/**
 * Rate limiting por IP en memoria y resolucion segura de IP cliente.
 */

function getClientIp(req, trustProxy) {
  if (trustProxy) {
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim().length > 0) {
      const first = xff.split(',')[0].trim();
      if (first) return first.slice(0, 64);
    }
  }
  const addr = (req.socket && req.socket.remoteAddress) || 'unknown';
  return String(addr).slice(0, 64);
}

class RateLimiter {
  constructor(options = {}) {
    this.windowMs = options.windowMs || 15 * 60 * 1000;
    this.maxHits = options.maxHits || 20;
    this.buckets = new Map();

    this._cleanupTimer = setInterval(() => this.cleanup(), Math.min(this.windowMs, 5 * 60 * 1000));
    if (this._cleanupTimer.unref) {
      this._cleanupTimer.unref();
    }
  }

  check(key) {
    const now = Date.now();
    let entry = this.buckets.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 1, resetAt: now + this.windowMs };
      this.buckets.set(key, entry);
      return { allowed: true, remaining: Math.max(0, this.maxHits - 1), retryAfterSec: 0 };
    }
    entry.count += 1;
    if (entry.count > this.maxHits) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      return { allowed: false, remaining: 0, retryAfterSec };
    }
    return { allowed: true, remaining: Math.max(0, this.maxHits - entry.count), retryAfterSec: 0 };
  }

  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.buckets.entries()) {
      if (now >= entry.resetAt) {
        this.buckets.delete(key);
      }
    }
  }

  destroy() {
    clearInterval(this._cleanupTimer);
    this.buckets.clear();
  }
}

module.exports = {
  getClientIp,
  RateLimiter
};
