const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// Personal number from FA24-BCS-103:
// N = 3, Q = (N mod 5) + 3 = 6
const MAX_QTY_PER_ITEM = 6;

// Helper to safely redirect back to the previous page
function redirectBack(req, res) {
  const referer = req.get('Referer');
  return res.redirect(referer || '/');
}

// POST /cart/add/:id - Add a product (with optional qty) to the session cart
router.post('/add/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('error', 'Product not found.');
      return redirectBack(req, res);
    }

    const product = await Product.findById(id);

    if (!product) {
      req.flash('error', 'Product not found.');
      return redirectBack(req, res);
    }

    if (product.stock <= 0) {
      req.flash('error', `${product.name} is currently out of stock.`);
      return redirectBack(req, res);
    }

    // Read requested quantity (defaults to 1 from card buttons)
    const rawQty = req.body.qty;
    const qtyToAdd = rawQty !== undefined ? parseInt(rawQty, 10) : 1;

    if (Number.isNaN(qtyToAdd) || qtyToAdd < 1) {
      req.flash('error', 'Quantity must be at least 1.');
      return redirectBack(req, res);
    }

    // Initialize cart in server-side session
    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    const existingItem = req.session.cart.find(
      (item) => item.productId === product._id.toString()
    );
    const currentQty = existingItem ? existingItem.qty : 0;
    const newQty = currentQty + qtyToAdd;

    // Enforce both Q (= 6) and available stock
    const limit = Math.min(MAX_QTY_PER_ITEM, product.stock);
    if (newQty > limit) {
      const reason =
        product.stock < MAX_QTY_PER_ITEM
          ? `only ${product.stock} in stock`
          : `maximum limit of ${MAX_QTY_PER_ITEM} per product`;
      req.flash(
        'error',
        `Cannot add ${qtyToAdd} of ${product.name} — cart limit is ${limit} (${reason}).`
      );
      return redirectBack(req, res);
    }

    if (existingItem) {
      existingItem.qty = newQty;
    } else {
      req.session.cart.push({
        productId: product._id.toString(),
        qty: qtyToAdd
      });
    }

    req.flash('success', `${product.name} added to cart`);
    return redirectBack(req, res);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
