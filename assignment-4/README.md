# CSC336-WebTech-FA24-BCS-103 — Assignment 4

**Student Name:** Shahmeer Shahzad  
**Reg. No.:** FA24-BCS-103  
**Section:** FA24-BCS-A  

Same reference site as Assignment 2: **priceoye.pk** (`https://priceoye.pk/`).

## Overview
This capstone assignment replaces Assignment 3's static `products.json` with a **Node.js + Express** REST API backed by **MongoDB (Mongoose)**, adds real user accounts with **bcryptjs password hashing**, and protects order placement using **JWT token authentication**.

## Quick Start
1. Start **MongoDB** locally (default: `mongodb://127.0.0.1:27017/priceoye_db`), or copy `server/.env.example` to `server/.env` and update `MONGO_URI`.
2. In a terminal:
   ```bash
   cd server
   npm install
   npm run seed
   npm start
   ```
3. Visit **`http://localhost:5000`** in your browser (Express serves the frontend directly), or open `index.html` with VS Code Live Server (CORS is enabled).

See `server/README.md` for full API route and middleware details.
