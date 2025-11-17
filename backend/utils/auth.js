const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY_HOURS = 2; // JWT expiry
const PASSWORD_RESET_EXPIRY_MINUTES = 30;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return secret;
}

function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

function generateJwt(user) {
  const secret = getJwtSecret();
  const expiresIn = `${TOKEN_EXPIRY_HOURS}h`;

  const payload = {
    userId: user._id,
    role: user.role,
    email: user.email,
    username: user.username,
    name: user.name,
    photoUrl: user.photoUrl || null,
    mobileNumber: user.mobileNumber || null,
  };

  const token = jwt.sign(payload, secret, { expiresIn });

  const decoded = jwt.decode(token);

  return {
    token,
    issuedAt: decoded?.iat || Math.floor(Date.now() / 1000),
    expiresAt: decoded?.exp || Math.floor(Date.now() / 1000) + TOKEN_EXPIRY_HOURS * 3600,
  };
}

function createPasswordResetToken() {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return crypto.randomBytes(16).toString('hex');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getPasswordResetExpiry() {
  return Date.now() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000;
}

module.exports = {
  hashPassword,
  comparePassword,
  generateJwt,
  createPasswordResetToken,
  hashToken,
  getPasswordResetExpiry,
};

