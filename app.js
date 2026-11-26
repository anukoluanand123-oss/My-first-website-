
// ===================================
// BADVEL EXPRESS - CONNECTED GROCERY APP
// ===================================

// SHARED STORAGE KEYS
const PRODUCTS_KEY = "badvelExpressProducts";
const CART_KEY = "badvelExpressCart";
const ORDERS_KEY = "badvelExpressOrders";

// DEFAULT PRODUCTS
const DEFAULT_PRODUCTS = [
    { id: "1", name: "Tomatoes", category: "Vegetables", unit: "500 g", price: 25, emoji: "🍅", stock: 40 },
    { id: "2", name: "Potatoes", category: "Vegetables", unit: "1 kg", price: 32, emoji: "🥔", stock: 50 },
    { id: "3", name: "Onions", category: "Vegetables", unit: "1 kg", price: 38, emoji: "🧅", stock: 45 },
    { id: "4", name: "Carrots", category: "Vegetables", unit: "500 g", price: 30, emoji: "🥕", stock: 30 },
    { id: "5", name: "Apples", category: "Fruits", unit: "4 pcs", price: 90, emoji: "🍎", stock: 20 },
    { id: "6", name: "Bananas", category: "Fruits", unit: "6 pcs", price: 35, emoji: "🍌", stock: 30 },
    { id: "7", name: "Oranges", category: "Fruits", unit: "500 g", price: 55, emoji: "🍊", stock: 25 },
    { id: "8", name: "Milk", category: "Dairy", unit: "500 ml", price: 30, emoji: "🥛", stock: 25 },
    { id: "9", name: "Curd", category: "Dairy", unit: "500 g", price: 35, emoji: "🥣", stock: 20 },
    { id: "10", name: "Butter", category: "Dairy", unit: "100 g", price: 58, emoji: "🧈", stock: 15 },
    { id: "11", name: "Rice", category: "Staples", unit: "1 kg", price: 65, emoji: "🍚", stock: 40 },
    { id: "12", name: "Toor Dal", category: "Staples", unit: "500 g", price: 78, emoji: "🫘", stock: 20 },
    { id: "13", name: "Wheat Flour", category: "Staples", unit: "1 kg", price: 48, emoji: "🌾", stock: 25 },
    { id: "14", name: "Biscuits", category: "Snacks", unit: "1 pack", price: 20, emoji: "🍪", stock: 50 },
    { id: "15", name: "Potato Chips", category: "Snacks", unit: "1 pack", price: 20, emoji: "🥔", stock: 40 },
    { id: "16", name: "Fruit Juice", category: "Beverages", unit: "1 bottle", price: 45, emoji: "🧃", stock: 25 }
];

// ===================================
// STORAGE FUNCTIONS
// ===================================

function readData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function normalizeProduct(product) {
    return {
        id: String(product.id),
        name: String(product.name || "Product"),
        category: String(product.category || "Other"),
        unit: String(product.unit || "1 unit"),
        price: Number(product.price) || 0,
        emoji: String(product.emoji || "🛒"),
        stock: Number.isFinite(Number(product.stock))
            ? Math.max(0, Number(product.stock))
            : 99
    };
}

function loadProducts() {
    const stored = localStorage.getItem(PRODUCTS_KEY);

    if (stored === null) {
        saveData(PRODUCTS_KEY, DEFAULT_PRODUCTS);
        return DEFAULT_PRODUCTS.map(normalizeProduct);
    }

    return readData(PRODUCTS_KEY).map(normalizeProduct);
}

// IMPORTANT: PRODUCTS now comes from the shared admin database.
let PRODUCTS = loadProducts();

function getCart() {
    return readData(CART_KEY).map(item => ({
        id: String(item.id),
        qty: Math.max(0, Number(item.qty) || 0)
    })).filter(item => item.qty > 0);
}

function getOrders() {
    return readData(ORDERS_KEY);
}

