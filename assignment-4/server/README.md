# Backend Server (`server/`)

## Stack & Database Expected
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/priceoye_db` by default — local MongoDB or MongoDB Atlas connection string via `.env`)
- **Auth & Security:** `bcryptjs` for password hashing, `jsonwebtoken` (JWT) for token-based authentication

## How to Run
1. Make sure **MongoDB** is running locally (or copy `.env.example` to `.env` and set `MONGO_URI` to your Atlas URL).
2. Install dependencies:
   ```bash
   cd server
   npm install
   ```
3. Seed the 8 products into MongoDB:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open **`http://localhost:5000`** in your browser (Express serves the frontend too), or run the frontend with VS Code Live Server — CORS is already enabled.

## REST API Endpoints
- `GET /api/products` — Returns all products from MongoDB (`200`).
- `GET /api/products/:id` — Returns one product by ID (`200`, `400` if invalid, `404` if missing).
- `POST /api/auth/register` — Creates a user with a bcrypt-hashed password and returns a JWT (`201`, `400`, `409`).
- `POST /api/auth/login` — Checks credentials with `bcrypt.compare` and returns a JWT (`200`, `400`, `401`).
- `POST /api/orders` — **Protected route** (requires `Authorization: Bearer <token>`). Saves an order tied to the logged-in user using product prices verified from MongoDB (`201`, `400`, `401`, `404`).

## Custom Middleware
- `middleware/logger.js` — Logs timestamp, HTTP method, and URL for every request.
- `middleware/auth.js` — Verifies the JWT Bearer token and attaches `req.user` (returns `401` if missing or invalid).
