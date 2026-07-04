/* =====================================================================
   login.js — Login page logic (Direct Server Sync & Tailwind Managed)
   ===================================================================== */

if (localStorage.getItem('hireflow_token')) {
  window.location.href = 'dashboard.html';
}

const pendingSignupEmail = sessionStorage.getItem('pending_signup_email');
if (pendingSignupEmail) {
  document.addEventListener('DOMContentLoaded', () => {
    const loginEmail = document.getElementById('loginEmail');
    if (loginEmail && !loginEmail.value) {
      loginEmail.value = pendingSignupEmail;
    }
    sessionStorage.removeItem('pending_signup_email');
  });
}

let emailSubmitted = false;
let verifiedEmailCache = ''; 

// Helper function to validate email strings locally
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Visual helpers mapped natively to your Tailwind utility classes (.is-hidden)
function showMsg(id, text, type = 'error') {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = text;
    el.classList.remove('is-hidden'); 
    
    if (type === 'success') {
      el.className = "w-full text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg p-3 text-left";
    } else {
      el.className = "w-full text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-left";
    }
  }
}

function hideMsg(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('is-hidden'); 
}

async function handleContinue() {
  hideMsg('loginError');
  hideMsg('loginSuccess');

  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const continueBtn = document.getElementById('continueBtn');

  // Step 1: Validate email format and reveal password field
  if (!emailSubmitted) {
    const email = emailInput.value.trim();

    if (!email) {
      showMsg('loginError', 'Please enter your email address.');
      emailInput.classList.add('border-red-500');
      return;
    }
    if (!isValidEmail(email)) {
      showMsg('loginError', 'Please enter a valid email address.');
      emailInput.classList.add('border-red-500');
      return;
    }
    
    emailInput.classList.remove('border-red-500');
    verifiedEmailCache = email.toLowerCase(); 

    document.getElementById('passwordSection')?.classList.remove('is-hidden');
    passwordInput.focus();
    continueBtn.textContent = 'Log in';
    emailSubmitted = true;
    return;
  }

  // Step 2: Extract password and send cached email to backend
  const password = passwordInput.value;

  if (!password) {
    showMsg('loginError', 'Please enter your password.');
    passwordInput.classList.add('border-red-500');
    return;
  }

  continueBtn.textContent = 'Logging in…';
  continueBtn.disabled = true;

  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ email: verifiedEmailCache, password })
    });

    const data = await response.json();

    if (response.ok && data.token) {
      localStorage.setItem('hireflow_token', data.token);
      localStorage.setItem('userEmail', verifiedEmailCache);
      
      if (data.user) {
        localStorage.setItem('hireflow_user', JSON.stringify(data.user));
      }
      
      showMsg('loginSuccess', 'Login successful! Redirecting…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
    } else {
      const errMsg = data?.message || 'Invalid email or password.';
      showMsg('loginError', errMsg);
      continueBtn.textContent = 'Log in';
      continueBtn.disabled = false;
    }
  } catch (err) {
    showMsg('loginError', 'Could not connect to the server.');
    continueBtn.textContent = 'Log in';
    continueBtn.disabled = false;
  }
}

// Event Listener Mapping for Buttons and Inputs
document.addEventListener('DOMContentLoaded', () => {
  // Bind continue button click event directly
  document.getElementById('continueBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    handleContinue();
  });

  // 🟢 CLEANED: Blown away the click listener interceptor entirely so anchor link goes out 100% natively

  // Handle physical Enter key triggers safely across inputs
  document.getElementById('loginEmail')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleContinue();
    }
  });
  document.getElementById('loginPassword')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleContinue();
    }
  });
});