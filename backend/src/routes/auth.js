const express = require('express');
const bcrypt = require('bcryptjs');
const { readDb, updateDb } = require('../data/store');
const { signToken, sanitizeUser } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { email, username, password, name, phone, role = 'renter' } = req.body || {};
  if (!email || !password || (!username && !name)) {
    return res.status(400).json({ error: 'Email, username, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedRole = role === 'owner' ? 'owner' : 'renter';
  const db = readDb();
  const exists = db.users.some((u) => u.email.toLowerCase() === normalizedEmail);
  if (exists) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: `${normalizedRole === 'owner' ? 'owner' : 'user'}-${Date.now()}`,
    role: normalizedRole,
    name: String(name || username).trim(),
    username: String(username || name).trim(),
    email: normalizedEmail,
    phone: phone ? String(phone).trim() : '+1 (310) 555-0100',
    avatar:
      normalizedRole === 'owner'
        ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    location: 'Beverly Hills, CA',
    passwordHash: bcrypt.hashSync(String(password), 10),
  };

  updateDb((draft) => {
    draft.users.push(newUser);
    draft.favoritesByUser[newUser.id] = [];
  });

  const token = signToken(newUser);
  return res.status(201).json({
    message: 'Account registered successfully. Please sign in to continue.',
    token,
    user: sanitizeUser(newUser),
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(404).json({
      error:
        role === 'owner'
          ? 'Property Owner account not found. Please register as an Owner first.'
          : 'User not found. Please register an account first.',
      code: 'USER_NOT_FOUND',
    });
  }

  const userRole = user.role || 'renter';
  if (role && userRole !== role) {
    return res.status(403).json({
      error:
        role === 'owner'
          ? 'This email is registered as a Renter. Please sign in with a Property Owner account.'
          : 'This email is registered as a Property Owner. Please sign in via the Owner Portal.',
      code: 'ROLE_MISMATCH',
    });
  }

  if (!bcrypt.compareSync(String(password), user.passwordHash)) {
    return res.status(401).json({
      error: 'The entered password is wrong !',
      code: 'INVALID_PASSWORD',
    });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: sanitizeUser(user),
  });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', (req, res) => {
  const { method = 'email', email = 'brooklynsim@gmail.com' } = req.body || {};
  const key = String(email).trim().toLowerCase();
  const code = '5484'; // Deterministic demo code matching app UI

  updateDb((draft) => {
    draft.otpRequests[key] = {
      code,
      method,
      verified: false,
      expiresAt: Date.now() + 10 * 60 * 1000,
    };
  });

  return res.json({
    message: `Verification code sent via ${method}.`,
    demoCode: code,
  });
});

// POST /api/auth/verify-otp
router.post('/verify-otp', (req, res) => {
  const { code, email = 'brooklynsim@gmail.com' } = req.body || {};
  if (!code || String(code).length < 4) {
    return res.status(400).json({ error: 'Please provide the 4-digit verification code.' });
  }

  const key = String(email).trim().toLowerCase();
  const db = readDb();
  const record = db.otpRequests[key];

  // Accept stored OTP or default UI demo code '5484'
  const validCode = record ? record.code : '5484';
  if (String(code).trim() !== validCode) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }

  updateDb((draft) => {
    draft.otpRequests[key] = {
      code: validCode,
      verified: true,
      expiresAt: Date.now() + 15 * 60 * 1000,
    };
  });

  return res.json({ verified: true, message: 'Code verified.' });
});

// POST /api/auth/reset-password
router.post('/reset-password', (req, res) => {
  const { newPassword, email = 'brooklynsim@gmail.com' } = req.body || {};
  if (!newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const key = String(email).trim().toLowerCase();
  const updated = updateDb((draft) => {
    const user = draft.users.find((u) => u.email.toLowerCase() === key) || draft.users[0];
    if (!user) return false;
    user.passwordHash = bcrypt.hashSync(String(newPassword), 10);
    delete draft.otpRequests[key];
    return true;
  });

  if (!updated) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  return res.json({ message: 'Password updated successfully.' });
});

module.exports = router;
