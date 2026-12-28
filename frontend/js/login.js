document.addEventListener('DOMContentLoaded', async () => {
    // Redirect if already authenticated
    try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
            const data = await res.json();
            window.location.href = getDashboardPath(data.user.role);
            return;
        }
    } catch (_) {
        // Ignore and stay on login page
    }

    const toggleBtn = document.getElementById('togglePasswordBtn');
    const passwordInput = document.getElementById('password');
    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = passwordInput.type === 'password';
            passwordInput.type = isHidden ? 'text' : 'password';
            toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
        });
    }

    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        try {
            const data = await apiRequest('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password }),
            });
            window.location.href = getDashboardPath(data.user.role);
        } catch (err) {
            showAlert('loginAlert', err.message, 'danger');
        }
    });
});
