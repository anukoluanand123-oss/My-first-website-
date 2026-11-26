
// ==========================================
// BADVEL EXPRESS - CAPTAIN DASHBOARD
// ==========================================

const ORDERS_KEY = "badvelExpressOrders";
const SESSION_KEY = "badvelExpressCaptainSession";

let captain = null;
let orders = [];

// READ STORAGE
function readOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(ORDERS_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

// SAVE ORDERS
function saveOrders() {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// ESCAPE HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ORDER ID
function getOrderId(order, index) {
  return String(order.id || order.orderId || `Order ${index + 1}`);
}

// CUSTOMER NAME
function getCustomerName(order) {
  return order.customer?.name ||
         order.customerName ||
         order.name ||
         "Customer";
}

// CUSTOMER ADDRESS
function getCustomerAddress(order) {
  return order.customer?.address ||
         order.address ||
         order.deliveryAddress ||
         order.customer?.village ||
         order.village ||
         "Address not available";
}

// ORDER AMOUNT
function getOrderAmount(order) {
  if (order.total != null) return Number(order.total) || 0;
  if (order.totalAmount != null) return Number(order.totalAmount) || 0;
  if (order.grandTotal != null) return Number(order.grandTotal) || 0;

  return (order.items || []).reduce((sum, item) => {
    return sum + (Number(item.price) || 0) *
      (Number(item.qty ?? item.quantity) || 1);
  }, 0);
}

// ORDER PRODUCTS
function getProductsHTML(order) {
  if (!Array.isArray(order.items) || !order.items.length) {
    return "Product details unavailable";
  }

  return order.items.map(item => {
    const name = item.name || item.productName || "Product";
    const quantity = Number(item.qty ?? item.quantity) || 1;

    return `
      <p>${escapeHTML(name)} — Qty: ${quantity}</p>
    `;
  }).join("");
}

// CHECK LOGIN
function checkCaptainLogin() {
  try {
    captain = JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch (error) {
    captain = null;
  }

  if (!captain || !captain.id) {
    window.location.href = "captain-login.html";
    return false;
  }

  document.getElementById("captainName").textContent = captain.name;
  return true;
}

// AVAILABLE ORDERS
// Admin must first set order status to Confirmed or Preparing.
function getAvailableOrders() {
  return orders.filter(order => {
    const status = String(order.status || "Pending").toLowerCase();

    const isReadyForCaptain =
      status === "confirmed" || status === "preparing";

    const notAssigned = !order.captainId &&
                        !order.captainName;

    return isReadyForCaptain && notAssigned;
  });
}

// MY ORDERS
function getMyOrders() {
  return orders.filter(order =>
    String(order.captainId || "") === String(captain.id)
  );
}

// ACCEPT ORDER
function acceptOrder(orderId) {
  orders = readOrders();

  const index = orders.findIndex(order =>
    String(order.id || order.orderId) === String(orderId)
  );

  if (index === -1) {
    alert("Order not found. Please refresh.");
    renderDashboard();
    return;
  }

  const order = orders[index];
  const status = String(order.status || "Pending").toLowerCase();

  if (
    !["confirmed", "preparing"].includes(status) ||
    order.captainId ||
    order.captainName
  ) {
    alert("Sorry, this order is no longer available.");
    renderDashboard();
    return;
  }

  // Assign order to this captain
  orders[index] = {
    ...order,
    captainId: captain.id,
    captainName: captain.name,
    captainAssignedAt: new Date().toISOString(),
    status: "Captain Assigned"
  };

  saveOrders();

  alert("Order accepted successfully!");
  renderDashboard();
}

// UPDATE DELIVERY STATUS
function updateDeliveryStatus(orderId, newStatus) {
  const allowedStatuses = {
    "Captain Assigned": ["Out for Delivery"],
    "Out for Delivery": ["Delivered"]
  };

  orders = readOrders();

  const index = orders.findIndex(order =>
    String(order.id || order.orderId) === String(orderId)
  );

  if (index === -1) {
    alert("Order not found.");
    renderDashboard();
    return;
  }

  const order = orders[index];

  if (String(order.captainId) !== String(captain.id)) {
    alert("This order is not assigned to your account.");
    renderDashboard();
    return;
  }

  const currentStatus = order.status || "Captain Assigned";
  const nextStatuses = allowedStatuses[currentStatus] || [];

  if (!nextStatuses.includes(newStatus)) {
    alert("Invalid delivery status change.");
    return;
  }

  orders[index] = {
    ...order,
    status: newStatus,
    updatedAt: new Date().toISOString()
  };

  saveOrders();
  renderDashboard();
}

// AVAILABLE ORDER CARD
function availableOrderCard(order, index) {
  const id = getOrderId(order, index);

  return `
    <div class="order-card">
      <h3>Order ${escapeHTML(id)}</h3>

      <p><strong>Customer:</strong>
        ${escapeHTML(getCustomerName(order))}</p>

      <p><strong>Address:</strong>
        ${escapeHTML(getCustomerAddress(order))}</p>

      <p><strong>Payment:</strong>
        ${escapeHTML(order.payment || "Cash on Delivery")}</p>

      <div class="order-products">
        <strong>Ordered Products</strong>
        ${getProductsHTML(order)}
      </div>

      <p><strong>Total:</strong>
        ₹${getOrderAmount(order).toFixed(2)}</p>

      <span class="status-label">
        ${escapeHTML(order.status || "Confirmed")}
      </span>

      <button class="accept-button"
        onclick="acceptOrder('${escapeHTML(id)}')">
        Accept Order
      </button>
    </div>
  `;
}

// ASSIGNED ORDER CARD
function assignedOrderCard(order, index) {
  const id = getOrderId(order, index);
  let actionButton = "";

  if (order.status === "Captain Assigned") {
    actionButton = `
      <button class="status-button"
        onclick="updateDeliveryStatus('${escapeHTML(id)}', 'Out for Delivery')">
        Mark Picked Up
      </button>
    `;
  } else if (order.status === "Out for Delivery") {
    actionButton = `
      <button class="status-button"
        onclick="updateDeliveryStatus('${escapeHTML(id)}', 'Delivered')">
        Mark Delivered
      </button>
    `;
  } else {
    actionButton = `
      <button class="status-button" disabled>
        Delivery Completed
      </button>
    `;
  }

  return `
    <div class="order-card">
      <h3>Order ${escapeHTML(id)}</h3>

      <p><strong>Customer:</strong>
        ${escapeHTML(getCustomerName(order))}</p>

      <p><strong>Address:</strong>
        ${escapeHTML(getCustomerAddress(order))}</p>

      <div class="order-products">
        <strong>Ordered Products</strong>
        ${getProductsHTML(order)}
      </div>

      <p><strong>Total:</strong>
        ₹${getOrderAmount(order).toFixed(2)}</p>

      <span class="status-label">
        ${escapeHTML(order.status)}
      </span>

      ${actionButton}
    </div>
  `;
}

// RENDER DASHBOARD
function renderDashboard() {
  orders = readOrders();

  const available = getAvailableOrders();
  const mine = getMyOrders();

  const active = mine.filter(order =>
    order.status !== "Delivered" &&
    order.status !== "Cancelled"
  );

  const completed = mine.filter(order =>
    order.status === "Delivered"
  );

  document.getElementById("availableCount").textContent =
    available.length;

  document.getElementById("myDeliveryCount").textContent =
    active.length;

  document.getElementById("completedCount").textContent =
    completed.length;

  const availableContainer =
    document.getElementById("availableOrders");

  const myOrdersContainer =
    document.getElementById("myOrders");

  availableContainer.innerHTML = available.length
    ? available.map((order, index) =>
        availableOrderCard(order, orders.indexOf(order))
      ).join("")
    : '<p class="empty-message">No available orders right now.</p>';

  myOrdersContainer.innerHTML = mine.length
    ? mine.map((order, index) =>
        assignedOrderCard(order, orders.indexOf(order))
      ).join("")
    : '<p class="empty-message">You have not accepted any orders yet.</p>';
}

// LOGOUT
function logoutCaptain() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "captain-login.html";
}

// INITIALIZE
document.addEventListener("DOMContentLoaded", () => {
  if (!checkCaptainLogin()) return;

  document.getElementById("logoutButton")
    .addEventListener("click", logoutCaptain);

  renderDashboard();
});

// REFRESH WHEN ADMIN CHANGES ORDERS IN ANOTHER TAB
window.addEventListener("storage", event => {
  if (event.key === ORDERS_KEY) {
    renderDashboard();
  }
});
