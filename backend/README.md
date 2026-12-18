# Housely Node.js Backend

REST API server built with **Node.js** and **Express** for the Housely Real Estate & House Rental mobile app.

## Quick Start

```bash
cd backend
npm install
npm start
```

The server listens on `http://localhost:4000` (all interfaces `0.0.0.0`) by default.

- Development watch mode: `npm run dev`
- Reset & re-seed local JSON database (`backend/data/db.json`): `npm run seed`

## Demo Account

- **Email**: `brooklynsim@gmail.com`
- **Password**: `password123`
- **OTP Demo Code**: `5484`
- **Voucher Code**: `HOUSELY20` (20% off)

## API Endpoints

- `GET /api/health` — Server health check
- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/forgot-password`
  - `POST /api/auth/verify-otp`
  - `POST /api/auth/reset-password`
- **Properties & Reviews**
  - `GET /api/properties` (`q`, `category`, `city`, `minPrice`, `maxPrice`, `minBedrooms`, `facilities`, `featured`, `sort`)
  - `GET /api/properties/:id`
  - `POST /api/properties/:id/reviews`
- **Favorites**
  - `GET /api/favorites`
  - `POST /api/favorites/:propertyId/toggle`
- **Bookings**
  - `GET /api/bookings` (`?status=upcoming|completed|cancelled`)
  - `POST /api/bookings`
  - `PATCH /api/bookings/:id/pay`
  - `PATCH /api/bookings/:id/cancel`
- **Payment Cards**
  - `GET /api/cards`
  - `POST /api/cards`
  - `DELETE /api/cards/:id`
- **Notifications**
  - `GET /api/notifications`
  - `PATCH /api/notifications/read-all`
  - `DELETE /api/notifications`
- **Chats & Messages**
  - `GET /api/chats`
  - `POST /api/chats/start`
  - `POST /api/chats/:id/messages`
  - `DELETE /api/chats/:id`
- **Profile**
  - `GET /api/profile`
  - `PATCH /api/profile`
