require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

// Personal number from FA24-BCS-103:
// N = 3, P = (N mod 5) + 8 = 11
const PRODUCT_COUNT = 11;

const products = [
  {
    name: 'KM-6330 3 In 1 Grooming Kit',
    price: 1749,
    category: 'Trimmers',
    image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=400&auto=format&fit=crop',
    description: '3-in-1 multi-functional grooming kit with beard, nose, and precision trimmer attachments, stainless steel blades, and up to 60 minutes of cordless runtime.',
    stock: 15
  },
  {
    name: 'Audionic Airbud 55 TWS Wireless',
    price: 3899,
    category: 'Earbuds',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&auto=format&fit=crop',
    description: 'True wireless stereo earbuds with deep bass, low-latency gaming mode, touch controls, and a compact fast-charging case.',
    stock: 20
  },
  {
    name: 'Redmi Watch 3 Active Bluetooth',
    price: 7999,
    category: 'Smart Watches',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop',
    description: '1.83-inch LCD smartwatch with Bluetooth calling, 100+ fitness modes, heart rate and SpO2 monitoring, and up to 12 days of battery life.',
    stock: 12
  },
  {
    name: 'Infinix Note 40 Pro (8GB-256GB)',
    price: 52999,
    category: 'Mobiles',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop',
    description: '6.78-inch 120Hz AMOLED curved display smartphone with 108MP OIS camera, 70W All-Round FastCharge 2.0, and official PTA approval.',
    stock: 8
  },
  {
    name: 'Romoss 20000mAh Fast Power Bank',
    price: 4499,
    category: 'Power Banks',
    image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&auto=format&fit=crop',
    description: 'High-capacity 20000mAh power bank with dual USB output, USB-C fast charging, LED battery indicator, and multi-layer surge protection.',
    stock: 18
  },
  {
    name: 'Sony WH-CH520 Wireless Headphones',
    price: 11499,
    category: 'Speakers',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&auto=format&fit=crop',
    description: 'Lightweight on-ear Bluetooth headphones with up to 50 hours of battery life, DSEE sound enhancement, and multipoint pairing.',
    stock: 10
  },
  {
    name: 'JBL GO 3 Portable Bluetooth Speaker',
    price: 8999,
    category: 'Speakers',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop',
    description: 'Ultra-portable IP67 waterproof and dustproof Bluetooth speaker delivering bold JBL Pro Sound with integrated carry loop.',
    stock: 9
  },
  {
    name: 'Anker 20W PD Fast Wall Charger',
    price: 2449,
    category: 'Chargers & Accessories',
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&auto=format&fit=crop',
    description: 'Compact 20W Power Delivery USB-C wall adapter engineered for rapid, safe charging across Android and iPhone devices.',
    stock: 25
  },
  {
    name: 'Samsung Galaxy A15 (6GB-128GB)',
    price: 39999,
    category: 'Mobiles',
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&auto=format&fit=crop',
    description: '6.5-inch 90Hz Super AMOLED smartphone with 50MP triple camera setup, 5000mAh battery, and official 1-year Samsung Pakistan warranty.',
    stock: 5
  },
  {
    name: 'Baseus USB-C Braided Cable 1m',
    price: 249,
    category: 'Chargers & Accessories',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&auto=format&fit=crop',
    description: 'Durable nylon-braided 1-meter USB-C charging and data cable supporting fast charge and reinforced stress-relief connectors.',
    stock: 30
  },
  {
    name: 'Ronin R-140 Wireless Neckband',
    price: 1999,
    category: 'Earbuds',
    image: 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?w=400&auto=format&fit=crop',
    description: 'Magnetic wireless neckband earphones with clear HD mic, water-resistant design, and long standby time for daily commutes.',
    stock: 0
  }
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB connection failed: MONGO_URI is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    if (products.length !== PRODUCT_COUNT) {
      throw new Error(`Expected exactly ${PRODUCT_COUNT} products, found ${products.length}`);
    }

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);

    console.log(`Seed complete: deleted old products and inserted ${inserted.length} products.`);
  } catch (err) {
    console.error('Database seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
