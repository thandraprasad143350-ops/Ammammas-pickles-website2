// Ammamma's Pickles frontend
// Change this URL when the backend is deployed.
const API_BASE = "http://localhost:5000";

let products = [];

function getSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("ammammaCart") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let cart = getSavedCart();

const $ = (id) => document.getElementById(id);

const productGrid = $("product-grid");
const cartModal = $("cart-modal");
const cartItems = $("cart-items");
const checkoutForm = $("checkout-form");
const checkoutMessage = $("checkout-message");

function saveCart() {
  localStorage.setItem("ammammaCart", JSON.stringify(cart));
  updateCart();
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Use the new local image only for Chilli Pickle.
// All other products continue using their existing image URLs.
function getProductImage(product) {
  if (String(product.name || "").toLowerCase().includes("chilli")) {
    return "images/chilli-pickle.png";
  }
  return product.image;
}

async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE}/api/products`);

    if (!response.ok) {
      throw new Error("Could not load products from backend.");
    }

    products = await response.json();
    renderProducts();
    updateCart();
  } catch (error) {
    console.error("Product loading error:", error);

    if (productGrid) {
      productGrid.innerHTML =
        `<p class="status-message">${escapeHtml(error.message)}</p>`;
    }
  }
}

function renderProducts() {
  if (!productGrid) return;

  if (!products.length) {
    productGrid.innerHTML =
      '<p class="status-message">No products available.</p>';
    return;
  }

  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <img class="product-image"
        src="${escapeHtml(getProductImage(product))}"
        alt="${escapeHtml(product.name)}"
        onerror="this.src='https://placehold.co/600x400/f4e5cf/65351d?text=Pickle'">

      <div class="product-info">
        <h3>${escapeHtml(product.name)}</h3>
        <p>${escapeHtml(product.description)}</p>

        <div class="product-bottom">
          <span class="price">
            ₹${Number(product.price).toFixed(0)} / ${escapeHtml(product.weight)}
          </span>

          <button class="add-button" data-add="${escapeHtml(product._id)}">
            Add to cart
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  const product = products.find(item => item._id === id);

  if (!product) {
    alert("Product could not be found. Please refresh the page.");
    return;
  }

  const existing = cart.find(item => item.productId === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      productId: id,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    });
  }

  saveCart();

  if (cartModal) {
    cartModal.classList.remove("hidden");
  }
}

function changeQuantity(id, amount) {
  const item = cart.find(item => item.productId === id);
  if (!item) return;

  item.quantity += amount;
  cart = cart.filter(item => item.quantity > 0);
  saveCart();
}

function updateCart() {
  if (!cartItems) return;

  const count = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  if ($("cart-count")) {
    $("cart-count").textContent = count;
  }

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="status-message">Your cart is empty.</p>';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-row">
        <div>
          <strong>${escapeHtml(item.name)}</strong>
          <br>
          ₹${Number(item.price).toFixed(2)} each
        </div>

        <div class="quantity-controls">
          <button data-minus="${escapeHtml(item.productId)}">−</button>
          <span>${Number(item.quantity)}</span>
          <button data-plus="${escapeHtml(item.productId)}">+</button>
        </div>
      </div>
    `).join("");
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity), 0
  );

  if ($("cart-total")) {
    $("cart-total").textContent = `₹${total.toFixed(2)}`;
  }
}

if (productGrid) {
  productGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(button.dataset.add);
  });
}

if ($("open-cart")) {
  $("open-cart").addEventListener("click", () => {
    updateCart();
    cartModal?.classList.remove("hidden");
  });
}

if ($("close-cart")) {
  $("close-cart").addEventListener("click", () => {
    cartModal?.classList.add("hidden");
  });
}

if (cartModal) {
  cartModal.addEventListener("click", event => {
    if (event.target === cartModal) {
      cartModal.classList.add("hidden");
    }
  });
}

if (cartItems) {
  cartItems.addEventListener("click", event => {
    const minus = event.target.closest("[data-minus]");
    const plus = event.target.closest("[data-plus]");

    if (minus) changeQuantity(minus.dataset.minus, -1);
    if (plus) changeQuantity(plus.dataset.plus, 1);
  });
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (cart.length === 0) {
      if (checkoutMessage) {
        checkoutMessage.textContent =
          "Please add products before placing an order.";
      }
      return;
    }

    const form = new FormData(checkoutForm);

    const order = {
      customerName: String(form.get("customerName") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      address: String(form.get("address") || "").trim(),
      items: cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    try {
      if (checkoutMessage) {
        checkoutMessage.textContent = "Submitting your order...";
      }

      const response = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Order submission failed.");
      }

      if (checkoutMessage) {
        checkoutMessage.textContent =
          `Order successful! Your order ID is ${result.orderId}`;
      }

      cart = [];
      saveCart();
      checkoutForm.reset();
    } catch (error) {
      console.error("Order error:", error);

      if (checkoutMessage) {
        checkoutMessage.textContent =
          error.message + " Please check your backend server.";
      }
    }
  });
}

if ($("menu-toggle")) {
  $("menu-toggle").addEventListener("click", () => {
    $("nav-links")?.classList.toggle("open");
  });
}

if ($("year")) {
  $("year").textContent = new Date().getFullYear();
}

updateCart();
loadProducts();
