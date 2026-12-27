const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors()); // Allow index.html to fetch from a different origin/file

const products = [
  { id: 1, name: "KM-6330 3 In 1 Grooming Kit", price: 1749 },
  { id: 2, name: "Audionic Airbud 55 TWS Wireless", price: 3899 },
  { id: 3, name: "Redmi Watch 3 Active Bluetooth", price: 7999 },
  { id: 4, name: "Infinix Note 40 Pro (8GB-256GB)", price: 52999 },
  { id: 5, name: "Romoss 20000mAh Fast Power Bank", price: 4499 }
];

// Single route: returns all products as JSON with HTTP 200
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/products`);
});
