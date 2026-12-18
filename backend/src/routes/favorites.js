const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/favorites
router.get('/', optionalAuth, (req, res) => {
  const db = readDb();
  const favoriteIds = db.favoritesByUser[req.userId] || [];
  return res.json({ favoriteIds });
});

// POST /api/favorites/:propertyId/toggle
router.post('/:propertyId/toggle', optionalAuth, (req, res) => {
  const { propertyId } = req.params;

  const favoriteIds = updateDb((draft) => {
    const current = draft.favoritesByUser[req.userId] || [];
    const exists = current.includes(propertyId);
    const updated = exists
      ? current.filter((id) => id !== propertyId)
      : [...current, propertyId];
    draft.favoritesByUser[req.userId] = updated;
    return updated;
  });

  return res.json({ favoriteIds });
});

module.exports = router;
