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

    // Separate valid items from items deleted from MongoDB
    const validCart = [];
    const items = [];
    let droppedCount = 0;

    cart.forEach((entry) => {
      const product = productMap.get(entry.productId);
      if (!product) {
        droppedCount += 1;
        return;
      }
      validCart.push(entry);
      items.push({
        product,
        qty: entry.qty,
        lineTotal: product.price * entry.qty
      });
    });

    // Drop deleted products from session cart and notify the user immediately
    if (droppedCount > 0) {
      req.session.cart = validCart;
      res.locals.cartCount = validCart.reduce((sum, item) => sum + item.qty, 0);
      const notice =
        droppedCount === 1
          ? '1 item in your cart was removed because it is no longer available.'
          : `${droppedCount} items in your cart were removed because they are no longer available.`;
      if (!res.locals.flash) {
        res.locals.flash = { success: [], error: [] };
      }
      res.locals.flash.error.push(notice);
    }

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

    const rawQty = req.body.qty;
    const qtyToAdd = rawQty !== undefined ? parseInt(rawQty, 10) : 1;

    if (Number.isNaN(qtyToAdd) || qtyToAdd < 1) {
      req.flash('error', 'Quantity must be at least 1.');
      return redirectBack(req, res);
    }

    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    const existingItem = req.session.cart.find(
      (item) => item.productId === product._id.toString()
    );
    const currentQty = existingItem ? existingItem.qty : 0;
    const newQty = currentQty + qtyToAdd;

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

// POST /cart/update/:id - Update quantity of an item in the cart
router.post('/update/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!Array.isArray(req.session.cart)) {
      req.session.cart = [];
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('error', 'Invalid product ID.');
      return res.redirect('/cart');
    }

    const newQty = parseInt(req.body.qty, 10);

    if (Number.isNaN(newQty)) {
      req.flash('error', 'Please enter a valid quantity.');
      return res.redirect('/cart');
    }

    // Quantity of 0 or less removes the item
    if (newQty <= 0) {
      req.session.cart = req.session.cart.filter((item) => item.productId !== id);
      req.flash('success', 'Item removed from cart.');
      return res.redirect('/cart');
    }

    const product = await Product.findById(id);

    if (!product) {
      req.session.cart = req.session.cart.filter((item) => item.productId !== id);
      req.flash(
        'error',
        'That product is no longer available and was removed from your cart.'
      );
      return res.redirect('/cart');
    }

    if (product.stock <= 0) {
      req.session.cart = req.session.cart.filter((item) => item.productId !== id);
      req.flash(
        'error',
        `${product.name} is out of stock and was removed from your cart.`
      );
      return res.redirect('/cart');
    }

    const limit = Math.min(MAX_QTY_PER_ITEM, product.stock);
    if (newQty > limit) {
      const reason =
        product.stock < MAX_QTY_PER_ITEM
          ? `only ${product.stock} in stock`
          : `maximum limit of ${MAX_QTY_PER_ITEM} per product`;
      req.flash(
        'error',
        `Cannot update ${product.name} to ${newQty} — cart limit is ${limit} (${reason}).`
      );
      return res.redirect('/cart');
    }

    const existingItem = req.session.cart.find((item) => item.productId === id);
    if (existingItem) {
      existingItem.qty = newQty;
    } else {
      req.session.cart.push({ productId: id, qty: newQty });
    }

    req.flash('success', `Updated ${product.name} quantity to ${newQty}.`);
    return res.redirect('/cart');
  } catch (err) {
    next(err);
  }
});

// POST /cart/remove/:id - Remove a single item from the cart
router.post('/remove/:id', (req, res) => {
  const { id } = req.params;
  const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
  req.session.cart = cart.filter((item) => item.productId !== id);
  req.flash('success', 'Item removed from cart.');
  return res.redirect('/cart');
});

// POST /cart/clear - Empty the entire cart
router.post('/clear', (req, res) => {
  req.session.cart = [];
  req.flash('success', 'Cart cleared.');
  return res.redirect('/cart');
});

module.exports = router;
