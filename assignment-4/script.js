/* =========================================================
   PriceOye Clone - Assignment 4 Frontend JavaScript (ES6+)
   Connects to Node.js / Express + MongoDB REST API
   ========================================================= */

// Works whether served directly by Express (port 5000) or via VS Code Live Server
const API_BASE =
  window.location.port === "5000" ? "/api" : "http://localhost:5000/api";

const CART_KEY = "priceoye_cart";
const TOKEN_KEY = "priceoye_token";
const USER_KEY = "priceoye_user";

let products = [];
let cart = loadCart();

/* ---------------------------------------------------------
   1. STORAGE, AUTH & HELPER FUNCTIONS
   --------------------------------------------------------- */

function loadCart() {
  const saved = localStorage.getItem(CART_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  const saved = localStorage.getItem(USER_KEY);
  return saved ? JSON.parse(saved) : null;
}

function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function formatPrice(amount) {
  return `Rs ${Number(amount).toLocaleString("en-PK")}`;
}

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;
}

// Show Login/Register links OR logged-in user name + Logout button in header
function updateAuthNav() {
  const authNav = document.getElementById("auth-nav");
  if (!authNav) return;

  const user = getUser();
  if (user && getToken()) {
    authNav.innerHTML = `
      <span class="small d-none d-md-inline text-white">
        <i class="bi bi-person-check-fill me-1"></i>${user.name}
      </span>
      <button type="button" id="logout-btn" class="btn btn-outline-light btn-sm py-0 px-2">
        Logout
      </button>
    `;
    document.getElementById("logout-btn").addEventListener("click", () => {
      clearAuth();
      updateAuthNav();
      showToast("Logged out successfully");
      if (document.getElementById("login-prompt")) {
        updateLoginPrompt();
      }
    });
  } else {
    authNav.innerHTML = `
      <a href="login.html" class="btn btn-light btn-sm text-primary fw-semibold py-0 px-2">Login</a>
      <a href="register.html" class="btn btn-outline-light btn-sm py-0 px-2 d-none d-sm-inline-block">Register</a>
    `;
  }
}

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

function addToCart(productId, qty = 1) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
    });
  }

  saveCart();
  updateCartBadge();
  showToast(`Added "${product.name}" to cart`);
}

/* ---------------------------------------------------------
   2. FETCH API - LOAD PRODUCTS FROM BACKEND DATABASE
   --------------------------------------------------------- */

