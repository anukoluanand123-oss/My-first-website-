
// ==========================================
// BADVEL EXPRESS - ADMIN DASHBOARD
// ==========================================

// STORAGE KEYS
const PRODUCTS_KEY = "badvelExpressProducts";
const ORDERS_KEY = "badvelExpressOrders";

// DEMO CAPTAINS
const CAPTAINS = [
  { id: "CAP001", name: "Captain One" },
  { id: "CAP002", name: "Captain Two" }
];

// DEFAULT PRODUCTS
const defaultProducts = [
  { id: "p1", name: "Tomatoes", category: "Vegetables", price: 30, unit: "1 kg", stock: 40, emoji: "🍅" },
  { id: "p2", name: "Potatoes", category: "Vegetables", price: 35, unit: "1 kg", stock: 50, emoji: "🥔" },
  { id: "p3", name: "Onions", category: "Vegetables", price: 40, unit: "1 kg", stock: 45, emoji: "🧅" },
  { id: "p4", name: "Apples", category: "Fruits", price: 120, unit: "1 kg", stock: 20, emoji: "🍎" },
  { id: "p5", name: "Bananas", category: "Fruits", price: 50, unit: "1 dozen", stock: 30, emoji: "🍌" },
  { id: "p6", name: "Milk", category: "Dairy", price: 30, unit: "500 ml", stock: 25, emoji: "🥛" }
];

// ==========================================
// STORAGE FUNCTIONS
// ==========================================

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

let products = readStorage(PRODUCTS_KEY, defaultProducts);
let orders = readStorage(ORDERS_KEY, []);