function money(amount) {
    return "₹" + Number(amount).toFixed(2);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

// ===================================
// CART COUNT
// ===================================

function updateCartCount() {
    const count = getCart().reduce(
        (total, item) => total + item.qty,
        0
    );

    document.querySelectorAll(".cart-count").forEach(element => {
        element.textContent = count;
    });
}

// ===================================
// ADD PRODUCT TO CART
// ===================================

function addToCart(id) {
    id = String(id);

    const product = PRODUCTS.find(p => p.id === id);

    if (!product) {
        showToast("Product is no longer available");
        return;
    }

    if (product.stock <= 0) {
        showToast("Sorry, this product is out of stock");
        return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.id === id);

    if (existing) {
        if (existing.qty >= product.stock) {
            showToast("Available stock limit reached");
            return;
        }

        existing.qty++;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    saveData(CART_KEY, cart);
    updateCartCount();
    showToast(product.name + " added to cart");
}

// ===================================
// CHANGE QUANTITY
// ===================================

function changeQty(id, amount) {
    id = String(id);

    let cart = getCart();
    const item = cart.find(item => item.id === id);
    const product = PRODUCTS.find(p => p.id === id);

    if (!item || !product) return;

    const newQty = item.qty + amount;

    if (newQty > product.stock) {
        showToast("Available stock limit reached");
        return;
    }

    if (newQty <= 0) {
        cart = cart.filter(item => item.id !== id);
    } else {
        item.qty = newQty;
    }

    saveData(CART_KEY, cart);
    renderCart();
    renderCheckout();
    updateCartCount();
}

// ===================================
// REMOVE PRODUCT
// ===================================

function removeItem(id) {
    id = String(id);

    const cart = getCart().filter(item => item.id !== id);

    saveData(CART_KEY, cart);

    renderCart();
    renderCheckout();
    updateCartCount();
}

// ===================================
// TOAST MESSAGE
// ===================================

function showToast(message) {
    let toast = document.querySelector(".toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";

        Object.assign(toast.style, {
            position: "fixed",
            bottom: "82px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#183126",
            color: "white",
            padding: "12px 18px",
            borderRadius: "10px",
            fontSize: "12px",
            zIndex: "30"
        });

        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 1800);
}

// ===================================
// PRODUCT CARD
// ===================================

function productCard(product) {
    const unavailable = product.stock <= 0;

    return `
        <div class="product-card">

            <div class="product-visual">
                ${escapeHTML(product.emoji)}
            </div>

            <div class="product-name">
                ${escapeHTML(product.name)}
            </div>

            <div class="product-unit">
                ${escapeHTML(product.unit)}
            </div>

            <div class="product-bottom">

                <span class="price">
                    ${money(product.price)}
                </span>

                <button class="add-btn"
                    data-add="${escapeHTML(product.id)}"
                    ${unavailable ? "disabled" : ""}>
                    ${unavailable ? "Out of Stock" : "+ Add"}
                </button>

            </div>
            ${
  product.image
    ? `<img src="${product.image}"
         alt="${product.name}"
         class="product-image">`
    : `<div class="product-emoji">${product.emoji || "🛒"}</div>`
}

        </div>
    `;
}

// ===================================
// PRODUCT BUTTON EVENT
// ===================================

document.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");

    if (button) {
        addToCart(button.dataset.add);
    }
});

// ===================================
// HOME PAGE PRODUCTS
// ===================================

function renderFeatured() {
    const element = document.getElementById("featured-products");

    if (!element) return;

    element.innerHTML = PRODUCTS
        .slice(0, 4)
        .map(productCard)
        .join("");
}

// ===================================
// ALL PRODUCTS PAGE
// ===================================