async function fetchAllProducts() {
  try {
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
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
            Could not connect to the backend API at <code>${API_BASE}/products</code>.
            Make sure MongoDB and the Express server (<code>npm start</code> inside <code>server/</code>) are running.
          </div>
        </div>
      `;
    }
    return [];
  }
}

async function fetchProductById(id) {
  const response = await fetch(`${API_BASE}/products/${id}`);
  if (!response.ok) {
    throw new Error(`Product not found (status ${response.status})`);
  }
  const product = await response.json();
  // Keep product in memory so Add to Cart works on product.html
  if (!products.find((p) => p.id === product.id)) {
    products.push(product);
  }
  return product;
}

/* ---------------------------------------------------------
   3. HOME PAGE (index.html)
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
              <button type="button" class="btn btn-primary btn-sm w-100 mt-2 rounded-2 fw-semibold add-to-cart-btn" data-id="${product.id}">
                <i class="bi bi-cart-plus me-1"></i> Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  container.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.id), 1));
  });
}

function setupHomeFilters() {
  const searchInput = document.getElementById("search-input");
  const categoryLinks = document.querySelectorAll(".category-link");
  const viewAllBtn = document.getElementById("view-all-btn");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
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
   4. PRODUCT DETAIL PAGE (product.html -> GET /api/products/:id)
   --------------------------------------------------------- */

async function loadProductDetailPage() {
  const container = document.getElementById("product-detail-container");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id")) || 1;

  try {
    const product = await fetchProductById(productId);
    document.title = `${product.name} - PriceOye Clone`;

    const crumbCat = document.getElementById("crumb-category");
    const crumbName = document.getElementById("crumb-name");
    if (crumbCat) crumbCat.textContent = product.category;
    if (crumbName) crumbName.textContent = product.name;

    const savings = product.oldPrice - product.price;
    const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image];
    const specsObj = product.specs || {};

    const thumbsHtml = gallery
      .map(
        (imgUrl, index) =>
          `<img src="${imgUrl}" class="po-thumb ${index === 0 ? "active" : ""}" alt="View ${index + 1}">`
      )
      .join("");

    const featuresHtml = (product.features || [])
      .map((feat) => `<li>${feat}</li>`)
      .join("");

    const specsHtml = Object.entries(specsObj)
      .map(([label, value]) => `<tr><th style="width:30%;">${label}</th><td>${value}</td></tr>`)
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
              <div class="text-warning"><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i></div>
              <span class="fw-bold">${product.rating}</span>
              <span class="text-muted">| ${product.reviews} Ratings &amp; Reviews</span>
            </div>
            <div class="p-3 bg-light rounded-3 mb-3">
              <div class="d-flex flex-wrap align-items-baseline gap-3">
                <span class="display-6 fw-bold text-dark">${formatPrice(product.price)}</span>
                <span class="text-muted text-decoration-line-through fs-5">${formatPrice(product.oldPrice)}</span>
                <span class="badge bg-danger">Save ${formatPrice(savings)}</span>
              </div>
              <span class="badge bg-success-subtle text-success mt-2"><i class="bi bi-check-circle-fill me-1"></i> In Stock - Ready to Ship</span>
            </div>
            <div class="mb-4">
              <h2 class="h6 fw-bold">Key Features:</h2>
              <ul class="small text-secondary ps-3 mb-0">${featuresHtml}</ul>
            </div>
            <div class="mt-auto pt-3 border-top">
              <div class="d-flex align-items-center gap-3 mb-3">
                <label for="quantitySelect" class="fw-semibold small">Quantity:</label>
                <input type="number" id="quantitySelect" class="form-control form-control-sm text-center" value="1" min="1" max="10" style="width:75px;">
              </div>
              <div class="d-flex flex-column flex-sm-row gap-2">
                <button id="buy-now-btn" class="btn btn-warning btn-lg flex-fill fw-bold shadow-sm" type="button"><i class="bi bi-lightning-charge-fill me-1"></i> Buy Now</button>
                <button id="pdp-add-cart-btn" class="btn btn-primary btn-lg flex-fill fw-bold shadow-sm" type="button"><i class="bi bi-cart-plus-fill me-1"></i> Add to Cart</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="bg-white p-3 p-md-4 rounded-3 shadow-sm mt-4">
        <h2 class="h5 fw-bold mb-3">Product Specifications</h2>
        <div class="table-responsive">
          <table class="table table-striped table-bordered small mb-0"><tbody>${specsHtml}</tbody></table>
        </div>
      </div>
    `;

    const mainImg = document.getElementById("main-pdp-img");
    const thumbs = container.querySelectorAll(".po-thumb");
    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        thumbs.forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
        mainImg.src = thumb.src;
      });
    });

    const qtyInput = document.getElementById("quantitySelect");
    document.getElementById("pdp-add-cart-btn").addEventListener("click", () => {
      addToCart(product.id, Math.max(1, Number(qtyInput.value) || 1));
    });
    document.getElementById("buy-now-btn").addEventListener("click", () => {
      addToCart(product.id, Math.max(1, Number(qtyInput.value) || 1));
      window.location.href = "cart.html";
    });
  } catch (error) {
    console.error("Error loading product detail:", error);
    container.innerHTML = `
      <div class="alert alert-danger" role="alert">
        Could not load product details from the backend API.
      </div>
    `;
  }
}

