/* =============================================
   signup.js — Signup page logic
   ============================================= */

// If already logged in, go to dashboard
if (localStorage.getItem('hireflow_token')) {
  window.location.href = 'dashboard.html';
}

let emailForSignup = '';

function updateSignupInitials() {
  const nameInput = document.getElementById('signupName');
  const badge = document.getElementById('signupInitialsBadge');

  if (!nameInput || !badge) return;

  const initials = nameInput.value.trim() ? getInitials(nameInput.value.trim()) : '--';
  badge.textContent = initials;
}

/** Step 1: Validate email and move to details step */
function handleEmailNext() {
  hideMsg('signupError');

  const emailInput = document.getElementById('signupEmail');
  const email = emailInput.value.trim();

  if (!email) {
    showMsg('signupError', 'Please enter your email address.');
    emailInput.classList.add('error');
    return;
  }
  if (!isValidEmail(email)) {
    showMsg('signupError', 'Please enter a valid email address.');
    emailInput.classList.add('error');
    return;
  }

  emailForSignup = email;
  emailInput.classList.remove('error');

  // Show step 2
  document.getElementById('step1').classList.add('is-hidden');
  const step2 = document.getElementById('step2');
  step2.classList.remove('is-hidden');
  document.getElementById('signupName').focus();
  updateSignupInitials();
}

/** Go back to email step */
function backToEmail() {
  document.getElementById('step2').classList.add('is-hidden');
  document.getElementById('step1').classList.remove('is-hidden');
  hideMsg('signupError');
}

/** Step 2: Submit full signup */
async function handleSignup() {
  hideMsg('signupError');
  hideMsg('signupSuccess');

  const name = document.getElementById('signupName').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirm = document.getElementById('signupConfirm').value;

  // Validate
  if (!name) {
    showMsg('signupError', 'Please enter your full name.');
    document.getElementById('signupName').classList.add('error');
    return;
  }
  if (password.length < 8) {
    showMsg('signupError', 'Password must be at least 8 characters.');
    document.getElementById('signupPassword').classList.add('error');
    return;
  }
  if (password !== confirm) {
    showMsg('signupError', 'Passwords do not match.');
    document.getElementById('signupConfirm').classList.add('error');
    return;
  }

  const submitBtn = document.querySelector('#step2 .btn-dark');
  submitBtn.textContent = 'Creating account…';
  submitBtn.disabled = true;

  try {
    const data = await apiPost('/auth/signup', {
      name,
      email: emailForSignup,
      password,
    });

    if (data.token && data.user) {
      localStorage.setItem('hireflow_token', data.token);
      localStorage.setItem('hireflow_user', JSON.stringify(data.user));
      sessionStorage.removeItem('pending_signup_email');
      showMsg('signupSuccess', 'Account created! Redirecting to your dashboard…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    } else {
      const errMsg = data.errors?.[0]?.msg || data.message || 'Something went wrong.';
      showMsg('signupError', errMsg);
      submitBtn.textContent = 'Create account';
      submitBtn.disabled = false;
    }
  } catch (err) {
    showMsg('signupError', 'Could not connect to the server. Is it running?');
    submitBtn.textContent = 'Create account';
    submitBtn.disabled = false;
  }
}

// Enter key support
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('signupEmail')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleEmailNext();
  });
  document.getElementById('signupName')?.addEventListener('input', updateSignupInitials);
  document.getElementById('signupPassword')?.addEventListener('input', hideMsg.bind(null, 'signupError'));
  document.getElementById('signupConfirm')?.addEventListener('input', hideMsg.bind(null, 'signupError'));
});
