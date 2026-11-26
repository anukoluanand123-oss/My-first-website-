
/* ==========================================
   BADVEL EXPRESS
   TELUGU + ENGLISH LANGUAGE SYSTEM
   Works for Customer + Admin
========================================== */

const LANGUAGE_KEY = "badvelExpressLanguage";

// ==========================================
// 1. TRANSLATION DATABASE
// ==========================================

const translations = {

  en: {
    // General
    home: "Home",
    welcome: "Welcome to Badvel Express",
    dashboard: "Dashboard",
    language: "Language",
    selectLanguage: "Select Language",
    logout: "Logout",
    back: "Back",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    update: "Update",
    search: "Search",
    close: "Close",
    yes: "Yes",
    no: "No",

    // Navigation
    products: "Products",
    stores: "Stores",
    cart: "My Cart",
    checkout: "Checkout",
    orders: "My Orders",
    admin: "Admin Panel",
    settings: "Settings",

    // Products
    allProducts: "All Products",
    vegetables: "Vegetables",
    fruits: "Fruits",
    groceries: "Groceries",
    dairy: "Dairy Products",
    snacks: "Snacks",
    addCart: "Add to Cart",
    buyNow: "Buy Now",
    productName: "Product Name",
    price: "Price",
    stock: "Stock",
    category: "Category",
    quantity: "Quantity",
    available: "Available",
    outOfStock: "Out of Stock",
    noProducts: "No Products Available",

    // Cart
    myCart: "My Shopping Cart",
    emptyCart: "Your Cart is Empty",
    continueShopping: "Continue Shopping",
    remove: "Remove",
    subtotal: "Subtotal",
    total: "Total",
    deliveryCharge: "Delivery Charge",
    grandTotal: "Grand Total",
    proceedCheckout: "Proceed to Checkout",

    // Checkout
    customerName: "Customer Name",
    phone: "Phone Number",
    email: "Email Address",
    address: "Delivery Address",
    city: "City",
    pincode: "PIN Code",
    payment: "Payment Method",
    cod: "Cash on Delivery",
    placeOrder: "Place Order",
    deliveryDetails: "Delivery Details",
    orderDetails: "Order Details",

    // Orders
    myOrders: "My Orders",
    orderHistory: "Order History",
    orderId: "Order ID",
    orderDate: "Order Date",
    orderStatus: "Order Status",
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    outForDelivery: "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
    noOrders: "No Orders Found",
    orderSuccess: "Order Placed Successfully!",

    // Admin
    adminPanel: "Admin Panel",
    manageProducts: "Manage Products",
    manageOrders: "Manage Orders",
    addProduct: "Add Product",
    updateProduct: "Update Product",
    deleteProduct: "Delete Product",
    dailyReports: "Daily Reports",
    todayOrders: "Today's Orders",
    todaySales: "Today's Sales",
    yesterdayOrders: "Yesterday's Orders",
    yesterdaySales: "Yesterday's Sales",
    deliveredOrders: "Delivered Orders",
    pendingOrders: "Pending Orders",
    totalProducts: "Total Products",
    totalOrders: "Total Orders",
    totalSales: "Total Sales",
    customerDetails: "Customer Details",
    orderItems: "Ordered Products",
    changeStatus: "Change Status",
    confirmOrder: "Confirm Order",

    // Messages
    addedToCart: "Product Added to Cart",
    removedFromCart: "Product Removed from Cart",
    orderPlaced: "Your Order Has Been Placed",
    confirmDelete: "Are You Sure You Want to Delete?",
    somethingWrong: "Something Went Wrong",
    loading: "Loading..."
  },

  te: {
    // General
    home: "హోమ్",
    welcome: "బద్వేల్ ఎక్స్‌ప్రెస్‌కు స్వాగతం",
    dashboard: "డాష్‌బోర్డ్",
    language: "భాష",
    selectLanguage: "భాషను ఎంచుకోండి",
    logout: "లాగ్ అవుట్",
    back: "వెనక్కి",
    save: "సేవ్ చేయండి",
    cancel: "రద్దు చేయండి",
    edit: "మార్చండి",
    delete: "తొలగించండి",
    update: "అప్‌డేట్ చేయండి",
    search: "వెతకండి",
    close: "మూసివేయండి",
    yes: "అవును",
    no: "కాదు",

    // Navigation
    products: "ఉత్పత్తులు",
    stores: "దుకాణాలు",
    cart: "నా కార్ట్",
    checkout: "ఆర్డర్ వివరాలు",
    orders: "నా ఆర్డర్లు",
    admin: "అడ్మిన్ ప్యానెల్",
    settings: "సెట్టింగులు",

    // Products
    allProducts: "అన్ని ఉత్పత్తులు",
    vegetables: "కూరగాయలు",
    fruits: "పండ్లు",
    groceries: "నిత్యావసర సరుకులు",
    dairy: "పాల ఉత్పత్తులు",
    snacks: "స్నాక్స్",
    addCart: "కార్ట్‌లో చేర్చండి",
    buyNow: "ఇప్పుడే కొనండి",
    productName: "ఉత్పత్తి పేరు",
    price: "ధర",
    stock: "స్టాక్",
    category: "వర్గం",
    quantity: "పరిమాణం",
    available: "అందుబాటులో ఉంది",
    outOfStock: "స్టాక్ లేదు",
    noProducts: "ఉత్పత్తులు అందుబాటులో లేవు",

    // Cart
    myCart: "నా షాపింగ్ కార్ట్",
    emptyCart: "మీ కార్ట్ ఖాళీగా ఉంది",
    continueShopping: "షాపింగ్ కొనసాగించండి",
    remove: "తొలగించండి",
    subtotal: "ఉప మొత్తం",
    total: "మొత్తం",
    deliveryCharge: "డెలివరీ ఛార్జీ",
    grandTotal: "మొత్తం చెల్లించాల్సిన ధర",
    proceedCheckout: "ఆర్డర్ వివరాలకు వెళ్లండి",

    // Checkout
    customerName: "కస్టమర్ పేరు",
    phone: "ఫోన్ నంబర్",
    email: "ఈమెయిల్ చిరునామా",
    address: "డెలివరీ చిరునామా",
    city: "నగరం",
    pincode: "పిన్ కోడ్",
    payment: "చెల్లింపు విధానం",
    cod: "డెలివరీ సమయంలో నగదు చెల్లింపు",
    placeOrder: "ఆర్డర్ చేయండి",
    deliveryDetails: "డెలివరీ వివరాలు",
    orderDetails: "ఆర్డర్ వివరాలు",

    // Orders
    myOrders: "నా ఆర్డర్లు",
    orderHistory: "ఆర్డర్ల చరిత్ర",
    orderId: "ఆర్డర్ నంబర్",
    orderDate: "ఆర్డర్ తేదీ",
    orderStatus: "ఆర్డర్ స్థితి",
    pending: "పెండింగ్‌లో ఉంది",
    confirmed: "నిర్ధారించబడింది",
    preparing: "సిద్ధం చేస్తున్నారు",
    outForDelivery: "డెలివరీకి బయలుదేరింది",
    delivered: "డెలివరీ పూర్తయింది",
    cancelled: "రద్దు చేయబడింది",
    noOrders: "ఆర్డర్లు కనుగొనబడలేదు",
    orderSuccess: "మీ ఆర్డర్ విజయవంతంగా నమోదైంది!",

    // Admin
    adminPanel: "అడ్మిన్ ప్యానెల్",
    manageProducts: "ఉత్పత్తుల నిర్వహణ",
    manageOrders: "ఆర్డర్ల నిర్వహణ",
    addProduct: "ఉత్పత్తిని జోడించండి",
    updateProduct: "ఉత్పత్తిని అప్‌డేట్ చేయండి",
    deleteProduct: "ఉత్పత్తిని తొలగించండి",
    dailyReports: "రోజువారీ నివేదికలు",
    todayOrders: "నేటి ఆర్డర్లు",
    todaySales: "నేటి అమ్మకాలు",
    yesterdayOrders: "నిన్నటి ఆర్డర్లు",
    yesterdaySales: "నిన్నటి అమ్మకాలు",
    deliveredOrders: "డెలివరీ చేసిన ఆర్డర్లు",
    pendingOrders: "పెండింగ్ ఆర్డర్లు",
    totalProducts: "మొత్తం ఉత్పత్తులు",
    totalOrders: "మొత్తం ఆర్డర్లు",
    totalSales: "మొత్తం అమ్మకాలు",
    customerDetails: "కస్టమర్ వివరాలు",
    orderItems: "ఆర్డర్ చేసిన ఉత్పత్తులు",
    changeStatus: "స్థితిని మార్చండి",
    confirmOrder: "ఆర్డర్ నిర్ధారించండి",

    // Messages
    addedToCart: "ఉత్పత్తి కార్ట్‌లో చేర్చబడింది",
    removedFromCart: "ఉత్పత్తి కార్ట్ నుండి తొలగించబడింది",
    orderPlaced: "మీ ఆర్డర్ విజయవంతంగా నమోదైంది",
    confirmDelete: "మీరు ఖచ్చితంగా తొలగించాలనుకుంటున్నారా?",
    somethingWrong: "ఏదో సమస్య వచ్చింది",
    loading: "లోడ్ అవుతోంది..."
  }

};