function saveProducts() {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function saveOrders() {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function getOrderAmount(order) {
  const amount = Number(
    order.total ?? order.totalAmount ?? order.grandTotal ?? 0
  );

  if (Number.isFinite(amount) && amount > 0) return amount;

  if (Array.isArray(order.items)) {
    return order.items.reduce((sum, item) => {
      return sum +
        Number(item.price || 0) *
        Number(item.qty ?? item.quantity ?? 1);
    }, 0);
  }

  return 0;
}

function getCustomerName(order) {
  return order.customer?.name ||
         order.name ||
         order.customerName ||
         "Customer";
}

function getPayment(order) {
  return order.payment ||
         order.paymentMethod ||
         "Cash on Delivery";
}

function getOrderId(order, index) {
  return String(order.id || order.orderId || `Order ${index + 1}`);
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function renderStats() {
  const sales = orders
    .filter(order =>
      String(order.status || "").toLowerCase() !== "cancelled"
    )
    .reduce((sum, order) => sum + getOrderAmount(order), 0);

  document.getElementById("totalProducts").textContent =
    products.length;

  document.getElementById("totalOrders").textContent =
    orders.length;

  document.getElementById("totalSales").textContent =
    "₹" + sales.toLocaleString("en-IN");

  document.getElementById("pendingOrders").textContent =
    orders.filter(order =>
      !["delivered", "cancelled"].includes(
        String(order.status || "Pending").toLowerCase()
      )
    ).length;
}

// ==========================================
// PRODUCT MANAGEMENT
// ==========================================

function renderProducts() {
  const table = document.getElementById("productTable");
  if (!table) return;

  if (!products.length) {
    table.innerHTML = `
      <tr><td colspan="5">No products added yet.</td></tr>
    `;
    return;
  }

  table.innerHTML = products.map(product => `
    <tr>
      <td>${escapeHTML(product.emoji || "🛒")} ${escapeHTML(product.name)}</td>
      <td>${escapeHTML(product.category)}</td>
      <td>₹${Number(product.price).toFixed(2)} / ${escapeHTML(product.unit)}</td>
      <td>${Number(product.stock || 0)}</td>
      <td>
        <button class="action-btn"
          data-edit="${escapeHTML(product.id)}">Edit</button>
        <button class="delete-btn"
          data-delete="${escapeHTML(product.id)}">Delete</button>
      </td>
    </tr>
  `).join("");
}

// ==========================================
// ORDER PRODUCT DETAILS
// ==========================================

function getOrderItemsHTML(order) {
  if (!Array.isArray(order.items) || order.items.length === 0) {
    return "No product details available";
  }

  return order.items.map(item => {
    const name = item.name || item.productName || "Product";
    const quantity = Number(item.qty ?? item.quantity) || 1;
    const price = Number(item.price) || 0;

    return `
      <div class="order-product">
        <strong>${escapeHTML(name)}</strong>
        <span>Qty: ${quantity}</span>
        <span>₹${(price * quantity).toFixed(2)}</span>
      </div>
    `;
  }).join("");
}

// ==========================================
// CAPTAIN ASSIGNMENT
// ==========================================

function assignCaptain(orderIndex, captainId) {
  const order = orders[orderIndex];

  if (!order) return;

  // Allow admin to unassign a captain before delivery
  if (!captainId) {
    if (["Out for Delivery", "Delivered"].includes(order.status)) {
      alert("A captain cannot be removed after delivery starts.");
      renderOrders();
      return;
    }

    order.captainId = "";
    order.captainName = "";

    if (order.status === "Captain Assigned") {
      order.status = "Confirmed";
    }

    saveOrders();
    refreshDashboard();
    return;
  }

  if (["Out for Delivery", "Delivered", "Cancelled"].includes(order.status)) {
    alert("Captain cannot be changed for this order.");
    renderOrders();
    return;
  }

  const captain = CAPTAINS.find(item => item.id === captainId);

  if (!captain) return;

  order.captainId = captain.id;
  order.captainName = captain.name;
  order.captainAssignedAt = new Date().toISOString();
  order.status = "Captain Assigned";

  saveOrders();
  refreshDashboard();

  alert(captain.name + " assigned successfully!");
}

// ==========================================
// RENDER CUSTOMER ORDERS
// ==========================================

function renderOrders() {
  const table = document.getElementById("orderTable");
  const emptyMessage = document.getElementById("emptyOrders");

  if (!table) return;

  if (orders.length === 0) {
    table.innerHTML = "";

    if (emptyMessage) {
      emptyMessage.classList.remove("hidden");
    }

    return;
  }

  if (emptyMessage) {
    emptyMessage.classList.add("hidden");
  }

  const statuses = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Captain Assigned",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
  ];

  table.innerHTML = orders.map((order, index) => {
    const id = getOrderId(order, index);

    const captainOptions = CAPTAINS.map(captain => `
      <option value="${captain.id}"
        ${order.captainId === captain.id ? "selected" : ""}>
        ${escapeHTML(captain.name)}
      </option>
    `).join("");

    const canAssign = ![
      "Out for Delivery",
      "Delivered",
      "Cancelled"
    ].includes(order.status);

    return `
      <tr>
        <td>${escapeHTML(id)}</td>

        <td>${escapeHTML(getCustomerName(order))}</td>

        <td>${getOrderItemsHTML(order)}</td>

        <td>₹${getOrderAmount(order).toFixed(2)}</td>

        <td>${escapeHTML(getPayment(order))}</td>

        <td>
          ${escapeHTML(order.status || "Pending")}
        </td>

        <td>
          <select
            data-captain="${index}"
            ${canAssign ? "" : "disabled"}>
            <option value="">Select Captain</option>
            ${captainOptions}
          </select>
          ${
            order.captainName
              ? `<small>Assigned: ${escapeHTML(order.captainName)}</small>`
              : ""
          }
        </td>

        <td>
          <select data-status="${index}">
            ${statuses.map(status => `
              <option value="${status}"
                ${String(order.status || "Pending") === status
                  ? "selected"
                  : ""}>
                ${status}
              </option>
            `).join("")}
          </select>
        </td>
      </tr>
    `;
  }).join("");
}

// ==========================================
// UPDATE ORDER STATUS
// ==========================================

function updateOrderStatus(index, newStatus) {
  const allowedStatuses = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Captain Assigned",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
  ];

  if (!allowedStatuses.includes(newStatus)) return;

  const order = orders[index];
  if (!order) return;

  // Require captain assignment before dispatch
  if (
    newStatus === "Out for Delivery" &&
    !order.captainId
  ) {
    alert("Please assign a captain before dispatching this order.");
    refreshDashboard();
    return;
  }

  if (
    newStatus === "Captain Assigned" &&
    !order.captainId
  ) {
    alert("Please select a captain first.");
    refreshDashboard();
    return;
  }

  order.status = newStatus;

  saveOrders();
  refreshDashboard();
}

// ==========================================
// REFRESH DASHBOARD
// ==========================================

function refreshDashboard() {
  renderStats();
  renderProducts();
  renderOrders();
}

// ==========================================
// PRODUCT FORM
// ==========================================

function resetProductForm() {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = "";
  document.getElementById("formTitle").textContent = "Add New Product";
}

function openProductForm(product = null) {
  const form = document.getElementById("productForm");
  form.classList.remove("hidden");

  if (product) {
    document.getElementById("formTitle").textContent = "Edit Product";
    document.getElementById("productId").value = product.id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productCategory").value = product.category;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productUnit").value = product.unit;
    document.getElementById("productStock").value = product.stock;
    document.getElementById("productEmoji").value = product.emoji || "";
  } else {
    resetProductForm();
    form.classList.remove("hidden");
  }

  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ==========================================
// EVENT LISTENERS
// ==========================================

document.getElementById("showProductForm").addEventListener("click", () => {
  openProductForm();
});

document.getElementById("cancelProductForm").addEventListener("click", () => {
  document.getElementById("productForm").classList.add("hidden");
  resetProductForm();
});

document.getElementById("productForm").addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("productId").value;

  const product = {
    id: id || "p" + Date.now(),
    name: document.getElementById("productName").value.trim(),
    category: document.getElementById("productCategory").value,
    price: Number(document.getElementById("productPrice").value),
    unit: document.getElementById("productUnit").value.trim(),
    stock: Number(document.getElementById("productStock").value),
    emoji: document.getElementById("productEmoji").value.trim() || "🛒"
  };

  if (
    !product.name ||
    !product.unit ||
    !Number.isFinite(product.price) ||
    product.price < 0 ||
    !Number.isInteger(product.stock) ||
    product.stock < 0
  ) {
    alert("Please enter valid product details.");
    return;
  }

  if (id) {
    products = products.map(item =>
      item.id === id ? product : item
    );
  } else {
    products.push(product);
  }

  saveProducts();
  refreshDashboard();
  resetProductForm();

  document.getElementById("productForm").classList.add("hidden");

  alert(id
    ? "Product updated successfully!"
    : "Product added successfully!"
  );
});

