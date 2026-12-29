require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');

const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Parse HTML form bodies
app.use(express.urlencoded({ extended: true }));

// Serve static assets from public/
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration (httpOnly, SameSite=Lax, expires after 1 hour)
app.use(
  session({
    secret: SESSION_SECRET || 'fallback_dev_secret_change_in_env',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000 // 1 hour
    }
  })
);

// Flash messages stored in session
app.use(flash());

// Expose cartCount and flash messages to all views
app.use((req, res, next) => {
  const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
});

// Routes
app.use('/', productRoutes);
app.use('/cart', cartRoutes);

// Catch-all 404 handler for unknown URLs
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Page Not Found - PriceOye Clone',
    message: 'Page not found'
  });
});

// Error-handling middleware (must have 4 parameters and be registered last)
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).render('500', {
    title: 'Server Error - PriceOye Clone'
  });
});

async function startServer() {
  if (!MONGO_URI) {
    console.error('MongoDB connection failed: MONGO_URI is not set in .env');
    process.exit(1);
  }

  if (!SESSION_SECRET) {
    console.error('Session setup failed: SESSION_SECRET is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();
