const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// Personal numbers from FA24-BCS-103:
// N = 3, Q = (N mod 5) + 3 = 6, T = N x 100 = 300
const MAX_QTY_PER_ITEM = 6;
const FREE_SHIPPING_THRESHOLD = 300;
const SHIPPING_COST = 200;

// Helper to safely redirect back to the previous page
function redirectBack(req, res) {
  const referer = req.get('Referer');
  return res.redirect(referer || '/');
}

// GET /cart - Load cart products with one $in query and compute totals on server
router.get('/', async (req, res, next) => {
  try {
    const cart = Array.isArray(req.session.cart) ? req.session.cart : [];

    if (cart.length === 0) {
      return res.render('cart', {
        title: 'Shopping Cart - PriceOye Clone',
        items: [],
        subtotal: 0,
        shipping: 0,
        isFreeShipping: false,
        grandTotal: 0,
        amountForFreeShipping: FREE_SHIPPING_THRESHOLD,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        maxQtyPerItem: MAX_QTY_PER_ITEM
      });
    }

    // One database query using $in
    const productIds = cart
      .map((item) => item.productId)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    // Build cart item rows with server-calculated line totals
    const items = cart
      .map((entry) => {
        const product = productMap.get(entry.productId);
        if (!product) return null;
        return {
          product,
          qty: entry.qty,
          lineTotal: product.price * entry.qty
        };
      })
      .filter(Boolean);

    // Server-side totals using array methods
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
    const shipping = items.length === 0 || isFreeShipping ? 0 : SHIPPING_COST;
    const grandTotal = subtotal + shipping;
    const amountForFreeShipping = isFreeShipping
      ? 0
      : FREE_SHIPPING_THRESHOLD - subtotal;

    res.render('cart', {
      title: 'Shopping Cart - PriceOye Clone',
      items,
      subtotal,
      shipping,
      isFreeShipping,
      grandTotal,
      amountForFreeShipping,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      maxQtyPerItem: MAX_QTY_PER_ITEM
    });
  } catch (err) {
    next(err);
  }
});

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
