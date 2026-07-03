/* =============================================
   login.js — Login page logic (Direct Server Sync)
   ============================================= */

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

// Visual helpers matching your layout definitions
function showMsg(id, text, type = 'error') {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = text;
    el.className = `msg ${type}`;
    el.style.display = 'block';
  }
}

function hideMsg(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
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
      emailInput.classList.add('error');
      return;
    }
    if (!isValidEmail(email)) {
      showMsg('loginError', 'Please enter a valid email address.');
      emailInput.classList.add('error');
      return;
    }
    
    emailInput.classList.remove('error');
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
    passwordInput.classList.add('error');
    return;
  }

  continueBtn.textContent = 'Logging in…';
  continueBtn.disabled = true;

  try {
    // Clean direct routing pointing to your live local Node engine
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ email: verifiedEmailCache, password })
    });

    const data = await response.json();

    if (response.ok && data.token) {
      // Save primary authentication credentials
      localStorage.setItem('hireflow_token', data.token);
      
      // Save the email address specifically for the dynamic initials function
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

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginEmail')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleContinue();
  });
  document.getElementById('loginPassword')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleContinue();
  });
});