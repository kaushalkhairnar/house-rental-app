const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/properties/mine (owner's posted properties)
router.get('/mine', requireAuth, (req, res) => {
  const db = readDb();
  const items = db.properties.filter((p) => p.ownerId === req.userId);
  return res.json({ properties: items, total: items.length });
});

// GET /api/properties
router.get('/', optionalAuth, (req, res) => {
  const {
    q = '',
    category = 'All',
    city = '',
    ownerId = '',
    minPrice,
    maxPrice,
    minBedrooms,
    facilities,
    featured,
    sort,
  } = req.query;

  const db = readDb();
  const favSet = new Set(db.favoritesByUser[req.userId] || []);
  const cleanQuery = String(q).trim().toLowerCase();
  const cleanCategory = String(category).trim().toLowerCase();
  const cleanCity = String(city).trim().toLowerCase();
  const facilityList = facilities
    ? String(facilities)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  let items = db.properties
    .filter((prop) => {
      if (cleanQuery) {
        const hit =
          prop.name.toLowerCase().includes(cleanQuery) ||
          prop.location.toLowerCase().includes(cleanQuery) ||
          prop.city.toLowerCase().includes(cleanQuery) ||
          prop.category.toLowerCase().includes(cleanQuery);
        if (!hit) return false;
      }

      if (cleanCategory && cleanCategory !== 'all') {
        if (prop.category.toLowerCase() !== cleanCategory) return false;
      }

      if (cleanCity) {
        if (!prop.city.toLowerCase().includes(cleanCity)) return false;
      }

      if (ownerId && prop.ownerId !== String(ownerId)) {
        return false;
      }

      if (minPrice !== undefined && Number(prop.price) < Number(minPrice)) {
        return false;
      }
      if (maxPrice !== undefined && Number(prop.price) > Number(maxPrice)) {
        return false;
      }
      if (minBedrooms !== undefined && Number(prop.bedrooms) < Number(minBedrooms)) {
        return false;
      }

      if (facilityList.length > 0) {
        const hasAll = facilityList.every((f) => prop.facilities.includes(f));
        if (!hasAll) return false;
      }

      if (featured === 'true' && !prop.isFeatured) {
        return false;
      }

      return true;
    })
    .map((p) => ({
      ...p,
      isFavorite: favSet.has(p.id),
    }));

  if (sort === 'rating') {
    items = [...items].sort((a, b) => b.rating - a.rating);
  } else if (sort === 'price_asc') {
    items = [...items].sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    items = [...items].sort((a, b) => b.price - a.price);
  }

  return res.json({ properties: items, total: items.length });
});

// GET /api/properties/:id
router.get('/:id', optionalAuth, (req, res) => {
  const db = readDb();
  const prop = db.properties.find((p) => p.id === req.params.id);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found.' });
  }
  const favSet = new Set(db.favoritesByUser[req.userId] || []);
  return res.json({
    property: {
      ...prop,
      isFavorite: favSet.has(prop.id),
    },
  });
});

