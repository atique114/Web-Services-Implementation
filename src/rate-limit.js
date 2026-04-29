const windows = new Map();

const windowMs = 60_000;
const maxRequests = 60;

function rateLimit(req) {
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown";

  const now = Date.now();
  const current = windows.get(ip) || {
    count: 0,
    resetAt: now + windowMs
  };

  if (now > current.resetAt) {
    current.count = 0;
    current.resetAt = now + windowMs;
  }

  current.count += 1;
  windows.set(ip, current);

  return {
    allowed: current.count <= maxRequests,
    remaining: Math.max(maxRequests - current.count, 0),
    resetAt: current.resetAt
  };
}

module.exports = {
  rateLimit
};
