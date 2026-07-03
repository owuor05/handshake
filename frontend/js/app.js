document.addEventListener('DOMContentLoaded', () => {
    // 1. Process URL OAuth Token Fragments from Google Redirect
    const hash = window.location.hash;
    if (hash) {
        const params = new URLSearchParams(hash.replace('#', '?'));
        const accessToken = params.get('access_token');
        const email = params.get('email');
        
        if (accessToken) {
            localStorage.setItem('hireflow_token', accessToken);
            if (email) localStorage.setItem('userEmail', decodeURIComponent(email));
            
            // Clean up the URL fragment window address string elegantly
            window.history.replaceState(null, null, window.location.pathname);
        }
    }

    // 2. Strict Session Authentication Route Guard
    const token = localStorage.getItem('hireflow_token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // 3. Global Sign-Out Core Routine
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.clear();
        window.location.href = 'login.html';
    });
});