// POST /api/properties (owner creates a new rental listing)
router.post('/', requireAuth, (req, res) => {
  const {
    name,
    location,
    city,
    price,
    period = 'month',
    bedrooms = 1,
    bathrooms = 1,
    area = 800,
    buildYear = new Date().getFullYear(),
    parking = '1 Indoor',
    status = 'For Rent',
    category = 'Apartment',
    imageUrl,
    gallery = [],
    description = '',
    facilities = [],
  } = req.body || {};

  if (!name || !location || !city || !price) {
    return res.status(400).json({
      error: 'Property name, address, city, and monthly rent price are required.',
    });
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ error: 'Please enter a valid positive rent price.' });
  }

  const defaultCover =
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80';
  const coverImage = (imageUrl && String(imageUrl).trim()) || gallery[0] || defaultCover;
  const cleanGallery =
    Array.isArray(gallery) && gallery.length > 0 ? gallery : [coverImage];

  const created = updateDb((draft) => {
    const owner = draft.users.find((u) => u.id === req.userId);
    const newProperty = {
      id: `prop-${Date.now()}`,
      ownerId: req.userId,
      name: String(name).trim(),
      location: String(location).trim(),
      city: String(city).trim(),
      price: numericPrice,
      period: String(period || 'month'),
      bedrooms: Math.max(1, Number(bedrooms) || 1),
      bathrooms: Math.max(1, Number(bathrooms) || 1),
      area: Math.max(100, Number(area) || 800),
      buildYear: Number(buildYear) || new Date().getFullYear(),
      parking: String(parking || '1 Indoor').trim(),
      status: String(status || 'For Rent').trim(),
      category: ['Apartment', 'House', 'Villa', 'Studio'].includes(category)
        ? category
        : 'Apartment',
      rating: 5.0,
      reviewsCount: 0,
      imageUrl: coverImage,
      gallery: cleanGallery,
      isFeatured: true,
      isFavorite: false,
      description:
        String(description).trim() ||
        'Newly listed property available for rent with modern amenities.',
      facilities: Array.isArray(facilities) ? facilities : [],
      agent: {
        id: owner?.id || req.userId,
        name: owner?.name || 'Property Owner',
        role: 'Property Owner',
        avatar:
          owner?.avatar ||
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        phone: owner?.phone || '+1 310 555 0100',
      },
      reviews: [],
    };

    draft.properties.unshift(newProperty);
    return newProperty;
  });

  return res.status(201).json({ property: created });
});

// PATCH /api/properties/:id (owner updates their listing)
router.patch('/:id', requireAuth, (req, res) => {
  const result = updateDb((draft) => {
    const idx = draft.properties.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return { status: 404, error: 'Property not found.' };

    const prop = draft.properties[idx];
    if (prop.ownerId && prop.ownerId !== req.userId) {
      return { status: 403, error: 'You can only edit properties you listed.' };
    }

    const updates = req.body || {};
    const allowed = [
      'name',
      'location',
      'city',
      'price',
      'period',
      'bedrooms',
      'bathrooms',
      'area',
      'buildYear',
      'parking',
      'status',
      'category',
      'imageUrl',
      'gallery',
      'description',
      'facilities',
    ];

    for (const key of allowed) {
      if (updates[key] !== undefined) {
        prop[key] = updates[key];
      }
    }
    if (!prop.ownerId) {
      prop.ownerId = req.userId;
    }

    return { status: 200, property: prop };
  });

  if (result.status !== 200) {
    return res.status(result.status).json({ error: result.error });
  }
  return res.json({ property: result.property });
});

// DELETE /api/properties/:id (owner deletes their listing)
router.delete('/:id', requireAuth, (req, res) => {
  const result = updateDb((draft) => {
    const prop = draft.properties.find((p) => p.id === req.params.id);
    if (!prop) return { status: 404, error: 'Property not found.' };
    if (prop.ownerId && prop.ownerId !== req.userId) {
      return { status: 403, error: 'You can only delete properties you listed.' };
    }
    draft.properties = draft.properties.filter((p) => p.id !== req.params.id);
    return { status: 200 };
  });

  if (result.status !== 200) {
    return res.status(result.status).json({ error: result.error });
  }
  return res.json({ deleted: true });
});

// POST /api/properties/:id/reviews
router.post('/:id/reviews', optionalAuth, (req, res) => {
  const { rating, comment, photos = [], bookingId, author, avatar } = req.body || {};
  if (!comment || !String(comment).trim()) {
    return res.status(400).json({ error: 'Review comment is required.' });
  }

  const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));

  const result = updateDb((draft) => {
    const prop = draft.properties.find((p) => p.id === req.params.id);
    if (!prop) return null;

    const user = draft.users.find((u) => u.id === req.userId);
    const newReview = {
      id: `rev-${Date.now()}`,
      author: author || user?.name || 'Guest',
      avatar:
        avatar ||
        user?.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      rating: numericRating,
      comment: String(comment).trim(),
      date: 'Just now',
      photos: Array.isArray(photos) ? photos : [],
    };

    prop.reviews.unshift(newReview);
    prop.reviewsCount += 1;

    if (bookingId) {
      const booking = draft.bookings.find((b) => b.id === bookingId);
      if (booking) {
        booking.hasReviewed = true;
      }
    }

    return { review: newReview, property: prop };
  });

  if (!result) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  return res.status(201).json(result);
});

module.exports = router;
