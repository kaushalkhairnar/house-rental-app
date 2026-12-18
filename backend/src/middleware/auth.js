const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'housely-dev-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const DEFAULT_USER_ID = 'user-1';

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role || 'renter',
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function extractUserId(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  if (!token) return null;

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload.sub || null;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const userId = extractUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.userId = userId;
  return next();
}

function optionalAuth(req, _res, next) {
  req.userId = extractUserId(req) || DEFAULT_USER_ID;
  return next();
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

module.exports = {
  signToken,
  requireAuth,
  optionalAuth,
  sanitizeUser,
  DEFAULT_USER_ID,
};
