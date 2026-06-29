/* =============================================
   login.js — Login page logic
   ============================================= */

// If user already logged in, redirect to dashboard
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

/**
 * Handle the Continue button click.
 * First click validates email; second click attempts login.
 */
async function handleContinue() {
  hideMsg('loginError');
  hideMsg('loginSuccess');

  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const continueBtn = document.getElementById('continueBtn');

  const email = emailInput.value.trim();

  // Step 1: validate email, reveal password field
  if (!emailSubmitted) {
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

    // Show password field
    document.getElementById('passwordSection')?.classList.remove('is-hidden');
    passwordInput.focus();
    continueBtn.textContent = 'Log in';
    emailSubmitted = true;
    return;
  }

  // Step 2: attempt login
  const password = passwordInput.value;

  if (!password) {
    showMsg('loginError', 'Please enter your password.');
    passwordInput.classList.add('error');
    return;
  }

  continueBtn.textContent = 'Logging in…';
  continueBtn.disabled = true;

  try {
    const data = await apiPost('/auth/login', { email, password });

    if (data.token) {
      localStorage.setItem('hireflow_token', data.token);
      if (data.user) {
        localStorage.setItem('hireflow_user', JSON.stringify(data.user));
      }
      showMsg('loginSuccess', 'Login successful! Redirecting…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
    } else {
      showMsg('loginError', data.message || 'Invalid email or password.');
      continueBtn.textContent = 'Log in';
      continueBtn.disabled = false;
    }
  } catch (err) {
    showMsg('loginError', 'Could not connect to the server. Is it running?');
    continueBtn.textContent = 'Log in';
    continueBtn.disabled = false;
  }
}

// Allow pressing Enter to submit
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginEmail')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleContinue();
  });
  document.getElementById('loginPassword')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleContinue();
  });
});
