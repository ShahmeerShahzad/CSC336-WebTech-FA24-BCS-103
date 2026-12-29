const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// GET / - Home page showing all products from MongoDB
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find();
    res.render('index', {
      title: 'PriceOye Clone - Best Online Shopping in Pakistan',
      products
    });
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Single product detail page
router.get('/products/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).render('404', {
        title: 'Product Not Found - PriceOye Clone',
        message: 'Product not found'
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).render('404', {
        title: 'Product Not Found - PriceOye Clone',
        message: 'Product not found'
      });
    }

    res.render('product', {
      title: `${product.name} - PriceOye Clone`,
      product
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).render('404', {
        title: 'Product Not Found - PriceOye Clone',
        message: 'Product not found'
      });
    }
    next(err);
  }
});

module.exports = router;
