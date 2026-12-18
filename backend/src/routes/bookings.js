const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/bookings/owner (bookings on properties owned by logged-in owner)
router.get('/owner', requireAuth, (req, res) => {
  const db = readDb();
  const ownedIds = new Set(
    db.properties.filter((p) => p.ownerId === req.userId).map((p) => p.id)
  );
  const bookings = db.bookings.filter((b) => ownedIds.has(b.propertyId));
  return res.json({ bookings });
});

// GET /api/bookings
router.get('/', optionalAuth, (req, res) => {
  const { status } = req.query;
  const db = readDb();
  let items = db.bookings.filter((b) => b.userId === req.userId || !b.userId);
  if (status) {
    items = items.filter((b) => b.status === status);
  }
  return res.json({ bookings: items });
});

// POST /api/bookings
router.post('/', optionalAuth, (req, res) => {
  const {
    propertyId,
    dateRange,
    months = 1,
    paymentLabel = '•••• 3321',
    voucherCode,
  } = req.body || {};

  if (!propertyId || !dateRange) {
    return res.status(400).json({ error: 'propertyId and dateRange are required.' });
  }

  const created = updateDb((draft) => {
    const prop = draft.properties.find((p) => p.id === propertyId);
    if (!prop) return null;

    const monthsCount = Math.max(1, Number(months) || 1);
    const subtotal = prop.price * monthsCount;
    const cleanVoucher = String(voucherCode || '').trim().toUpperCase();
    const discountPct = cleanVoucher === 'HOUSELY20' || cleanVoucher === 'SAVE20' ? 20 : 0;
    const discount = Math.round((subtotal * discountPct) / 100);
    const tax = 10;
    const totalPrice = Math.max(0, subtotal - discount + tax);

    const newBooking = {
      id: `book-${Date.now()}`,
      userId: req.userId,
      propertyId: prop.id,
      propertyName: prop.name,
      location: prop.location,
      imageUrl: prop.imageUrl,
      dateRange: String(dateRange),
      months: monthsCount,
      monthlyPrice: prop.price,
      tax,
      totalPrice,
      paymentLabel,
      status: 'upcoming',
      badgeLabel: 'Checkin',
      agentPhone: prop.agent?.phone || '+1 310 555 0192',
    };

    draft.bookings.unshift(newBooking);
    draft.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: req.userId,
      section: 'Today',
      type: 'listing',
      message: `Booking confirmed for ${prop.name} (${dateRange}).`,
      time: 'Just now',
      unread: true,
    });

    return newBooking;
  });

  if (!created) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  return res.status(201).json({ booking: created });
});

// PATCH /api/bookings/:id/pay
router.patch('/:id/pay', optionalAuth, (req, res) => {
  const updated = updateDb((draft) => {
    const booking = draft.bookings.find((b) => b.id === req.params.id);
    if (!booking) return null;
    booking.badgeLabel = 'Checkin';
    return booking;
  });

  if (!updated) {
    return res.status(404).json({ error: 'Booking not found.' });
  }
  return res.json({ booking: updated });
});

// PATCH /api/bookings/:id/cancel
router.patch('/:id/cancel', optionalAuth, (req, res) => {
  const updated = updateDb((draft) => {
    const booking = draft.bookings.find((b) => b.id === req.params.id);
    if (!booking) return null;
    booking.status = 'cancelled';
    booking.badgeLabel = 'Cancelled';
    return booking;
  });

  if (!updated) {
    return res.status(404).json({ error: 'Booking not found.' });
  }
  return res.json({ booking: updated });
});

module.exports = router;
