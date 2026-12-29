function getDashboardPath(role) {
    if (role === 'admin') return '/pages/admin/dashboard.html';
    if (role === 'faculty') return '/pages/faculty/dashboard.html';
    if (role === 'student') return '/pages/student/dashboard.html';
    return '/index.html';
}

async function initPortal(expectedRole, pageTitle, activeKey) {
    try {
        const data = await apiRequest('/api/auth/me');
        const user = data.user;

        if (expectedRole && user.role !== expectedRole) {
            window.location.href = getDashboardPath(user.role);
            return null;
        }

        if (typeof renderSidebar === 'function') renderSidebar(user, activeKey);
        if (typeof renderHeader === 'function') renderHeader(user, pageTitle);

        const welcomeEl = document.getElementById('welcomeUserName');
        if (welcomeEl) welcomeEl.textContent = user.displayName || user.username;

        setupLogoutButtons();
        return user;
    } catch (_) {
        window.location.href = '/index.html';
        return null;
    }
}

function setupLogoutButtons() {
    document.querySelectorAll('.js-logout-btn').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            try {
                await apiRequest('/api/auth/logout', { method: 'POST' });
            } finally {
                window.location.href = '/index.html';
            }
        });
    });
}

function setupChangePasswordForm() {
    const form = document.getElementById('changePasswordForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword !== confirmPassword) {
            showAlert('passwordAlert', 'New password and confirmation do not match.', 'danger');
            return;
        }

        try {
            const res = await apiRequest('/api/auth/change-password', {
                method: 'POST',
                body: JSON.stringify({ currentPassword, newPassword }),
            });
            showAlert('passwordAlert', res.message || 'Password updated successfully.', 'success');
            form.reset();
        } catch (err) {
            showAlert('passwordAlert', err.message, 'danger');
        }
    });
}

function setupLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    fetch('/api/auth/me')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
            if (data && data.user) {
                window.location.href = getDashboardPath(data.user.role);
            }
        })
        .catch(() => {});

    const toggleBtn = document.getElementById('togglePasswordBtn');
    const passwordInput = document.getElementById('password');
    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = passwordInput.type === 'password';
            passwordInput.type = isHidden ? 'text' : 'password';
            toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
        });
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const signInBtn = document.getElementById('signInBtn');
        const originalHtml = signInBtn ? signInBtn.innerHTML : '';

        if (signInBtn) {
            signInBtn.disabled = true;
            signInBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Signing In...';
        }

        try {
            const data = await apiRequest('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password }),
            });
            window.location.href = getDashboardPath(data.user.role);
        } catch (err) {
            showAlert('loginAlert', err.message, 'danger');
            if (signInBtn) {
                signInBtn.disabled = false;
                signInBtn.innerHTML = originalHtml;
            }
        }
    });
}
