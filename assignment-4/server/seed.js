// Seed script: populates MongoDB with the 8 products from Assignment 3
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/priceoye_db";

const sampleProducts = [
  {
    id: 1,
    name: "KM-6330 3 In 1 Grooming Kit",
    category: "Trimmers",
    price: 1749,
    oldPrice: 3000,
    discount: "42% OFF",
    rating: 4.8,
    reviews: 139,
    badge: "Fast Delivery",
    badgeIcon: "bi-lightning-charge-fill",
    image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1621607512214-68297480165e?w=500&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1622774161048-963a7a988d87?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "3-in-1 multi-functional grooming kit (Beard, Nose, Precision Trimmer).",
      "Stainless steel high-precision blades for snag-free cutting.",
      "Rechargeable battery with up to 60 minutes of cordless runtime.",
      "Ergonomic lightweight design for comfortable handling."
    ],
    specs: {
      Brand: "Kemei",
      Model: "KM-6330",
      "Blade Material": "Stainless Steel",
      "Charging Time": "8 Hours",
      "Operating Time": "60 Minutes",
      Warranty: "7 Days Replacement Warranty"
    }
  },
  {
    id: 2,
    name: "Audionic Airbud 55 TWS Wireless",
    category: "Earbuds",
    price: 3899,
    oldPrice: 6000,
    discount: "35% OFF",
    rating: 4.7,
    reviews: 95,
    badge: "Fast Delivery",
    badgeIcon: "bi-lightning-charge-fill",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "True Wireless Stereo (TWS) with Bluetooth 5.3 connectivity.",
      "Up to 24 hours total playback with charging case.",
      "Touch controls for music, calls, and voice assistant.",
      "Lightweight ergonomic fit for all-day comfort."
    ],
    specs: {
      Brand: "Audionic",
      Model: "Airbud 55",
      Bluetooth: "5.3",
      "Battery Life": "24 Hours (with case)",
      "Charging Port": "USB Type-C",
      Warranty: "6 Months Brand Warranty"
    }
  },
  {
    id: 3,
    name: "Redmi Watch 3 Active Bluetooth",
    category: "Smart Watches",
    price: 7999,
    oldPrice: 10000,
    discount: "20% OFF",
    rating: 4.9,
    reviews: 210,
    badge: "Fast Delivery",
    badgeIcon: "bi-lightning-charge-fill",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "Large 1.83-inch LCD display with clear outdoor visibility.",
      "Bluetooth phone calling support with built-in mic and speaker.",
      "100+ fitness and sports modes with 5ATM water resistance.",
      "Up to 12 days of battery life under typical usage."
    ],
    specs: {
      Brand: "Xiaomi Redmi",
      Model: "Watch 3 Active",
      Display: "1.83-inch LCD",
      "Water Resistance": "5ATM",
      "Battery Life": "Up to 12 Days",
      Warranty: "1 Year Official Warranty"
    }
  },
  {
    id: 4,
    name: "Infinix Note 40 Pro (8GB-256GB)",
    category: "Mobiles",
    price: 52999,
    oldPrice: 62000,
    discount: "15% OFF",
    rating: 4.6,
    reviews: 340,
    badge: "Official Warranty",
    badgeIcon: "bi-shield-check",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "6.78-inch 120Hz curved AMOLED display.",
      "108MP OIS super-zoom main camera.",
      "70W All-Round FastCharge 2.0 with 5000mAh battery.",
      "PTA approved with official brand warranty."
    ],
    specs: {
      Brand: "Infinix",
      Model: "Note 40 Pro",
      "RAM / Storage": "8GB / 256GB",
      Display: "6.78-inch 120Hz AMOLED",
      Battery: "5000mAh (70W Fast Charge)",
      Warranty: "1 Year Official Warranty"
    }
  },
  {
    id: 5,
    name: "Romoss 20000mAh Fast Power Bank",
    category: "Power Banks",
    price: 4499,
    oldPrice: 9000,
    discount: "50% OFF",
    rating: 4.5,
    reviews: 82,
    badge: "Fast Delivery",
    badgeIcon: "bi-lightning-charge-fill",
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "High-capacity 20000mAh lithium-polymer battery.",
      "Dual USB output and USB Type-C fast charging.",
      "Built-in overcharge, short-circuit, and temperature protection.",
      "LED indicator to check remaining battery level."
    ],
    specs: {
      Brand: "Romoss",
      Capacity: "20000mAh",
      Input: "Micro USB / USB-C",
      Output: "2x USB-A, 1x USB-C",
      "Fast Charge": "18W / 20W PD",
      Warranty: "6 Months Brand Warranty"
    }
  },
  {
    id: 6,
    name: "Sony WH-CH520 Wireless Headphones",
    category: "Earbuds",
    price: 11499,
    oldPrice: 16500,
    discount: "30% OFF",
    rating: 4.8,
    reviews: 120,
    badge: "Fast Delivery",
    badgeIcon: "bi-lightning-charge-fill",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "Up to 50 hours of battery life with quick charging.",
      "DSEE restores high-frequency sound lost in compression.",
      "Multipoint connection lets you switch between two devices.",
      "Lightweight swivel design for easy travel."
    ],
    specs: {
      Brand: "Sony",
      Model: "WH-CH520",
      Type: "On-Ear Wireless",
      "Battery Life": "Up to 50 Hours",
      Charging: "USB Type-C",
      Warranty: "1 Year Official Warranty"
    }
  },
  {
    id: 7,
    name: "JBL GO 3 Portable Bluetooth Speaker",
    category: "Speakers",
    price: 8999,
    oldPrice: 12500,
    discount: "28% OFF",
    rating: 4.7,
    reviews: 67,
    badge: "Official Warranty",
    badgeIcon: "bi-shield-check",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "Rich JBL Pro Sound with punchy bass in a compact body.",
      "IP67 waterproof and dustproof for outdoor use.",
      "Wireless Bluetooth 5.1 streaming.",
      "Up to 5 hours of playtime on a single charge."
    ],
    specs: {
      Brand: "JBL",
      Model: "GO 3",
      "Waterproof Rating": "IP67",
      Bluetooth: "5.1",
      Playtime: "Up to 5 Hours",
      Warranty: "1 Year Official Warranty"
    }
  },
  {
    id: 8,
    name: "Anker 20W PD Fast Wall Charger",
    category: "Power Banks",
    price: 2449,
    oldPrice: 3000,
    discount: "18% OFF",
    rating: 4.9,
    reviews: 180,
    badge: "Fast Delivery",
    badgeIcon: "bi-lightning-charge-fill",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&auto=format&fit=crop&q=80"
    ],
    features: [
      "20W Power Delivery fast charging for iPhone and Android.",
      "Ultra-compact PowerPort III Nano design.",
      "MultiProtect safety system protects against overheating.",
      "Universal compatibility with USB-C devices."
    ],
    specs: {
      Brand: "Anker",
      Model: "PowerPort III Nano 20W",
      "Output Power": "20W Max",
      Port: "1x USB Type-C",
      Safety: "MultiProtect",
      Warranty: "18 Months Brand Warranty"
    }
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB:", MONGO_URI);

    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} products successfully.`);
  } catch (err) {
    console.error("Seed error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
