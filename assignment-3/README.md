# CSC336-WebTech-FA24-BCS-103 — Assignment 3

**Student Name:** Shahmeer Shahzad  
**Reg. No.:** FA24-BCS-103  
**Section:** FA24-BCS-A  

Same reference site as Assignment 2: **priceoye.pk** (`https://priceoye.pk/`).

## How to Run Locally
Because `script.js` uses the **Fetch API** to load `products.json`, browsers block `fetch()` if you open `index.html` directly via `file://`.
1. Open the `assignment-3/` folder in **VS Code**.
2. Right-click `index.html` and click **Open with Live Server** (or run `python3 -m http.server 8000` in this folder and visit `http://localhost:8000`).

## Files Included
- `index.html` — Homepage with search bar, category filters, cart count badge, and empty product grid populated dynamically from `products.json`.
- `product.html` — Product detail page that reads `?id=` from the URL, loads the matching product from `products.json`, and allows switching thumbnails and adding to cart.
- `cart.html` — Shopping cart and checkout page showing cart items, `+`/`-` quantity buttons, remove item button, running total, and a regex-validated checkout form.
- `styles.css` — Custom styling complementing Bootstrap 5.
- `products.json` — Product catalog data (8 products moved out of static HTML).
- `script.js` — Plain ES6+ JavaScript implementing:
  - In-memory cart array synced with `localStorage` so items persist across pages.
  - `fetch()` with `async`/`await` and `try`/`catch` to load `products.json`.
  - Array methods: `map()` to render cards/rows, `filter()` to search/remove items, and `reduce()` to calculate total item count and running total.
  - Regular expressions to validate Name, Email, Pakistani Phone Number (`03XXXXXXXXX` / `+923XXXXXXXXX`), and Address.