// ==========================================
// 2. GET CURRENT LANGUAGE
// ==========================================

function getCurrentLanguage() {

  return localStorage.getItem(LANGUAGE_KEY) || "en";

}


// ==========================================
// 3. TRANSLATION FUNCTION
// ==========================================

function translate(key) {

  const language = getCurrentLanguage();

  return translations[language]?.[key]
    || translations.en[key]
    || key;

}


// ==========================================
// 4. APPLY LANGUAGE TO PAGE
// ==========================================

function applyLanguage(language) {

  if (!translations[language]) {
    language = "en";
  }

  localStorage.setItem(LANGUAGE_KEY, language);

  document.documentElement.lang =
    language === "te" ? "te" : "en";

  // Translate normal HTML text
  document.querySelectorAll("[data-i18n]").forEach(element => {

    const key = element.dataset.i18n;

    const translatedText = translations[language][key];

    if (translatedText !== undefined) {

      element.textContent = translatedText;

    }

  });


  // Translate placeholders
  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {

    const key = element.dataset.i18nPlaceholder;

    const translatedText = translations[language][key];

    if (translatedText !== undefined) {

      element.placeholder = translatedText;

    }

  });


  // Translate title attributes
  document.querySelectorAll("[data-i18n-title]").forEach(element => {

    const key = element.dataset.i18nTitle;

    const translatedText = translations[language][key];

    if (translatedText !== undefined) {

      element.title = translatedText;

    }

  });


  // Update language selector
  const selector = document.getElementById("languageSelector");

  if (selector) {

    selector.value = language;

  }

}


