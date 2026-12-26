/* =========================================================
   PriceOye Clone - Assignment 3 JavaScript (ES6+)
   Covers: DOM Manipulation, Events, Array Methods (map/filter/reduce),
           Regular Expressions (Validation), and Fetch API (Async/Await)
   ========================================================= */

// Key used to keep the in-memory cart saved when switching HTML pages
const CART_KEY = "priceoye_cart";

// Global in-memory state arrays
let products = [];
let cart = loadCart();

/* ---------------------------------------------------------
   1. HELPER & CART STORAGE FUNCTIONS (Lecture 11 & 12)
   --------------------------------------------------------- */

// Load cart array from localStorage (returns [] if empty)
function loadCart() {
  const saved = localStorage.getItem(CART_KEY);
  return saved ? JSON.parse(saved) : [];
}

// Save the in-memory cart array back to localStorage
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Format a number as Pakistani Rupees
function formatPrice(amount) {
  return `Rs ${Number(amount).toLocaleString("en-PK")}`;
}

// Update the yellow cart count badge in the header using reduce()
function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;

  // reduce() adds up the quantity of every item in the cart
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;
}

// Show a small popup toast message when an item is added
function showToast(message) {
  let toast = document.getElementById("po-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "po-toast";
    toast.className = "po-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// Add a product to the in-memory cart (default qty = 1)
function addToCart(productId, qty = 1) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  // Check if item is already in the cart
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: qty,
    });
  }

  saveCart();
  updateCartBadge();
  showToast(`Added "${product.name}" to cart`);
}

/* ---------------------------------------------------------
   2. FETCH API - LOAD PRODUCTS FROM JSON (Lecture 15)
   --------------------------------------------------------- */

