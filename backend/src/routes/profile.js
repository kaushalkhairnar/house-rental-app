const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth, sanitizeUser } = require('../middleware/auth');

const router = express.Router();

// GET /api/profile
router.get('/', optionalAuth, (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.userId) || db.users[0];
  if (!user) {
    return res.status(404).json({ error: 'User profile not found.' });
  }
  return res.json({ user: sanitizeUser(user) });
});

// PATCH /api/profile
router.patch('/', optionalAuth, (req, res) => {
  const { name, email, phone, location, avatar } = req.body || {};

  const updated = updateDb((draft) => {
    const user = draft.users.find((u) => u.id === req.userId) || draft.users[0];
    if (!user) return null;

    if (name !== undefined && String(name).trim()) user.name = String(name).trim();
    if (email !== undefined && String(email).trim()) user.email = String(email).trim().toLowerCase();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (location !== undefined && String(location).trim()) user.location = String(location).trim();
    if (avatar !== undefined && String(avatar).trim()) user.avatar = String(avatar).trim();

    return sanitizeUser(user);
  });

  if (!updated) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  return res.json({ user: updated });
});

module.exports = router;
