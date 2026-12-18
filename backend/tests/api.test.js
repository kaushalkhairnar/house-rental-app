const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/server');
const { resetDb } = require('../src/data/store');

let server;
let baseUrl;
let token;

before(async () => {
  resetDb();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

after(async () => {
  resetDb();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('Housely Node.js API', () => {
  it('returns health status', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'housely-backend');
  });

  it('rejects unregistered user (404), registers new user, then logs in', async () => {
    const notFound = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unknown@example.com', password: 'password123' }),
    });
    assert.equal(notFound.status, 404);
    const notFoundBody = await notFound.json();
    assert.equal(notFoundBody.code, 'USER_NOT_FOUND');

    const reg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'newuser@example.com',
        username: 'New User',
        password: 'secret123',
      }),
    });
    assert.equal(reg.status, 201);

    const loginNew = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'newuser@example.com', password: 'secret123' }),
    });
    assert.equal(loginNew.status, 200);
    const loginNewData = await loginNew.json();
    assert.ok(loginNewData.token);
    assert.equal(loginNewData.user.email, 'newuser@example.com');
  });

  it('logs in demo user and rejects wrong password', async () => {
    const bad = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'brooklynsim@gmail.com', password: 'wrong' }),
    });
    assert.equal(bad.status, 401);
    const badData = await bad.json();
    assert.equal(badData.code, 'INVALID_PASSWORD');

    const good = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'brooklynsim@gmail.com', password: 'password123' }),
    });
    assert.equal(good.status, 200);
    const data = await good.json();
    assert.ok(data.token);
    assert.equal(data.user.email, 'brooklynsim@gmail.com');
    token = data.token;
  });

  it('filters properties and creates a review', async () => {
    const listRes = await fetch(`${baseUrl}/properties?category=Villa`);
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.total, 2);

    const reviewRes = await fetch(`${baseUrl}/properties/prop-1/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        rating: 5,
        comment: 'Great villa stay!',
      }),
    });
    assert.equal(reviewRes.status, 201);
    const reviewBody = await reviewRes.json();
    assert.equal(reviewBody.review.comment, 'Great villa stay!');
  });

  it('toggles favorites and creates/pays/cancels bookings', async () => {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const favRes = await fetch(`${baseUrl}/favorites/prop-2/toggle`, {
      method: 'POST',
      headers,
    });
    assert.equal(favRes.status, 200);
    const favData = await favRes.json();
    assert.ok(favData.favoriteIds.includes('prop-2'));

    const bookRes = await fetch(`${baseUrl}/bookings`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        propertyId: 'prop-2',
        dateRange: '01 Sep - 01 Oct',
        months: 1,
        voucherCode: 'HOUSELY20',
      }),
    });
    assert.equal(bookRes.status, 201);
    const { booking } = await bookRes.json();
    assert.equal(booking.totalPrice, 2570);

    const cancelRes = await fetch(`${baseUrl}/bookings/${booking.id}/cancel`, {
      method: 'PATCH',
      headers,
    });
    assert.equal(cancelRes.status, 200);
    const cancelled = await cancelRes.json();
    assert.equal(cancelled.booking.status, 'cancelled');
  });

  it('manages cards, notifications, chats, and profile', async () => {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const cardRes = await fetch(`${baseUrl}/cards`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        holderName: 'Brooklyn Simmons',
        cardNumber: '1234 5678 9101 4455',
        expiry: '08/29',
      }),
    });
    assert.equal(cardRes.status, 201);
    const { card } = await cardRes.json();
    assert.equal(card.last4, '4455');

    const chatRes = await fetch(`${baseUrl}/chats/chat-1/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ text: 'Is parking included?' }),
    });
    assert.equal(chatRes.status, 201);
    const chatData = await chatRes.json();
    assert.equal(chatData.message.text, 'Is parking included?');

    const profRes = await fetch(`${baseUrl}/profile`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ location: 'Santa Monica, CA' }),
    });
    assert.equal(profRes.status, 200);
    const profData = await profRes.json();
    assert.equal(profData.user.location, 'Santa Monica, CA');

    const notifRes = await fetch(`${baseUrl}/notifications/read-all`, {
      method: 'PATCH',
      headers,
    });
    assert.equal(notifRes.status, 200);
  });

  it('handles property owner registration, role login, property CRUD, and owner bookings', async () => {
    const unknownOwner = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'missing-owner@housely.app',
        password: 'password123',
        role: 'owner',
      }),
    });
    assert.equal(unknownOwner.status, 404);
    const unknownData = await unknownOwner.json();
    assert.equal(unknownData.code, 'USER_NOT_FOUND');

    const mismatch = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'brooklynsim@gmail.com',
        password: 'password123',
        role: 'owner',
      }),
    });
    assert.equal(mismatch.status, 403);
    const mismatchData = await mismatch.json();
    assert.equal(mismatchData.code, 'ROLE_MISMATCH');

    const regOwner = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'host1@housely.app',
        username: 'Host Agency',
        password: 'password123',
        phone: '+1 (555) 777-8899',
        role: 'owner',
      }),
    });
    assert.equal(regOwner.status, 201);
    const regData = await regOwner.json();
    assert.equal(regData.user.role, 'owner');

    const loginOwner = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'host1@housely.app',
        password: 'password123',
        role: 'owner',
      }),
    });
    assert.equal(loginOwner.status, 200);
    const loginData = await loginOwner.json();
    const ownerHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginData.token}`,
    };

    const createProp = await fetch(`${baseUrl}/properties`, {
      method: 'POST',
      headers: ownerHeaders,
      body: JSON.stringify({
        name: 'Cedar Crest Duplex',
        category: 'House',
        price: 2900,
        location: '77 Cedar Lane, Austin',
        city: 'Austin, TX',
        bedrooms: 3,
        bathrooms: 2,
        area: 1750,
        facilities: ['WiFi', 'AC', 'Parking'],
      }),
    });
    assert.equal(createProp.status, 201);
    const createdBody = await createProp.json();
    const propId = createdBody.property.id;
    assert.equal(createdBody.property.name, 'Cedar Crest Duplex');

    const mineRes = await fetch(`${baseUrl}/properties/mine`, { headers: ownerHeaders });
    assert.equal(mineRes.status, 200);
    const mineData = await mineRes.json();
    assert.ok(mineData.properties.some((p) => p.id === propId));

    const patchRes = await fetch(`${baseUrl}/properties/${propId}`, {
      method: 'PATCH',
      headers: ownerHeaders,
      body: JSON.stringify({ status: 'Rented', price: 3100 }),
    });
    assert.equal(patchRes.status, 200);
    const patchedData = await patchRes.json();
    assert.equal(patchedData.property.status, 'Rented');
    assert.equal(patchedData.property.price, 3100);

    const demoOwnerLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@housely.app',
        password: 'password123',
        role: 'owner',
      }),
    });
    assert.equal(demoOwnerLogin.status, 200);
    const demoOwnerData = await demoOwnerLogin.json();
    const ownerBookingsRes = await fetch(`${baseUrl}/bookings/owner`, {
      headers: { Authorization: `Bearer ${demoOwnerData.token}` },
    });
    assert.equal(ownerBookingsRes.status, 200);
    const ownerBookingsData = await ownerBookingsRes.json();
    assert.ok(Array.isArray(ownerBookingsData.bookings));

    const deleteRes = await fetch(`${baseUrl}/properties/${propId}`, {
      method: 'DELETE',
      headers: ownerHeaders,
    });
    assert.equal(deleteRes.status, 200);
  });
});
