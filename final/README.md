# CSC336 Web Technologies Lab Final

- **Name:** Shahmeer Shahzad
- **Roll Number:** FA24-BCS-103
- **Reference Site:** priceoye.pk (https://priceoye.pk/)

## Personal Numbers
- **N** (last two digits of roll number): `3` (from `FA24-BCS-103`)
- **P** = `(N mod 5) + 8` = `(3 mod 5) + 8` = **`11`** (number of products to seed)
- **Q** = `(N mod 5) + 3` = `(3 mod 5) + 3` = **`6`** (maximum quantity of one product in the cart)
- **T** = `N x 100` = `3 x 100` = **`300`** (order amount in Rs. for free shipping)

## How to Run
1. Copy `.env.example` to `.env` and fill in your values:
   - `PORT` (optional, defaults to `3000`)
   - `MONGO_URI` (MongoDB connection string)
   - `SESSION_SECRET` (random secret for express-session)
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the database (inserts 11 products; safe to re-run):
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```

## Routes
- `GET /` — Loads all products with `Product.find()` and renders `views/index.ejs`
- `GET /products/:id` — Loads one product with `Product.findById()` and renders `views/product.ejs` (or 404 `"Product not found"` for invalid/missing IDs)
- `GET /cart` — Loads cart products with one `$in` query, drops deleted products with a flash notice, computes subtotal/shipping/grand total (`T = 300`), and renders `views/cart.ejs`
- `POST /cart/add/:id` — Validates product/stock/quantity limit (`Q = 6`), stores `{ productId, qty }` in `req.session.cart`, sets flash message, and redirects back
- `POST /cart/update/:id` — Updates item quantity in cart (same limits as add; `<= 0` removes the item)
- `POST /cart/remove/:id` — Removes one item from the cart
- `POST /cart/clear` — Empties the entire cart
- `*` (catch-all) — Renders styled 404 page for unknown URLs

## Custom Middleware
- `middleware/requestLogger.js` — Prints HTTP method, URL, status code, and elapsed time in ms on response `finish` (no `morgan`)
- `middleware/cartLocals.js` — Registered after `session`/`flash` and before routes; sets `res.locals.cartCount` and `res.locals.flash` for every EJS view

## Files Added / Changed
### Task 1 - Express server and EJS views
- `package.json` (new) — Project metadata, dependencies (`express`, `ejs`, `mongoose`, `dotenv`), `start` and `seed` scripts
- `.gitignore` (new) — Ignores `node_modules/` and `.env`
- `.env.example` (new) — Template for environment variables
- `app.js` (new) — Express server configured with EJS and `express.static('public')`
- `routes/productRoutes.js` (new) — Express Router handling `GET /` and `GET /products/:id`
- `public/css/styles.css` (moved from `styles.css`) — Assignment 2 custom stylesheet
- `public/images/screenshot.jpg` (moved from `screenshot.jpg`) — Assignment 2 reference screenshot
- `views/partials/header.ejs` (new) — Shared PriceOye header & navigation partial
- `views/partials/footer.ejs` (new) — Shared PriceOye footer partial
- `views/index.ejs` (converted from `index.html`) — Home page using header/footer partials
- `views/product.ejs` (converted from `product.html`) — Product detail page using header/footer partials
- `README.md` (updated) — Added personal numbers, setup instructions, routes, and file list

### Task 2 - Mongoose model and seed script
- `models/Product.js` (new) — Mongoose schema (`name`, `price`, `category`, `image`, `description`, `stock`, `timestamps`)
- `seed.js` (new) — Idempotent seed script that clears existing products and inserts exactly `P = 11` PriceOye products
- `app.js` (updated) — Connects to MongoDB via `MONGO_URI` from `.env`, prints `"Connected to MongoDB"` on success, exits on failure
- `README.md` (updated) — Documented Task 2 files and seed step

### Task 3 - Show products from the database
- `routes/productRoutes.js` (updated) — Queries MongoDB via `Product.find()` and `Product.findById()`; validates ObjectId and renders 404 `"Product not found"`
- `views/index.ejs` (updated) — Removed hard-coded cards; loops over DB products, links to `/products/:id`, displays prices with 2 decimals, shows `"No products available"` when empty
- `views/product.ejs` (updated) — Shows dynamic name, price (2 decimals), category, description, and `"In stock"` / `"Out of stock"` status
- `views/404.ejs` (new) — Styled 404 page using shared header and footer partials
- `views/500.ejs` (new) — Generic styled 500 error page without technical details
- `app.js` (updated) — Added catch-all 404 handler and 4-parameter 500 error-handling middleware
- `README.md` (updated) — Documented Task 3 files and routes

### Task 4 - Sessions and Add to Cart
- `package.json` (updated) — Added `express-session` and `connect-flash`
- `routes/cartRoutes.js` (new) — Added `POST /cart/add/:id` with session cart storage, `Q = 6` & stock limit checks, flash messages, and post/redirect/get
- `app.js` (updated) — Configured `express.urlencoded`, `express-session` (`httpOnly`, `sameSite: 'lax'`, 1 hour `maxAge`), `connect-flash`, `res.locals`, and `/cart` router
- `views/partials/header.ejs` (updated) — Displays live `cartCount` badge and success/error flash messages
- `views/index.ejs` (updated) — Replaced card buttons with `POST /cart/add/:id` HTML forms
- `views/product.ejs` (updated) — Added `POST /cart/add/:id` HTML form with `qty` input
- `README.md` (updated) — Documented Task 4 routes and files

### Task 5 - Cart page
- `routes/cartRoutes.js` (updated) — Added `GET /cart` with single `$in` MongoDB query and server-side subtotal, shipping (Rs. 200 or `"Free"` at `T = 300`), and grand total via array methods
- `views/cart.ejs` (new) — Styled cart page with item table, order summary, `"Add Rs. X more for free shipping"` banner, and `"Your cart is empty"` state
- `README.md` (updated) — Documented Task 5 route and files

### Task 6 - Update and remove
- `routes/cartRoutes.js` (updated) — Added `POST /cart/update/:id`, `POST /cart/remove/:id`, `POST /cart/clear`, and safe deletion cleanup with flash message inside `GET /cart`
- `views/cart.ejs` (updated) — Added per-row quantity input + `"Update"` button, `"Remove"` button, and `"Clear cart"` button
- `README.md` (updated) — Documented Task 6 routes and files

### Task 7 - Custom middleware
- `middleware/requestLogger.js` (new) — Custom logger printing method, URL, status code, and response time in ms on `finish`
- `middleware/cartLocals.js` (new) — Extracted custom middleware setting `res.locals.cartCount` and `res.locals.flash` before routes
- `app.js` (updated) — Registered `requestLogger` first and `cartLocals` before routes
- `README.md` (updated) — Documented custom middleware and Task 7 files

## AI Tools Used
- Gemini
