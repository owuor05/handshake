const checkUrlParams = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');
    
    if (status === 'unregistered' || status === 'new_user_attempt') {
        // Output exact text layout requirement
        const errorText = "Please sign up to continue to Handshake";
        
        const signupMsgDiv = document.getElementById('signupMsg');
        if (signupMsgDiv) {
            signupMsgDiv.textContent = errorText;
            signupMsgDiv.className = "w-full text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-left block font-medium mb-4";
        }
        
        const missingEmail = urlParams.get('email');
        const signupEmailInput = document.getElementById('signupEmail');
        if (missingEmail && signupEmailInput) {
            signupEmailInput.value = decodeURIComponent(missingEmail);
        }
    }
};

function showMsg(id, text, type = 'error') {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    el.className = type === 'error' 
        ? "w-full text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-left block font-medium mb-4" 
        : "w-full text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg p-3 text-left block font-medium mb-4";
}

document.addEventListener('DOMContentLoaded', () => {
    checkUrlParams();

    const signupForm = document.getElementById('signupForm');
    
    signupForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('signupEmail').value.trim();
        const name = document.getElementById('signupName')?.value.trim() || '';
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        if (!email || !password) {
            showMsg('signupMsg', 'Please fill in all required fields.', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showMsg('signupMsg', 'Passwords do not match.', 'error');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name })
            });
            const data = await response.json();

            if (response.ok) {
                showMsg('signupMsg', 'Account created successfully! Logging you in...', 'success');
                
                // If backend provided an active token (because email verification is OFF)
                if (data.token) {
                    localStorage.setItem('hireflow_token', data.token);
                    localStorage.setItem('userEmail', email.toLowerCase());
                    
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1200);
                } else {
                    // Fallback in case confirmation is still enabled
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                }
            } else {
                showMsg('signupMsg', data.message || 'Registration failed.', 'error');
            }
        } catch (err) {
            showMsg('signupMsg', 'Backend engine offline.', 'error');
        }
    });

    document.getElementById('googleSignupBtn')?.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/google');
            const data = await response.json();
            if (response.ok && data.url) window.location.href = data.url;
        } catch {
            showMsg('signupMsg', 'Backend engine offline.', 'error');
        }
    });
});