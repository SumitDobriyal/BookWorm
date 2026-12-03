const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const { ROLES, USER_STATUS } = require('../config/constants');
const userRepository = require('../repositories/user.repository');

/**
 * Validates JWT Bearer Token and injects req.user
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ error: 'Access denied: No authentication token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, email, full_name, role, status }
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Optional authentication: sets req.user when a valid Bearer token is present,
 * otherwise continues as an anonymous visitor. Used by public read endpoints
 * whose results depend on who is asking.
 */
function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      // Invalid or expired token: treat as an anonymous visitor
    }
  }
  next();
}

/**
 * RBAC Guard
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ error: 'Unauthorized: User context missing' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: Requires one of [${allowedRoles.join(', ')}] permissions, current role is '${req.user.role}'`
      });
    }

    next();
  };
}

/**
 * Author Action Guard: Ensures user is either superadmin OR an APPROVED author
 */
async function requireApprovedAuthorOrSuperAdmin(req, res, next) {
  if (!req.user || !req.user.role) {
    return res.status(401).json({ error: 'Unauthorized: User context missing' });
  }

  if (req.user.role === ROLES.SUPERADMIN) {
    return next();
  }

  if (req.user.role === ROLES.AUTHOR) {
    try {
      // Read the live status from the database: the token can be up to 12h old and
      // must not keep authorising an author who has since been rejected or removed.
      const current = await userRepository.findById(req.user.id);
      if (!current || current.role !== ROLES.AUTHOR || current.status !== USER_STATUS.APPROVED) {
        return res.status(403).json({
          error: 'Forbidden: Your Author account is not currently approved by the Super Admin. You cannot publish or edit books.'
        });
      }
      return next();
    } catch (err) {
      return next(err);
    }
  }

  return res.status(403).json({
    error: 'Forbidden: Only verified Authors and Super Admins can perform book management tasks.'
  });
}

module.exports = {
  authenticateToken,
  optionalAuthenticate,
  requireRole,
  requireApprovedAuthorOrSuperAdmin
};
