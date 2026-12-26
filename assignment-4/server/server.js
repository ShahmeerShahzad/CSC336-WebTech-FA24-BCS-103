/* =========================================================
   PriceOye Clone - Assignment 4 Backend (Node.js + Express + MongoDB)
   Covers: REST APIs, HTTP Status Codes, Custom Middleware,
           Password Hashing (bcryptjs), and JWT Auth
   ========================================================= */

require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Product = require("./models/Product");
const User = require("./models/User");
const Order = require("./models/Order");
const requestLogger = require("./middleware/logger");
const authMiddleware = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/priceoye_db";
const JWT_SECRET = process.env.JWT_SECRET || "priceoye_dev_secret_key";

/* ---------------------------------------------------------
   1. MIDDLEWARE
   --------------------------------------------------------- */
app.use(cors());            // Allow requests from Live Server or other origins
app.use(express.json());    // Parse incoming JSON request bodies
app.use(requestLogger);     // Custom middleware: logs every request

// Also serve the frontend HTML/CSS/JS files directly on http://localhost:5000
app.use(express.static(path.join(__dirname, "..")));

/* ---------------------------------------------------------
   2. PRODUCTS ROUTES (Public)
   --------------------------------------------------------- */

// GET /api/products — List all products from MongoDB
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ id: 1 });
    return res.status(200).json(products);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return res.status(500).json({ error: "Failed to fetch products from database." });
  }
});

// GET /api/products/:id — Get a single product by numeric ID
app.get("/api/products/:id", async (req, res) => {
  const productId = Number(req.params.id);

  if (Number.isNaN(productId) || productId <= 0) {
    return res.status(400).json({ error: "Invalid product ID." });
  }

  try {
    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }
    return res.status(200).json(product);
  } catch (err) {
    console.error("GET /api/products/:id error:", err);
    return res.status(500).json({ error: "Failed to fetch product." });
  }
});

/* ---------------------------------------------------------
   3. AUTH ROUTES (Register & Login with bcrypt + JWT)
   --------------------------------------------------------- */

// Helper to create a signed JWT token
function createToken(user) {
  return jwt.sign(
    { id: user._id, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: "2h" }
  );
}

// POST /api/auth/register — Create a new user account with hashed password
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    // Hash password with bcryptjs before storing in MongoDB
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    const token = createToken(user);

    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return res.status(500).json({ error: "Server error during registration." });
  }
});

// POST /api/auth/login — Verify credentials and return JWT token
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Compare plain password against stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = createToken(user);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return res.status(500).json({ error: "Server error during login." });
  }
});

/* ---------------------------------------------------------
   4. ORDERS ROUTE (Protected by authMiddleware)
   --------------------------------------------------------- */

// POST /api/orders — Only logged-in users can place an order
app.post("/api/orders", authMiddleware, async (req, res) => {
  try {
    const { items, shippingDetails } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Your cart is empty." });
    }

    if (
      !shippingDetails ||
      !shippingDetails.name ||
      !shippingDetails.email ||
      !shippingDetails.phone ||
      !shippingDetails.address
    ) {
      return res.status(400).json({ error: "Complete shipping details are required." });
    }

    // Recompute prices & total from MongoDB (never trust client-sent prices)
    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const dbProduct = await Product.findOne({ id: Number(item.id) });
      if (!dbProduct) {
        return res.status(404).json({ error: `Product ID ${item.id} not found.` });
      }
      const qty = Math.max(1, Number(item.qty) || 1);
      totalAmount += dbProduct.price * qty;
      verifiedItems.push({
        productId: dbProduct.id,
        name: dbProduct.name,
        price: dbProduct.price,
        qty,
      });
    }

    const order = await Order.create({
      user: req.user.id,
      items: verifiedItems,
      totalAmount,
      shippingDetails: {
        name: shippingDetails.name.trim(),
        email: shippingDetails.email.trim(),
        phone: shippingDetails.phone.trim(),
        address: shippingDetails.address.trim(),
      },
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      orderId: order._id,
      totalAmount: order.totalAmount,
      itemCount: verifiedItems.reduce((sum, i) => sum + i.qty, 0),
    });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return res.status(500).json({ error: "Failed to place order." });
  }
});

// Unknown API routes -> 404 JSON response
app.use("/api/*", (req, res) => {
  return res.status(404).json({ error: "API endpoint not found." });
});

/* ---------------------------------------------------------
   5. CONNECT TO MONGODB & START SERVER
   --------------------------------------------------------- */
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB:", MONGO_URI);
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
