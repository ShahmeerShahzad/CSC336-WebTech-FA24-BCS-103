// Custom middleware to expose cartCount and flash messages to all EJS views
// Must be registered AFTER express-session and connect-flash, and BEFORE routes
function cartLocals(req, res, next) {
  const cart = Array.isArray(req.session && req.session.cart)
    ? req.session.cart
    : [];

  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  res.locals.flash = {
    success: req.flash ? req.flash('success') : [],
    error: req.flash ? req.flash('error') : []
  };

  next();
}

module.exports = cartLocals;
