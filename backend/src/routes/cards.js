const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/cards
router.get('/', optionalAuth, (req, res) => {
  const db = readDb();
  const cards = db.cards.filter((c) => c.userId === req.userId || !c.userId);
  return res.json({ cards });
});

// POST /api/cards
router.post('/', optionalAuth, (req, res) => {
  const { brand = 'mastercard', holderName, cardNumber, expiry } = req.body || {};
  const digits = String(cardNumber || '').replace(/\D/g, '');
  if (!holderName || digits.length < 12 || !expiry) {
    return res.status(400).json({ error: 'Valid holderName, cardNumber, and expiry are required.' });
  }

  const newCard = updateDb((draft) => {
    const card = {
      id: `card-${Date.now()}`,
      userId: req.userId,
      brand,
      holderName: String(holderName).trim(),
      last4: digits.slice(-4),
      cardNumber: String(cardNumber).trim(),
      expiry: String(expiry).trim(),
    };
    draft.cards.unshift(card);
    return card;
  });

  return res.status(201).json({ card: newCard });
});

// DELETE /api/cards/:id
router.delete('/:id', optionalAuth, (req, res) => {
  const removed = updateDb((draft) => {
    const before = draft.cards.length;
    draft.cards = draft.cards.filter((c) => c.id !== req.params.id);
    return draft.cards.length < before;
  });

  if (!removed) {
    return res.status(404).json({ error: 'Card not found.' });
  }
  return res.json({ deleted: true });
});

module.exports = router;