async function fetchProducts() {
  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error(`Failed to load products.json (Status: ${response.status})`);
    }

    products = await response.json();
    return products;
  } catch (error) {
    console.error("Error fetching products:", error);
    const grid = document.getElementById("products-container");
    if (grid) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="alert alert-danger" role="alert">
            Could not load products. Please open this project using a local server
            (like VS Code <strong>Live Server</strong>) because <code>fetch()</code>
            does not work directly from <code>file://</code>.
          </div>
        </div>
      `;
    }
    return [];
  }
}

/* ---------------------------------------------------------
   3. HOME PAGE (index.html) - RENDER GRID & SEARCH/FILTER
   --------------------------------------------------------- */

function renderProductGrid(list) {
  const container = document.getElementById("products-container");
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-search fs-1 text-muted"></i>
        <p class="text-muted mt-2 mb-0">No matching products found.</p>
      </div>
    `;
    return;
  }

  // map() turns each product object into an HTML card string
  container.innerHTML = list
    .map(
      (product) => `
      <div class="col">
        <div class="card h-100 po-card border-0 shadow-sm rounded-3">
          <span class="badge bg-danger position-absolute top-0 start-0 m-2">${product.discount}</span>
          <a href="product.html?id=${product.id}" class="text-center p-3">
            <img src="${product.image}" class="card-img-top img-fluid po-card-img" alt="${product.name}">
          </a>
          <div class="card-body d-flex flex-column p-2 p-md-3">
            <div class="small text-warning mb-1">
              <i class="bi bi-star-fill"></i>
              <span class="text-dark fw-bold">${product.rating}</span>
              <span class="text-muted">(${product.reviews})</span>
            </div>
            <h3 class="card-title h6 text-truncate mb-1">
              <a href="product.html?id=${product.id}" class="text-dark text-decoration-none fw-semibold">
                ${product.name}
              </a>
            </h3>
            <div class="mt-auto">
              <div class="d-flex align-items-baseline gap-2">
                <span class="fw-bold fs-5 text-dark">${formatPrice(product.price)}</span>
                <span class="text-muted text-decoration-line-through small">${formatPrice(product.oldPrice)}</span>
              </div>
              <span class="badge bg-success-subtle text-success mt-1">
                <i class="bi ${product.badgeIcon}"></i> ${product.badge}
              </span>
              <button
                type="button"
                class="btn btn-primary btn-sm w-100 mt-2 rounded-2 fw-semibold add-to-cart-btn"
                data-id="${product.id}">
                <i class="bi bi-cart-plus me-1"></i> Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  // Attach click event listeners to every "Add to Cart" button
  const buttons = container.querySelectorAll(".add-to-cart-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      addToCart(id, 1);
    });
  });
}

// Wire up live search and category nav filtering on index.html
function setupHomeFilters() {
  const searchInput = document.getElementById("search-input");
  const categoryLinks = document.querySelectorAll(".category-link");
  const viewAllBtn = document.getElementById("view-all-btn");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
      // filter() returns only products matching the search text
      const filtered = products.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );
      renderProductGrid(filtered);
    });
  }

  categoryLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      categoryLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      const category = link.dataset.category;
      const filtered =
        category === "All"
          ? products
          : products.filter((p) => p.category === category);
      renderProductGrid(filtered);
    });
  });

  if (viewAllBtn) {
    viewAllBtn.addEventListener("click", (event) => {
      event.preventDefault();
      if (searchInput) searchInput.value = "";
      categoryLinks.forEach((l) => l.classList.remove("active"));
      renderProductGrid(products);
    });
  }
}

/* ---------------------------------------------------------
   4. PRODUCT DETAIL PAGE (product.html)
   --------------------------------------------------------- */

function renderProductDetail() {
  const container = document.getElementById("product-detail-container");
  if (!container) return;

  // Read ?id= from the URL (default to product 1 if not provided)
  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id")) || 1;
  const product = products.find((p) => p.id === productId) || products[0];
  if (!product) return;

  document.title = `${product.name} - PriceOye Clone`;

  // Update breadcrumb text
  const crumbCat = document.getElementById("crumb-category");
  const crumbName = document.getElementById("crumb-name");
  if (crumbCat) crumbCat.textContent = product.category;
  if (crumbName) crumbName.textContent = product.name;

  const savings = product.oldPrice - product.price;
  const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image];

  const thumbsHtml = gallery
    .map(
      (imgUrl, index) => `
      <img src="${imgUrl}" class="po-thumb ${index === 0 ? "active" : ""}" alt="View ${index + 1}">
    `
    )
    .join("");

  const featuresHtml = product.features
    .map((feat) => `<li>${feat}</li>`)
    .join("");

  const specsHtml = Object.entries(product.specs)
    .map(
      ([label, value]) => `
      <tr>
        <th style="width: 30%;">${label}</th>
        <td>${value}</td>
      </tr>
    `
    )
    .join("");

  container.innerHTML = `
    <div class="bg-white p-3 p-md-4 rounded-3 shadow-sm">
      <div class="row g-4">
        <div class="col-12 col-md-6 col-lg-5">
          <div class="po-pdp-box p-3 border rounded-3 position-relative">
            <span class="badge bg-danger position-absolute top-0 start-0 m-3 z-1">${product.discount}</span>
            <img id="main-pdp-img" src="${gallery[0]}" alt="${product.name}" class="img-fluid po-pdp-img">
          </div>
          ${gallery.length > 1 ? `<div class="po-thumb-container">${thumbsHtml}</div>` : ""}
        </div>

        <div class="col-12 col-md-6 col-lg-7 d-flex flex-column">
          <h1 class="h3 fw-bold text-dark mb-2">${product.name}</h1>

          <div class="d-flex align-items-center gap-2 mb-3">
            <div class="text-warning">
              <i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i>
              <i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i>
              <i class="bi bi-star-fill"></i>
            </div>
            <span class="fw-bold">${product.rating}</span>
            <span class="text-muted">| ${product.reviews} Ratings & Reviews</span>
          </div>

          <div class="p-3 bg-light rounded-3 mb-3">
            <div class="d-flex flex-wrap align-items-baseline gap-3">
              <span class="display-6 fw-bold text-dark">${formatPrice(product.price)}</span>
              <span class="text-muted text-decoration-line-through fs-5">${formatPrice(product.oldPrice)}</span>
              <span class="badge bg-danger">Save ${formatPrice(savings)}</span>
            </div>
            <span class="badge bg-success-subtle text-success mt-2">
              <i class="bi bi-check-circle-fill me-1"></i> In Stock - Ready to Ship
            </span>
          </div>

          <div class="mb-4">
            <h2 class="h6 fw-bold">Key Features:</h2>
            <ul class="small text-secondary ps-3 mb-0">${featuresHtml}</ul>
          </div>

          <div class="mt-auto pt-3 border-top">
            <div class="d-flex align-items-center gap-3 mb-3">
              <label for="quantitySelect" class="fw-semibold small">Quantity:</label>
              <input type="number" id="quantitySelect" class="form-control form-control-sm text-center" value="1" min="1" max="10" style="width: 75px;">
            </div>
            <div class="d-flex flex-column flex-sm-row gap-2">
              <button id="buy-now-btn" class="btn btn-warning btn-lg flex-fill fw-bold shadow-sm" type="button">
                <i class="bi bi-lightning-charge-fill me-1"></i> Buy Now
              </button>
              <button id="pdp-add-cart-btn" class="btn btn-primary btn-lg flex-fill fw-bold shadow-sm" type="button">
                <i class="bi bi-cart-plus-fill me-1"></i> Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white p-3 p-md-4 rounded-3 shadow-sm mt-4">
      <h2 class="h5 fw-bold mb-3">Product Specifications</h2>
      <div class="table-responsive">
        <table class="table table-striped table-bordered small mb-0">
          <tbody>${specsHtml}</tbody>
        </table>
      </div>
    </div>
  `;

  // Thumbnail image switcher
  const mainImg = document.getElementById("main-pdp-img");
  const thumbs = container.querySelectorAll(".po-thumb");
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      thumbs.forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
      mainImg.src = thumb.src;
    });
  });

  // Add to Cart button
  const addBtn = document.getElementById("pdp-add-cart-btn");
  const buyNowBtn = document.getElementById("buy-now-btn");
  const qtyInput = document.getElementById("quantitySelect");

  addBtn.addEventListener("click", () => {
    const qty = Math.max(1, Number(qtyInput.value) || 1);
    addToCart(product.id, qty);
  });

  buyNowBtn.addEventListener("click", () => {
    const qty = Math.max(1, Number(qtyInput.value) || 1);
    addToCart(product.id, qty);
    window.location.href = "cart.html";
  });
}

/* ---------------------------------------------------------
   5. CART PAGE (cart.html) - map / filter / reduce
   --------------------------------------------------------- */

function renderCart() {
  const listContainer = document.getElementById("cart-items-container");
  const summaryCount = document.getElementById("summary-item-count");
  const summaryTotal = document.getElementById("summary-total");
  const clearBtn = document.getElementById("clear-cart-btn");
  if (!listContainer) return;

  // Empty cart view
  if (cart.length === 0) {
    listContainer.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-cart-x display-4 text-muted"></i>
        <h3 class="h5 mt-3 fw-bold">Your cart is empty</h3>
        <p class="text-muted small">Add some products from the store to see them here.</p>
        <a href="index.html" class="btn btn-primary rounded-pill px-4 mt-2">
          <i class="bi bi-arrow-left me-1"></i> Continue Shopping
        </a>
      </div>
    `;
    if (summaryCount) summaryCount.textContent = "0";
    if (summaryTotal) summaryTotal.textContent = "Rs 0";
    if (clearBtn) clearBtn.classList.add("d-none");
    return;
  }

  if (clearBtn) clearBtn.classList.remove("d-none");

  // map() builds one row for each item currently in the cart
  listContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 py-3 border-bottom">
        <div class="d-flex align-items-center gap-3">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div>
            <a href="product.html?id=${item.id}" class="fw-semibold text-dark text-decoration-none d-block">
              ${item.name}
            </a>
            <span class="text-muted small">${formatPrice(item.price)} each</span>
          </div>
        </div>

        <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-outline-secondary btn-sm qty-btn decrease-btn" data-id="${item.id}" aria-label="Decrease quantity">-</button>
            <span class="fw-bold px-2">${item.qty}</span>
            <button type="button" class="btn btn-outline-secondary btn-sm qty-btn increase-btn" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>

          <div class="text-end" style="min-width: 105px;">
            <div class="fw-bold text-dark">${formatPrice(item.price * item.qty)}</div>
          </div>

          <button type="button" class="btn btn-outline-danger btn-sm remove-btn" data-id="${item.id}" aria-label="Remove item">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    `
    )
    .join("");

  // reduce() computes total item count and running total dynamically
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const grandTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (summaryCount) summaryCount.textContent = totalCount;
  if (summaryTotal) summaryTotal.textContent = formatPrice(grandTotal);

  // Attach listeners for +, -, and Remove buttons
  listContainer.querySelectorAll(".increase-btn").forEach((btn) => {
    btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), 1));
  });

  listContainer.querySelectorAll(".decrease-btn").forEach((btn) => {
    btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), -1));
  });

  listContainer.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)));
  });
}

// Increase or decrease quantity; removes the item if quantity hits 0
function changeQuantity(productId, delta) {
  cart = cart
    .map((item) =>
      item.id === productId ? { ...item, qty: item.qty + delta } : item
    )
    .filter((item) => item.qty > 0);

  saveCart();
  updateCartBadge();
  renderCart();
}

// Remove an item using filter()
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartBadge();
  renderCart();
}

/* ---------------------------------------------------------
   6. CHECKOUT FORM VALIDATION WITH REGEX (Lecture 14)
   --------------------------------------------------------- */

function setupCheckoutForm() {
  const form = document.getElementById("checkout-form");
  const clearBtn = document.getElementById("clear-cart-btn");
  if (!form) return;

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      cart = [];
      saveCart();
      updateCartBadge();
      renderCart();
    });
  }

  // Regular expressions for client-side validation
  const nameRegex = /^[A-Za-z\s]{3,}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^(\+92|0)?3\d{9}$/; // Pakistani mobile number e.g. 03001234567 or +923001234567
  const addressRegex = /^.{10,}$/;

  function showFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    errorEl.textContent = message;
  }

  function clearFieldError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    errorEl.textContent = "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // Block normal form reload

    const alertBox = document.getElementById("order-alert");
    alertBox.className = "d-none";

    // Block checkout if cart is empty
    if (cart.length === 0) {
      alertBox.className = "alert alert-warning mt-3";
      alertBox.textContent = "Your cart is empty. Please add at least one product before placing an order.";
      return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const phone = document.getElementById("customer-phone").value.trim().replace(/[\s-]/g, "");
    const address = document.getElementById("customer-address").value.trim();

    let isValid = true;

    if (!nameRegex.test(name)) {
      showFieldError("customer-name", "name-error", "Please enter a valid full name (at least 3 letters, alphabets only).");
      isValid = false;
    } else {
      clearFieldError("customer-name", "name-error");
    }

    if (!emailRegex.test(email)) {
      showFieldError("customer-email", "email-error", "Please enter a valid email address (e.g., name@example.com).");
      isValid = false;
    } else {
      clearFieldError("customer-email", "email-error");
    }

    if (!phoneRegex.test(phone)) {
      showFieldError("customer-phone", "phone-error", "Please enter a valid phone number (e.g., 03001234567 or +923001234567).");
      isValid = false;
    } else {
      clearFieldError("customer-phone", "phone-error");
    }

    if (!addressRegex.test(address)) {
      showFieldError("customer-address", "address-error", "Please enter a complete delivery address (at least 10 characters).");
      isValid = false;
    } else {
      clearFieldError("customer-address", "address-error");
    }

    // Stop submission if any field failed regex validation
    if (!isValid) {
      alertBox.className = "alert alert-danger mt-3";
      alertBox.textContent = "Please fix the highlighted fields before placing your order.";
      return;
    }

    // Calculate final total before clearing cart
    const finalTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);

    // Clear cart after successful order
    cart = [];
    saveCart();
    updateCartBadge();
    renderCart();

    // Reset form styling
    form.reset();
    form.querySelectorAll(".is-valid").forEach((el) => el.classList.remove("is-valid"));

    alertBox.className = "alert alert-success mt-3";
    alertBox.innerHTML = `
      <strong>Order Placed Successfully!</strong><br>
      Thank you, <strong>${name}</strong>. Your order of <strong>${totalCount}</strong> item(s)
      totaling <strong>${formatPrice(finalTotal)}</strong> will be delivered to <strong>${address}</strong>.
    `;
  });
}

/* ---------------------------------------------------------
   7. INITIALIZE APP ON PAGE LOAD
   --------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", async () => {
  // Always keep header cart badge up to date on every page
  updateCartBadge();

  // If we are on index.html or product.html, fetch products.json first
  if (
    document.getElementById("products-container") ||
    document.getElementById("product-detail-container")
  ) {
    await fetchProducts();
    renderProductGrid(products);
    setupHomeFilters();
    renderProductDetail();
  }

  // If we are on cart.html, render the cart and enable checkout validation
  if (document.getElementById("cart-items-container")) {
    renderCart();
    setupCheckoutForm();
  }
});