/* ---------------------------------------------------------
   5. CART PAGE & PROTECTED CHECKOUT (POST /api/orders)
   --------------------------------------------------------- */

function updateLoginPrompt() {
  const prompt = document.getElementById("login-prompt");
  if (!prompt) return;

  const user = getUser();
  if (user && getToken()) {
    prompt.className = "alert alert-success small py-2 mb-3";
    prompt.innerHTML = `<i class="bi bi-shield-check me-1"></i> Logged in as <strong>${user.name}</strong> (${user.email}).`;
    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    if (nameInput && !nameInput.value) nameInput.value = user.name;
    if (emailInput && !emailInput.value) emailInput.value = user.email;
  } else {
    prompt.className = "alert alert-warning small py-2 mb-3";
    prompt.innerHTML = `<i class="bi bi-lock-fill me-1"></i> Please <a href="login.html" class="fw-bold">log in</a> before placing an order (protected API route).`;
  }
}

function renderCart() {
  const listContainer = document.getElementById("cart-items-container");
  const summaryCount = document.getElementById("summary-item-count");
  const summaryTotal = document.getElementById("summary-total");
  const clearBtn = document.getElementById("clear-cart-btn");
  if (!listContainer) return;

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

  listContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 py-3 border-bottom">
        <div class="d-flex align-items-center gap-3">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div>
            <a href="product.html?id=${item.id}" class="fw-semibold text-dark text-decoration-none d-block">${item.name}</a>
            <span class="text-muted small">${formatPrice(item.price)} each</span>
          </div>
        </div>
        <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-outline-secondary btn-sm qty-btn decrease-btn" data-id="${item.id}">-</button>
            <span class="fw-bold px-2">${item.qty}</span>
            <button type="button" class="btn btn-outline-secondary btn-sm qty-btn increase-btn" data-id="${item.id}">+</button>
          </div>
          <div class="text-end" style="min-width:105px;">
            <div class="fw-bold text-dark">${formatPrice(item.price * item.qty)}</div>
          </div>
          <button type="button" class="btn btn-outline-danger btn-sm remove-btn" data-id="${item.id}">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    `
    )
    .join("");

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const grandTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (summaryCount) summaryCount.textContent = totalCount;
  if (summaryTotal) summaryTotal.textContent = formatPrice(grandTotal);

  listContainer.querySelectorAll(".increase-btn").forEach((btn) =>
    btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), 1))
  );
  listContainer.querySelectorAll(".decrease-btn").forEach((btn) =>
    btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), -1))
  );
  listContainer.querySelectorAll(".remove-btn").forEach((btn) =>
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)))
  );
}

function changeQuantity(productId, delta) {
  cart = cart
    .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  saveCart();
  updateCartBadge();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartBadge();
  renderCart();
}

function setupCheckoutForm() {
  const form = document.getElementById("checkout-form");
  const clearBtn = document.getElementById("clear-cart-btn");
  if (!form) return;

  updateLoginPrompt();

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      cart = [];
      saveCart();
      updateCartBadge();
      renderCart();
    });
  }

  const nameRegex = /^[A-Za-z\s]{3,}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^(\+92|0)?3\d{9}$/;
  const addressRegex = /^.{10,}$/;

  function setError(inputId, errorId, msg) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    err.textContent = msg;
  }

  function clearError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    err.textContent = "";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const alertBox = document.getElementById("order-alert");
    alertBox.className = "d-none";

    if (cart.length === 0) {
      alertBox.className = "alert alert-warning mt-3";
      alertBox.textContent = "Your cart is empty. Add at least one product first.";
      return;
    }

    const token = getToken();
    if (!token) {
      alertBox.className = "alert alert-danger mt-3";
      alertBox.innerHTML = `You must be <a href="login.html" class="fw-bold">logged in</a> to place an order.`;
      return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const phone = document.getElementById("customer-phone").value.trim().replace(/[\s-]/g, "");
    const address = document.getElementById("customer-address").value.trim();

    let isValid = true;
    if (!nameRegex.test(name)) {
      setError("customer-name", "name-error", "Enter a valid full name (at least 3 letters).");
      isValid = false;
    } else clearError("customer-name", "name-error");

    if (!emailRegex.test(email)) {
      setError("customer-email", "email-error", "Enter a valid email address.");
      isValid = false;
    } else clearError("customer-email", "email-error");

    if (!phoneRegex.test(phone)) {
      setError("customer-phone", "phone-error", "Enter a valid Pakistani phone number (e.g., 03001234567).");
      isValid = false;
    } else clearError("customer-phone", "phone-error");

    if (!addressRegex.test(address)) {
      setError("customer-address", "address-error", "Enter a complete address (at least 10 characters).");
      isValid = false;
    } else clearError("customer-address", "address-error");

    if (!isValid) return;

    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // JWT header required by authMiddleware
        },
        body: JSON.stringify({
          items: cart.map((item) => ({ id: item.id, qty: item.qty })),
          shippingDetails: { name, email, phone, address },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alertBox.className = "alert alert-danger mt-3";
        alertBox.textContent = data.error || "Could not place order.";
        return;
      }

      cart = [];
      saveCart();
      updateCartBadge();
      renderCart();
      form.reset();
      form.querySelectorAll(".is-valid").forEach((el) => el.classList.remove("is-valid"));
      updateLoginPrompt();

      alertBox.className = "alert alert-success mt-3";
      alertBox.innerHTML = `
        <strong>Order Saved to Database!</strong><br>
        Order ID: <code>${data.orderId}</code><br>
        Items: <strong>${data.itemCount}</strong> | Total: <strong>${formatPrice(data.totalAmount)}</strong>
      `;
    } catch (error) {
      console.error("Order submission error:", error);
      alertBox.className = "alert alert-danger mt-3";
      alertBox.textContent = "Network error: Could not reach the backend server.";
    }
  });
}

/* ---------------------------------------------------------
   6. LOGIN & REGISTER FORMS
   --------------------------------------------------------- */

function setupLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const alertBox = document.getElementById("auth-alert");
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    alertBox.className = "d-none";

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        alertBox.className = "alert alert-danger mt-3";
        alertBox.textContent = data.error || "Login failed.";
        return;
      }

      setAuth(data.token, data.user);
      alertBox.className = "alert alert-success mt-3";
      alertBox.textContent = "Login successful! Redirecting...";
      setTimeout(() => (window.location.href = "index.html"), 700);
    } catch (error) {
      console.error("Login error:", error);
      alertBox.className = "alert alert-danger mt-3";
      alertBox.textContent = "Could not connect to backend server.";
    }
  });
}

function setupRegisterForm() {
  const form = document.getElementById("register-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const alertBox = document.getElementById("auth-alert");
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    alertBox.className = "d-none";

    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        alertBox.className = "alert alert-danger mt-3";
        alertBox.textContent = data.error || "Registration failed.";
        return;
      }

      setAuth(data.token, data.user);
      alertBox.className = "alert alert-success mt-3";
      alertBox.textContent = "Account created! Redirecting...";
      setTimeout(() => (window.location.href = "index.html"), 700);
    } catch (error) {
      console.error("Register error:", error);
      alertBox.className = "alert alert-danger mt-3";
      alertBox.textContent = "Could not connect to backend server.";
    }
  });
}

/* ---------------------------------------------------------
   7. INITIALIZE APP ON PAGE LOAD
   --------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", async () => {
  updateCartBadge();
  updateAuthNav();

  if (document.getElementById("products-container")) {
    await fetchAllProducts();
    renderProductGrid(products);
    setupHomeFilters();
  }

  if (document.getElementById("product-detail-container")) {
    await loadProductDetailPage();
  }

  if (document.getElementById("cart-items-container")) {
    renderCart();
    setupCheckoutForm();
  }

  setupLoginForm();
  setupRegisterForm();
});
