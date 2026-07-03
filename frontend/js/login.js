if (localStorage.getItem('hireflow_token')) {
    window.location.href = 'dashboard.html';
}

let emailSubmitted = false;
let verifiedEmailCache = '';

function showMsg(id, text, type = 'error') {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    
    if (type === 'error') {
        el.className = "w-full text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-left block font-medium mb-1";
    } else if (type === 'info') {
        el.className = "w-full text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-3 text-left block font-medium mb-1";
    } else {
        el.className = "w-full text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg p-3 text-left block font-medium mb-1";
    }
}

async function handleContinue() {
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const continueBtn = document.getElementById('continueBtn');
    const passSection = document.getElementById('passwordSection');
    
    if (!emailInput || !continueBtn) return;

    // --- PHASE 1: Verify Email Registry ---
    if (!emailSubmitted) {
        const email = emailInput.value.trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMsg('loginError', 'Please enter a valid email address.', 'error');
            return;
        }
        
        continueBtn.textContent = 'Checking…';
        continueBtn.disabled = true;

        try {
            const response = await fetch(`http://localhost:5000/api/auth/check-user?email=${encodeURIComponent(email)}`);
            
            if (response.status === 404) {
                // If unregistered new user, route straight away to signup with the exact text layout parameters
                window.location.href = `signup.html?status=new_user_attempt&email=${encodeURIComponent(email)}`;
                return;
            }

            // Existing User: Remove the is-hidden structural class cleanly
            verifiedEmailCache = email.toLowerCase();
            if (passSection) {
                passSection.classList.remove('is-hidden');
            }
            if (passwordInput) {
                passwordInput.focus();
            }
            
            showMsg('loginError', 'Please input your password.', 'info');
            continueBtn.textContent = 'Log in';
            emailSubmitted = true;
            continueBtn.disabled = false;
            
        } catch (err) {
            showMsg('loginError', 'Could not connect to authentication server.', 'error');
            continueBtn.textContent = 'Continue with email';
            continueBtn.disabled = false;
        }
        return;
    }

    // --- PHASE 2: Core Password Verification ---
    const password = passwordInput ? passwordInput.value : '';
    if (!password) {
        showMsg('loginError', 'Please enter your password.', 'error');
        return;
    }

    continueBtn.textContent = 'Logging in…';
    continueBtn.disabled = true;

    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: verifiedEmailCache, password })
        });
        const data = await response.json();

        if (response.ok && data.token) {
            localStorage.setItem('hireflow_token', data.token);
            localStorage.setItem('userEmail', verifiedEmailCache);
            window.location.href = 'dashboard.html';
        } else {
            showMsg('loginError', data.message || 'Invalid credentials.', 'error');
            continueBtn.textContent = 'Log in';
            continueBtn.disabled = false;
        }
    } catch {
        showMsg('loginError', 'Server communication error.', 'error');
        continueBtn.textContent = 'Log in';
        continueBtn.disabled = false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('continueBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        handleContinue();
    });

    document.getElementById('googleBtn')?.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/google');
            const data = await response.json();
            if (response.ok && data.url) window.location.href = data.url;
        } catch {
            showMsg('loginError', 'Backend engine offline.', 'error');
        }
    });
});