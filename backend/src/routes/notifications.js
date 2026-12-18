const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/notifications
router.get('/', optionalAuth, (req, res) => {
  const db = readDb();
  const notifications = db.notifications.filter(
    (n) => n.userId === req.userId || !n.userId
  );
  return res.json({ notifications });
});

// PATCH /api/notifications/read-all
router.patch('/read-all', optionalAuth, (req, res) => {
  const notifications = updateDb((draft) => {
    draft.notifications = draft.notifications.map((n) =>
      n.userId === req.userId || !n.userId ? { ...n, unread: false } : n
    );
    return draft.notifications.filter((n) => n.userId === req.userId || !n.userId);
  });
  return res.json({ notifications });
});

// DELETE /api/notifications
router.delete('/', optionalAuth, (req, res) => {
  updateDb((draft) => {
    draft.notifications = draft.notifications.filter(
      (n) => n.userId && n.userId !== req.userId
    );
  });
  return res.json({ notifications: [] });
});

module.exports = router;
