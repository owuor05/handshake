/* =============================================
   app.js — Shared utilities + Dashboard logic
   ============================================= */

const API_BASE = 'http://localhost:5000/api';

// ---- Utility helpers ----

/**
 * Show a message element
 * @param {string} id - element id
 * @param {string} text - message text
 * @param {'error'|'success'} type
 */
function showMsg(id, text, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = `msg ${type} show`;
}

/** Hide a message element */
function hideMsg(id) {
  const el = document.getElementById(id);
  if (el) el.className = 'msg';
}

/**
 * POST JSON to API
 * @param {string} endpoint
 * @param {object} body
 */
async function apiPost(endpoint, body) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

/**
 * GET from protected API route (sends JWT)
 * @param {string} endpoint
 */
async function apiGet(endpoint) {
  const token = localStorage.getItem('hireflow_token');
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

/** Basic email validation */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Format ISO date string nicely */
function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ---- Google login stub ----
function handleGoogleLogin() {
  alert('Google OAuth requires additional setup. Please use email login for now.');
}

// ---- Logout ----
function logout() {
  localStorage.removeItem('hireflow_token');
  window.location.href = 'login.html';
}

// ---- Dashboard ----
async function loadDashboard() {
  const token = localStorage.getItem('hireflow_token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  try {
    const data = await apiGet('/auth/profile');

    if (data.error || !data.user) {
      // Token expired or invalid
      logout();
      return;
    }

    const { name, email, createdAt } = data.user;

    const heading = document.getElementById('welcomeHeading');
    if (heading) heading.textContent = `Welcome, ${name}`;

    const dashName = document.getElementById('dashName');
    if (dashName) dashName.textContent = name;

    const dashEmail = document.getElementById('dashEmail');
    if (dashEmail) dashEmail.textContent = email;

    const dashCreated = document.getElementById('dashCreated');
    if (dashCreated) dashCreated.textContent = formatDate(createdAt);

  } catch (err) {
    console.error('Dashboard load error:', err);
    logout();
  }
}

// Run dashboard logic if we're on dashboard page
if (document.getElementById('welcomeHeading')) {
  loadDashboard();
}