function renderProducts() {
    const element = document.getElementById("all-products");

    if (!element) return;

    const search = document.getElementById("product-search");
    const filter = document.getElementById("category-filter");

    if (!search || !filter) return;

    const params = new URLSearchParams(location.search);

    if (params.has("category")) {
        const requested = params.get("category");

        if ([...filter.options].some(option =>
            option.value === requested || option.text === requested
        )) {
            filter.value = requested;
        }
    }

    function displayProducts() {
        const query = search.value.toLowerCase().trim();
        const category = filter.value;

        const filtered = PRODUCTS.filter(product => {
            const matchesCategory =
                category === "All" || product.category === category;

            const matchesSearch =
                product.name.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });

        if (filtered.length === 0) {
            element.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1">
                    <div class="empty-icon">🔎</div>
                    <h3>No products found</h3>
                    <p>Try another search.</p>
                </div>
            `;
            return;
        }

        element.innerHTML = filtered.map(productCard).join("");
    }

    if (!search.dataset.bound) {
        search.addEventListener("input", displayProducts);
        filter.addEventListener("change", displayProducts);
        search.dataset.bound = "true";
    }

    displayProducts();
}

// ===================================
// CALCULATE TOTAL
// ===================================

function calculateTotals(cart) {
    const subtotal = cart.reduce((total, item) => {
        const product = PRODUCTS.find(p => p.id === item.id);

        return total + (
            product ? product.price * item.qty : 0
        );
    }, 0);

    const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 30;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// ===================================
// CART PAGE
// ===================================

function renderCart() {
    const root = document.getElementById("cart-content");

    if (!root) return;

    let cart = getCart().filter(item =>
        PRODUCTS.some(p => p.id === item.id)
    );

    saveData(CART_KEY, cart);

    if (cart.length === 0) {
        root.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Add fresh groceries to get started.</p>
                <a href="products.html" class="btn btn-primary">
                    Browse Groceries
                </a>
            </div>
        `;
        return;
    }

    const totals = calculateTotals(cart);

    root.innerHTML = `
        <div class="cart-layout">

            <section class="panel">

                <h2>Cart Items (${cart.reduce((n, i) => n + i.qty, 0)})</h2>

                ${cart.map(item => {
                    const product = PRODUCTS.find(p => p.id === item.id);

                    return `
                        <div class="cart-row">

                            <div class="cart-emoji">
                                ${escapeHTML(product.emoji)}
                            </div>

                            <div>
                                <h3>${escapeHTML(product.name)}</h3>

                                <small>
                                    ${escapeHTML(product.unit)} ·
                                    ${money(product.price)}
                                </small>

                                <div class="quantity">

                                    <button onclick="changeQty('${escapeHTML(product.id)}',-1)">
                                        −
                                    </button>

                                    <b>${item.qty}</b>

                                    <button onclick="changeQty('${escapeHTML(product.id)}',1)">
                                        +
                                    </button>

                                    <button class="remove-btn"
                                        onclick="removeItem('${escapeHTML(product.id)}')">
                                        Remove
                                    </button>

                                </div>
                            </div>

                            <b>${money(product.price * item.qty)}</b>

                        </div>
                    `;
                }).join("")}

            </section>

            <aside class="panel summary-panel">

                <h2>Order Summary</h2>

                <div class="summary-line">
                    <span>Subtotal</span>
                    <b>${money(totals.subtotal)}</b>
                </div>

                <div class="summary-line">
                    <span>Delivery Fee</span>
                    <b>${totals.delivery ? money(totals.delivery) : "FREE"}</b>
                </div>

                <p class="hint">
                    ${totals.subtotal < 499
                        ? "Add " + money(499 - totals.subtotal) + " more for free delivery."
                        : "You unlocked free delivery!"}
                </p>

                <div class="summary-line summary-total">
                    <span>Total</span>
                    <b>${money(totals.total)}</b>
                </div>

                <a href="checkout.html" class="btn btn-primary btn-wide">
                    Proceed to Checkout →
                </a>

            </aside>

        </div>
    `;
}

// ===================================
// CHECKOUT PAGE
// ===================================

function renderCheckout() {
    const summary = document.getElementById("checkout-summary");

    if (!summary) return;

    const formElement = document.getElementById("checkout-form");
    const submitButton = formElement?.querySelector("button[type='submit']");

    let cart = getCart().filter(item =>
        PRODUCTS.some(p => p.id === item.id)
    );

    saveData(CART_KEY, cart);

    if (cart.length === 0) {
        summary.innerHTML = `
            <h2>Your cart is empty</h2>
            <a href="products.html" class="btn btn-primary btn-wide">
                Shop Groceries
            </a>
        `;

        if (submitButton) submitButton.disabled = true;
        return;
    }

    if (submitButton) submitButton.disabled = false;

    const totals = calculateTotals(cart);

    summary.innerHTML = `
        <h2>Order Summary</h2>

        ${cart.map(item => {
            const product = PRODUCTS.find(p => p.id === item.id);

            return `
                <div class="summary-product">
                    <span>${escapeHTML(product.name)} × ${item.qty}</span>
                    <b>${money(product.price * item.qty)}</b>
                </div>
            `;
        }).join("")}

        <div class="summary-line">
            <span>Subtotal</span>
            <b>${money(totals.subtotal)}</b>
        </div>

        <div class="summary-line">
            <span>Delivery</span>
            <b>${totals.delivery ? money(totals.delivery) : "FREE"}</b>
        </div>

        <div class="summary-line summary-total">
            <span>Total</span>
            <b>${money(totals.total)}</b>
        </div>
    `;

    if (formElement && !formElement.dataset.bound) {
        formElement.addEventListener("submit", placeOrder);
        formElement.dataset.bound = "true";
    }
}

// ===================================
// PLACE ORDER
// ===================================

function placeOrder(event) {
    event.preventDefault();

    const cart = getCart();

    if (!cart.length) {
        alert("Your cart is empty.");
        return;
    }

    // Check stock again before confirming the order.
    for (const item of cart) {
        const product = PRODUCTS.find(p => p.id === item.id);

        if (!product || item.qty > product.stock) {
            alert("Some products are unavailable or have insufficient stock. Please check your cart.");
            return;
        }
    }

    const form = new FormData(event.currentTarget);
    const totals = calculateTotals(cart);

    const order = {
        id: "BE" + Date.now().toString().slice(-8),
        date: new Date().toLocaleString(),

        customer: {
            name: form.get("name"),
            phone: form.get("phone"),
            village: form.get("village"),
            address: form.get("address")
        },

        payment: "Cash on Delivery",

        items: cart.map(item => {
            const product = PRODUCTS.find(p => p.id === item.id);

            return {
                id: product.id,
                name: product.name,
                emoji: product.emoji,
                unit: product.unit,
                price: product.price,
                qty: item.qty
            };
        }),

        total: totals.total,
        status: "Pending"
    };

    // Save the order for the admin dashboard.
    const orders = getOrders();
    orders.unshift(order);
    saveData(ORDERS_KEY, orders);

    // Reduce product stock.
    PRODUCTS = PRODUCTS.map(product => {
        const orderedItem = cart.find(item => item.id === product.id);

        if (!orderedItem) return product;

        return {
            ...product,
            stock: Math.max(0, product.stock - orderedItem.qty)
        };
    });

    saveData(PRODUCTS_KEY, PRODUCTS);

    // Empty the cart.
    saveData(CART_KEY, []);

    location.href = "orders.html?placed=" + encodeURIComponent(order.id);
}

// ===================================
// CUSTOMER ORDER HISTORY
// ===================================

function renderOrders() {
    const root = document.getElementById("orders-list");

    if (!root) return;

    const orders = getOrders();
    const placed = new URLSearchParams(location.search).get("placed");

    let html = "";

    if (placed) {
        html += `
            <div class="delivery-note">
                <span>✅</span>
                <div>
                    <b>Order placed successfully!</b>
                    <p>
                        Your order number is ${escapeHTML(placed)}.
                        This is a demo order saved on this device.
                    </p>
                </div>
            </div>
        `;
    }

    if (orders.length === 0) {
        root.innerHTML = html + `
            <div class="empty-state">
                <div class="empty-icon">📦</div>
                <h3>No Orders Yet</h3>
                <p>Your orders will appear here.</p>
                <a href="products.html" class="btn btn-primary">
                    Start Shopping
                </a>
            </div>
        `;
        return;
    }

    root.innerHTML = html + orders.map(order => `
        <article class="order-card">

            <div class="order-head">
                <div>
                    <b>Order #${escapeHTML(order.id)}</b>
                    <p>${escapeHTML(order.date)}</p>
                </div>

                <span class="order-status">
                    ${escapeHTML(order.status || "Pending")}
                </span>
            </div>

            <p>
                Deliver to:
                ${escapeHTML(order.customer?.name || "Customer")}
                ·
                ${escapeHTML(order.customer?.village || "")}
            </p>

            <div class="order-items">
                ${(order.items || []).map(item => `
                    ${escapeHTML(item.emoji || "🛒")}
                    ${escapeHTML(item.name)}
                    × ${Number(item.qty)}
                    — ${money(Number(item.price) * Number(item.qty))}
                    <br>
                `).join("")}
            </div>

            <div class="summary-line summary-total">
                <span>Total · ${escapeHTML(order.payment)}</span>
                <b>${money(order.total)}</b>
            </div>

        </article>
    `).join("");
}

// ===================================
// LIVE ADMIN / CUSTOMER SYNC
// ===================================

// When another tab changes products or orders,
// refresh this customer page automatically.

window.addEventListener("storage", event => {
    if (event.key === PRODUCTS_KEY) {
        PRODUCTS = loadProducts();

        renderFeatured();
        renderProducts();
        renderCart();
        renderCheckout();
    }

    if (event.key === ORDERS_KEY) {
        renderOrders();
    }

    if (event.key === CART_KEY) {
        updateCartCount();
        renderCart();
        renderCheckout();
    }
});

// ===================================
// INITIALIZE APP
// ===================================

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();

    renderFeatured();
    renderProducts();
    renderCart();
    renderCheckout();
    renderOrders();
});
