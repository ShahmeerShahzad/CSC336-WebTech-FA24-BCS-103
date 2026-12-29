const express = require('express');
const router = express.Router();

// GET / - Home page (dynamic database data will be added in Task 3)
router.get('/', (req, res) => {
  res.render('index', {
    title: 'PriceOye Clone - Best Online Shopping in Pakistan'
  });
});

// GET /products/:id - Product detail page (dynamic database data will be added in Task 3)
router.get('/products/:id', (req, res) => {
  res.render('product', {
    title: 'KM-6330 3 In 1 Grooming Kit - PriceOye Clone'
  });
});

module.exports = router;
