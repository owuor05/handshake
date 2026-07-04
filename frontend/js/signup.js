document.addEventListener('DOMContentLoaded', () => {
  const signupBtn = document.getElementById('signupBtn');

  signupBtn?.addEventListener('click', async (e) => {
    e.preventDefault(); // Prevents the page from reloading brokenly

    const email = document.getElementById('signupEmail')?.value.trim();
    const fullName = document.getElementById('signupName')?.value.trim();
    const password = document.getElementById('signupPassword')?.value;
    const confirmPassword = document.getElementById('signupConfirmPassword')?.value;

    const errorEl = document.getElementById('signupError');
    const successEl = document.getElementById('signupSuccess');

    // Helper functions to show messages matching your layout definitions
    function showMsg(el, text, type = 'error') {
      if (el) {
        el.textContent = text;
        el.classList.remove('is-hidden');
        if (type === 'error') {
          el.className = "w-full text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-left";
        } else {
          el.className = "w-full text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg p-3 text-left";
        }
      }
    }

    if (errorEl) errorEl.classList.add('is-hidden');
    if (successEl) successEl.classList.add('is-hidden');

    // Basic Validations
    if (!email || !fullName || !password || !confirmPassword) {
      showMsg(errorEl, "Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      showMsg(errorEl, "Passwords do not match.");
      return;
    }

    signupBtn.textContent = 'Creating account...';
    signupBtn.disabled = true;

    try {
      // Fires the network request directly to your running Node server
      const response = await fetch('http://localhost:5000/api/auth/login', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName })
      });

      const data = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem('hireflow_token', data.token);
        localStorage.setItem('userEmail', email);
        
        showMsg(successEl, 'Account created successfully! Redirecting…', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      } else {
        showMsg(errorEl, data.message || 'Signup failed.');
        signupBtn.textContent = 'Create account';
        signupBtn.disabled = false;
      }
    } catch (err) {
      showMsg(errorEl, 'Could not connect to the authentication server.');
      signupBtn.textContent = 'Create account';
      signupBtn.disabled = false;
    }
  });
});