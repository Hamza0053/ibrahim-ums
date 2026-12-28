async function apiRequest(url, options = {}) {
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        ...options,
    };

    const response = await fetch(url, config);
    let data = {};
    try {
        data = await response.json();
    } catch (_) {
        data = {};
    }

    if (!response.ok) {
        if (response.status === 401 && !window.location.pathname.endsWith('/index.html') && window.location.pathname !== '/') {
            window.location.href = '/index.html';
        }
        const error = new Error(data.error || 'Request failed');
        error.status = response.status;
        throw error;
    }

    return data;
}

function showAlert(containerId, message, type = 'success') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">
            ${escapeHtml(message)}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
}

function getDashboardPath(role) {
    if (role === 'admin') return '/admin/dashboard.html';
    if (role === 'faculty') return '/faculty/dashboard.html';
    if (role === 'student') return '/student/dashboard.html';
    return '/index.html';
}

function getInitials(name) {
    if (!name) return 'U';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

async function initPortal(expectedRole) {
    try {
        const data = await apiRequest('/api/auth/me');
        const user = data.user;

        if (user.role !== expectedRole) {
            window.location.href = getDashboardPath(user.role);
            return null;
        }

        const displayName = user.displayName || user.username;
        const userNameEl = document.getElementById('navUserName');
        const userRoleEl = document.getElementById('navUserRole');
        const userAvatarEl = document.getElementById('navUserAvatar');
        if (userNameEl) userNameEl.textContent = displayName;
        if (userRoleEl) userRoleEl.textContent = user.role.toUpperCase();
        if (userAvatarEl) userAvatarEl.textContent = getInitials(displayName);

        setupSidebarNavigation();
        setupLogoutButton();
        setupChangePasswordForm();

        return user;
    } catch (_) {
        window.location.href = '/index.html';
        return null;
    }
}

function setupSidebarNavigation() {
    const navLinks = document.querySelectorAll('.sidebar .nav-link[data-section]');
    const sections = document.querySelectorAll('.portal-section');
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    const topTitle = document.getElementById('topSectionTitle');

    let backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop && sidebar) {
        backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        document.body.appendChild(backdrop);
        backdrop.addEventListener('click', () => {
            sidebar.classList.remove('show');
            backdrop.classList.remove('show');
        });
    }

    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('show');
            if (backdrop) backdrop.classList.toggle('show');
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-section');

            navLinks.forEach((l) => l.classList.remove('active'));
            link.classList.add('active');

            sections.forEach((sec) => {
                sec.classList.toggle('d-none', sec.id !== targetId);
            });

            if (topTitle) {
                topTitle.textContent = link.textContent.trim();
            }

            if (sidebar) sidebar.classList.remove('show');
            if (backdrop) backdrop.classList.remove('show');
        });
    });
}

function setupLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (!logoutBtn) return;

    logoutBtn.addEventListener('click', async () => {
        try {
            await apiRequest('/api/auth/logout', { method: 'POST' });
        } finally {
            window.location.href = '/index.html';
        }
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
