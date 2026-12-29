require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static assets from public/
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', productRoutes);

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
