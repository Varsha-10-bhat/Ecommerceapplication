const CART_KEY = "pixelcart-cart";
const ORDER_KEY = "pixelcart-orders";
const fallbackProducts = [
  {
    id: 1,
    name: "PlayStation 5",
    category: "Console",
    price: 54990,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=80",
    description: "A powerful next-gen console for blockbuster gaming and lightning-fast load times.",
    featured: true
  },
  {
    id: 2,
    name: "Xbox Series X",
    category: "Console",
    price: 52990,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80",
    description: "Experience 4K gaming, quick resume, and rich ecosystem support.",
    featured: true
  },
  {
    id: 3,
    name: "Razer DeathAdder V2",
    category: "Peripheral",
    price: 6990,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80",
    description: "A precise mouse designed for high-speed gameplay and comfort.",
    featured: true
  },
  {
    id: 4,
    name: "Meta Quest 3",
    category: "VR",
    price: 49990,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=900&q=80",
    description: "Step into immersive worlds with crisp visuals and easy setup.",
    featured: false
  },
  {
    id: 5,
    name: "Nintendo Switch OLED",
    category: "Console",
    price: 32990,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80",
    description: "Portable gaming with a vibrant OLED screen and versatile play styles.",
    featured: true
  },
  {
    id: 6,
    name: "Logitech G Pro X Keyboard",
    category: "Peripheral",
    price: 9990,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    description: "Mechanical keyboard built for responsive gaming and customizable RGB lighting.",
    featured: false
  },
  {
    id: 7,
    name: "Samsung 32-inch Odyssey",
    category: "Monitor",
    price: 42990,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    description: "A curved gaming monitor with crisp QHD visuals and ultra-fast refresh.",
    featured: false
  }
];

let products = [];

document.addEventListener("DOMContentLoaded", initSite);

document.addEventListener("click", handleActions);

document.addEventListener("submit", handleFormSubmit);

async function initSite() {
  updateYear();
  updateCartCount();

  try {
    const response = await fetch("data/products.json");
    if (response.ok) {
      products = await response.json();
    } else {
      products = fallbackProducts;
    }
  } catch (error) {
    products = fallbackProducts;
  }

  if (document.getElementById("featured-products")) {
    renderFeaturedProducts();
  }
  if (document.getElementById("product-grid")) {
    renderProductGrid();
  }
  if (document.getElementById("cart-items")) {
    renderCart();
  }
  if (document.getElementById("checkout-summary")) {
    renderCheckoutSummary();
  }
  if (document.getElementById("orders-list")) {
    renderOrders();
  }
  if (document.getElementById("product-details")) {
    renderProductDetails();
  }
}

function handleActions(event) {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) {
    event.preventDefault();
    addToCart(Number(addButton.dataset.id));
    return;
  }

  const qtyButton = event.target.closest(".qty-btn");
  if (qtyButton) {
    updateQuantity(Number(qtyButton.dataset.id), qtyButton.dataset.action);
  }
}

function handleFormSubmit(event) {
  const form = event.target;
  if (form.id !== "checkout-form") return;

  event.preventDefault();
  const cart = getCart();
  if (!cart.length) {
    const message = document.getElementById("checkout-message");
    if (message) {
      message.textContent = "Your cart is empty. Add products before placing an order.";
    }
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 0 ? 199 : 0;
  const total = subtotal + shipping;
  const order = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    customer: {
      name: form.customerName.value,
      email: form.customerEmail.value,
      address: form.customerAddress.value,
      city: form.customerCity.value,
      pin: form.customerPin.value,
    },
    items: cart,
    subtotal,
    shipping,
    total,
  };

  addOrder(order);

  const message = document.getElementById("checkout-message");
  if (message) {
    message.textContent = `Order #${order.id} placed successfully! Thank you for shopping with us.`;
  }

  clearCart();
  renderCheckoutSummary();
  if (document.getElementById("orders-list")) {
    renderOrders();
  }
  form.reset();
}

function updateYear() {
  const yearElements = document.querySelectorAll("#current-year");
  yearElements.forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDER_KEY)) || [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
}

function addOrder(order) {
  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
  updateCartCount();
  renderCart();
  renderCheckoutSummary();
}

function updateQuantity(productId, action) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  if (action === "increase") {
    item.qty += 1;
  } else if (action === "decrease") {
    item.qty -= 1;
  }

  if (item.qty <= 0) {
    const filtered = cart.filter((entry) => entry.id !== productId);
    saveCart(filtered);
  } else {
    saveCart(cart);
  }

  updateCartCount();
  renderCart();
  renderCheckoutSummary();
}

function clearCart() {
  saveCart([]);
  updateCartCount();
}

function updateCartCount() {
  const cartCount = document.getElementById("cart-count");
  if (!cartCount) return;
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = count;
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) return;
  const featured = products.filter((item) => item.featured).slice(0, 3);
  container.innerHTML = featured.map(createCardMarkup).join("");
}

