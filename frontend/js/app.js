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

function getStoredUser() {
  try {
    const rawUser = localStorage.getItem('hireflow_user');
    return rawUser ? JSON.parse(rawUser) : null;
  } catch (err) {
    return null;
  }
}

function applyUserToDashboard(user) {
  if (!user) return;

  const name = user.name || '';
  const email = user.email || '';
  const createdAt = user.createdAt || '';
  const initials = getInitials(name || 'User');

  const heading = document.getElementById('welcomeHeading');
  if (heading && name) heading.textContent = `Welcome, ${name}`;

  const dashName = document.getElementById('dashName');
  if (dashName && name) dashName.textContent = name;

  const dashEmail = document.getElementById('dashEmail');
  if (dashEmail && email) dashEmail.textContent = email;

  const dashCreated = document.getElementById('dashCreated');
  if (dashCreated && createdAt) dashCreated.textContent = formatDate(createdAt);

  const profileInitials = document.getElementById('profile-initials');
  if (profileInitials) profileInitials.textContent = initials;

  const profileAvatar = document.getElementById('profile-avatar');
  if (profileAvatar) profileAvatar.textContent = initials;

  const profileName = document.getElementById('profile-name');
  if (profileName && name) profileName.textContent = name;

  const profileMeta = document.getElementById('profile-meta');
  if (profileMeta) {
    const followers = user.followers ?? 0;
    const following = user.following ?? 0;
    profileMeta.textContent = `${followers} followers · ${following} following`;
  }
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

  const cachedUser = getStoredUser();
  applyUserToDashboard(cachedUser);

  try {
    const data = await apiGet('/auth/profile');

    if (data.error || !data.user) {
      // Token expired or invalid; keep cached user visible if available.
      if (!cachedUser) {
        logout();
      }
      return;
    }

    localStorage.setItem('hireflow_user', JSON.stringify(data.user));
    applyUserToDashboard(data.user);

  } catch (err) {
    console.error('Dashboard load error:', err);
    if (!cachedUser) {
      logout();
    }
  }
}

// Run dashboard logic if we're on dashboard page
if (document.getElementById('welcomeHeading')) {
  loadDashboard();
}

// frontend/js/app.js (Additions)

// Generate Initials
function getInitials(name) {
  const parts = name.split(' ');
  let initials = parts[0][0];
  if (parts.length > 1) {
    initials += parts[parts.length - 1][0];
  }
  return initials.toUpperCase();
}

// Toggle Profile Menu
function toggleProfileMenu() {
  const popup = document.getElementById('profilePopup');
  popup.classList.toggle('show');
}

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  const btn = document.getElementById('profileMenuBtn');
  const popup = document.getElementById('profilePopup');
  
  if (btn && popup) {
    if (!btn.contains(e.target) && !popup.contains(e.target)) {
      popup.classList.remove('show');
    }
  }
});