// PRODUCT TABLE BUTTONS
document.getElementById("productTable").addEventListener("click", event => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;

  if (editId) {
    const product = products.find(item => item.id === editId);
    if (product) openProductForm(product);
  }

  if (deleteId) {
    const product = products.find(item => item.id === deleteId);
    if (!product) return;

    if (confirm(`Delete ${product.name}?`)) {
      products = products.filter(item => item.id !== deleteId);
      saveProducts();
      refreshDashboard();
    }
  }
});

// ORDER TABLE CHANGES
document.getElementById("orderTable").addEventListener("change", event => {
  const captainIndex = event.target.dataset.captain;
  const statusIndex = event.target.dataset.status;

  if (captainIndex !== undefined) {
    assignCaptain(Number(captainIndex), event.target.value);
    return;
  }

  if (statusIndex !== undefined) {
    updateOrderStatus(Number(statusIndex), event.target.value);
  }
});

// ==========================================
// CROSS-TAB REFRESH
// ==========================================

window.addEventListener("storage", event => {
  if (event.key === ORDERS_KEY || event.key === PRODUCTS_KEY) {
    products = readStorage(PRODUCTS_KEY, defaultProducts);
    orders = readStorage(ORDERS_KEY, []);
    refreshDashboard();
  }
});

// ==========================================
// INITIALIZE
// ==========================================

saveProducts();
refreshDashboard();



document.getElementById("clearOrdersBtn").addEventListener("click", () => {
  if (orders.length === 0) {
    alert("There are no orders to clear.");
    return;
  }

  const confirmClear = confirm(
    "Are you sure you want to delete ALL customer orders?"
  );

  if (confirmClear) {
    orders = [];
    saveOrders();
    refreshDashboard();

    alert("All customer orders cleared successfully!");
  }
});





// =====================================
// PRODUCT IMAGE UPLOAD
// =====================================

let uploadedProductImage = "";

const productImageInput =
  document.getElementById("productImage");

const imagePreview =
  document.getElementById("imagePreview");

if (productImageInput) {

  productImageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      this.value = "";
      return;
    }

    // Limit image size to 1 MB
    if (file.size > 1024 * 1024) {
      alert("Please select an image below 1 MB.");
      this.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

      uploadedProductImage = event.target.result;

      if (imagePreview) {
        imagePreview.src = uploadedProductImage;
        imagePreview.style.display = "block";
      }

    };

    reader.readAsDataURL(file);

  });

}