function renderProductGrid() {
  const container = document.getElementById("product-grid");
  if (!container) return;
  container.innerHTML = products.map(createCardMarkup).join("");
}

function createCardMarkup(product) {
  return `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}" />
      <div class="card-body">
        <div class="card-top">
          <h3>${product.name}</h3>
          <span class="badge">${product.category}</span>
        </div>
        <p>${product.description}</p>
        <div class="price">${formatPrice(product.price)}</div>
        <div class="card-actions">
          <a class="details-link" href="product-details.html?id=${product.id}">Details</a>
          <button class="btn btn-primary add-to-cart" data-id="${product.id}">Add to cart</button>
        </div>
      </div>
    </article>
  `;
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const subtotalElement = document.getElementById("cart-subtotal");
  const shippingElement = document.getElementById("cart-shipping");
  const totalElement = document.getElementById("cart-total");
  if (!container) return;

  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = '<div class="empty-state">Your cart is empty. Start shopping to add products.</div>';
    if (subtotalElement) subtotalElement.textContent = formatPrice(0);
    if (shippingElement) shippingElement.textContent = formatPrice(0);
    if (totalElement) totalElement.textContent = formatPrice(0);
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 0 ? 199 : 0;
  const total = subtotal + shipping;

  if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
  if (shippingElement) shippingElement.textContent = formatPrice(shipping);
  if (totalElement) totalElement.textContent = formatPrice(total);

  container.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <img src="${item.image}" alt="${item.name}" />
            <div>
              <h3>${item.name}</h3>
              <p>${formatPrice(item.price)}</p>
            </div>
          </div>
          <div class="qty-control">
            <button class="qty-btn" data-id="${item.id}" data-action="decrease">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-action="increase">+</button>
          </div>
        </div>
      `
    )
    .join("");
}

function renderCheckoutSummary() {
  const container = document.getElementById("checkout-summary");
  if (!container) return;

  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = '<div class="summary-card"><h2>Cart empty</h2><p>Add items before checkout.</p></div>';
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 0 ? 199 : 0;
  const total = subtotal + shipping;

  container.innerHTML = `
    <div class="summary-card">
      <h2>Order summary</h2>
      ${cart
        .map(
          (item) => `
            <div class="summary-row">
              <span>${item.name} × ${item.qty}</span>
              <strong>${formatPrice(item.price * item.qty)}</strong>
            </div>
          `
        )
        .join("")}
      <div class="summary-row"><span>Shipping</span><strong>${formatPrice(shipping)}</strong></div>
      <div class="summary-row total"><span>Total</span><strong>${formatPrice(total)}</strong></div>
    </div>
  `;
}

function renderOrders() {
  const container = document.getElementById("orders-list");
  if (!container) return;

  const orders = getOrders();
  if (!orders.length) {
    container.innerHTML = '<div class="empty-state">No orders have been placed yet. Complete checkout to create an order.</div>';
    return;
  }

  container.innerHTML = orders
    .map(
      (order) => `
        <article class="order-card">
          <div class="order-head">
            <div>
              <p class="eyebrow">Order #${order.id}</p>
              <p>${new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <strong>${formatPrice(order.total)}</strong>
            </div>
          </div>
          <div class="summary-row"><span>Customer</span><strong>${order.customer.name}</strong></div>
          <div class="summary-row"><span>Items</span><strong>${order.items.length} product(s)</strong></div>
          <div class="summary-row"><span>Shipping</span><strong>${formatPrice(order.shipping)}</strong></div>
          <div class="summary-row total"><span>Total</span><strong>${formatPrice(order.total)}</strong></div>
          <details>
            <summary>View items</summary>
            <ul class="order-items-list">
              ${order.items
                .map(
                  (item) => `<li>${item.name} × ${item.qty} — ${formatPrice(item.price * item.qty)}</li>`
                )
                .join("")}
            </ul>
          </details>
        </article>
      `
    )
    .join("");
}

function renderProductDetails() {
  const container = document.getElementById("product-details");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id"));
  const product = products.find((item) => item.id === productId);

  if (!product) {
    container.innerHTML = '<div class="empty-state">Product not found.</div>';
    return;
  }

  container.innerHTML = `
    <section class="product-detail">
      <img src="${product.image}" alt="${product.name}" />
      <div>
        <p class="eyebrow">${product.category}</p>
        <h1>${product.name}</h1>
        <p>${product.description}</p>
        <div class="price">${formatPrice(product.price)}</div>
        <div class="hero-actions">
          <button class="btn btn-primary add-to-cart" data-id="${product.id}">Add to cart</button>
          <a class="btn btn-secondary" href="products.html">Back to products</a>
        </div>
      </div>
    </section>
  `;
}
