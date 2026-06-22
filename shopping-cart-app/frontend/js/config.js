// Base URL of the backend API. Change this if you deploy the backend elsewhere.
const API_BASE_URL = "https://green-basket-shopping-cart--rashmipra02.replit.app/api";

// ---------- Token / session helpers ----------
function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

function isLoggedIn() {
  return !!getToken();
}

function requireLogin() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
  }
}

function requireAdmin() {
  const user = getUser();
  if (!isLoggedIn() || !user || user.role !== "admin") {
    window.location.href = "login.html";
  }
}

// ---------- Generic API request wrapper ----------
// `body` may be a plain object (sent as JSON) or a FormData instance (for file uploads)
async function apiRequest(endpoint, { method = "GET", body = null, auth = true, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) headers["Content-Type"] = "application/json";
  if (auth && getToken()) headers["Authorization"] = `Bearer ${getToken()}`;

  const options = { method, headers };
  if (body) options.body = isFormData ? body : JSON.stringify(body);

  const res = await fetch(`${API_BASE_URL}${endpoint}`, options);
  let data;
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  return data;
}

// ---------- Small UI helpers shared across pages ----------
function showAlert(containerEl, message, type = "error") {
  containerEl.innerHTML = `<div class="alert ${type}">${message}</div>`;
}

function formatPrice(value) {
  return "Rs. " + Number(value).toFixed(2);
}

function resolveImageUrl(imagePath) {
  if (!imagePath) return "images/placeholder.png";
  return imagePath.startsWith("http")
    ? imagePath
    : `https://green-basket-shopping-cart--rashmipra02.replit.app${imagePath}`;
}

// ---------- Render navbar cart count on every page ----------
async function refreshCartBadge() {
  const badge = document.getElementById("cartCount");
  if (!badge || !isLoggedIn()) return;
  try {
    const cart = await apiRequest("/cart");
    const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  } catch (err) {
    // silently ignore — user might not be logged in yet
  }
}