// ==========================================
// 5. CREATE LANGUAGE SELECTOR
// ==========================================

function createLanguageSelector() {

  if (document.getElementById("languageSwitcher")) {
    return;
  }

  const wrapper = document.createElement("div");

  wrapper.id = "languageSwitcher";

  wrapper.style.cssText = `
    position: fixed;
    top: 15px;
    right: 15px;
    z-index: 99999;
    display: flex;
    align-items: center;
    gap: 7px;
    background: #ffffff;
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid #dddddd;
    box-shadow: 0 3px 10px rgba(0,0,0,0.12);
    font-family: Arial, sans-serif;
  `;

  const icon = document.createElement("span");

  icon.textContent = "🌐";

  const selector = document.createElement("select");

  selector.id = "languageSelector";

  selector.setAttribute("aria-label", "Select Language");

  selector.style.cssText = `
    border: none;
    outline: none;
    background: transparent;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    color: #222222;
  `;

  selector.innerHTML = `
    <option value="en">English</option>
    <option value="te">తెలుగు</option>
  `;

  selector.addEventListener("change", function () {

    applyLanguage(this.value);

  });

  wrapper.appendChild(icon);
  wrapper.appendChild(selector);

  document.body.appendChild(wrapper);

}


// ==========================================
// 6. SUPPORT DYNAMIC CONTENT
// ==========================================

// Call this after creating products or orders
// dynamically with JavaScript.

function refreshLanguage() {

  applyLanguage(getCurrentLanguage());

}


// ==========================================
// 7. INITIALIZE LANGUAGE SYSTEM
// ==========================================

function initializeLanguage() {

  createLanguageSelector();

  applyLanguage(getCurrentLanguage());

}


// ==========================================
// 8. START
// ==========================================

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initializeLanguage
  );

} else {

  initializeLanguage();

}
