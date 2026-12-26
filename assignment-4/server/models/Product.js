const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number, required: true },
    discount: { type: String, required: true },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Number, default: 0 },
    badge: { type: String, default: "Fast Delivery" },
    badgeIcon: { type: String, default: "bi-lightning-charge-fill" },
    image: { type: String, required: true },
    gallery: [{ type: String }],
    features: [{ type: String }],
    specs: { type: Map, of: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
