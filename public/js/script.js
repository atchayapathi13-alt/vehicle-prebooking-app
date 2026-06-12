/* =========================================================
   VehicleHub — Shared JavaScript Utilities
   ========================================================= */

const API = 'http://localhost:3000/api';

/* ---- Toast Notifications ---- */
function showToast(message, type = 'info', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.4s ease forwards';
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

/* ---- Auth Helpers ---- */
async function getMe() {
  try {
    const res = await fetch(`${API}/auth/me`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch { return null; }
}

async function requireAuth(redirectTo = '/pages/login.html') {
  const user = await getMe();
  if (!user) { window.location.href = redirectTo; return null; }
  return user;
}

async function requireAdmin(redirectTo = '/pages/admin-login.html') {
  const user = await getMe();
  if (!user || user.role !== 'admin') { window.location.href = redirectTo; return null; }
  return user;
}

async function logout() {
  await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' });
  window.location.href = '/pages/index.html';
}

/* ---- Format Helpers ---- */
function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function daysBetween(d1, d2) {
  return Math.ceil((new Date(d2) - new Date(d1)) / (1000 * 60 * 60 * 24));
}

function statusBadge(status) {
  const map = {
    pending: 'badge-warning',
    confirmed: 'badge-success',
    completed: 'badge-info',
    cancelled: 'badge-danger',
    available: 'badge-success',
    unavailable: 'badge-danger'
  };
  return `<span class="badge ${map[status] || 'badge-muted'}">${capitalize(status)}</span>`;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function renderStars(rating, max = 5) {
  const r = Math.round(rating);
  let html = '';
  for (let i = 1; i <= max; i++) {
    html += i <= r ? '★' : '☆';
  }
  return `<span class="stars" title="${rating}/5">${html}</span>`;
}

function loading(el, show = true, text = 'Loading...') {
  if (show) el.innerHTML = `<div class="loading-center"><div class="spinner"></div></div>`;
  else el.innerHTML = '';
}

/* ---- Navbar Scroll Effect ---- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}

/* ---- Hamburger Mobile Menu ---- */
function initHamburger() {
  const btn = document.querySelector('.hamburger');
  const nav = document.querySelector('.nav-links');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => nav.classList.toggle('open'));
}

/* ---- Navbar User State ---- */
async function initNavUser() {
  const userLinks = document.querySelector('.nav-user-area');
  if (!userLinks) return;

  const user = await getMe();
  if (user) {
    userLinks.innerHTML = `
      <a href="/pages/dashboard.html" class="nav-links a">Dashboard</a>
      <a href="#" class="nav-btn btn" onclick="logout(); return false;">Logout</a>
    `;
  } else {
    userLinks.innerHTML = `
      <a href="/pages/login.html" class="nav-links a">Login</a>
      <a href="/pages/register.html" class="nav-btn btn">Get Started</a>
    `;
  }
}

/* ---- Vehicle Card Builder ---- */
function buildVehicleCard(v) {
  const avgRating = parseFloat(v.avg_rating) || 0;
  return `
    <div class="vehicle-card">
      <div class="vehicle-img-wrap">
        <img src="${v.image_url || 'https://via.placeholder.com/400x200?text=No+Image'}"
             alt="${v.vehicle_name}" class="vehicle-img"
             onerror="this.src='https://via.placeholder.com/400x200?text=Vehicle'">
        <span class="vehicle-badge ${v.availability_status === 'available' ? 'available' : 'unavailable'}">
          ${v.availability_status === 'available' ? '✓ Available' : '✗ Unavailable'}
        </span>
      </div>
      <div class="vehicle-info">
        <div class="vehicle-name">${v.vehicle_name}</div>
        <div class="vehicle-brand">${v.brand || ''} ${v.model || ''}</div>
        <div class="vehicle-specs">
          <span class="spec-tag">🏎 ${v.vehicle_type}</span>
          <span class="spec-tag">⛽ ${v.fuel_type || 'N/A'}</span>
          <span class="spec-tag">💺 ${v.seating_capacity || '—'} seats</span>
        </div>
        ${avgRating > 0 ? `<div class="mb-1">${renderStars(avgRating)} <small class="text-muted">(${v.review_count || 0})</small></div>` : ''}
      </div>
      <div class="vehicle-footer">
        <div class="vehicle-price">${formatCurrency(v.price_per_day)}<span>/day</span></div>
        <a href="/pages/booking.html?id=${v.id}" class="btn btn-primary btn-sm">Book Now</a>
      </div>
    </div>
  `;
}

/* ---- API Helper ---- */
async function apiFetch(url, options = {}) {
  const defaults = {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' }
  };
  const res = await fetch(API + url, { ...defaults, ...options, headers: { ...defaults.headers, ...(options.headers || {}) } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Init common stuff on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHamburger();
  initNavUser();
});
