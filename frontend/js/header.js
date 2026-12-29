function renderHeader(user, pageTitle) {
    const header = document.getElementById('topHeader');
    if (!header) return;

    const displayName = user.displayName || user.username;
    const initials = getInitials(displayName);
    const roleName = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    const badgeClass =
        user.role === 'admin'
            ? 'bg-primary-subtle text-primary'
            : user.role === 'faculty'
            ? 'bg-success-subtle text-success'
            : 'bg-info-subtle text-info-emphasis';

    const noticesHref = `/pages/${user.role}/notices.html`;
    const profileItem =
        user.role === 'student'
            ? `<li><a class="dropdown-item small" href="/pages/student/profile.html"><i class="bi bi-person me-2"></i>My Profile</a></li>`
            : '';

    header.innerHTML = `
        <div class="d-flex align-items-center gap-3">
            <button id="sidebarToggle" class="header-icon-btn" title="Toggle Sidebar">
                <i class="bi bi-list fs-5"></i>
            </button>
            <div>
                <h6 class="mb-0 fw-semibold">${escapeHtml(pageTitle)}</h6>
                <nav aria-label="breadcrumb" class="d-none d-sm-block">
                    <ol class="breadcrumb mb-0" style="font-size: 0.72rem;">
                        <li class="breadcrumb-item text-muted">UMS</li>
                        <li class="breadcrumb-item text-muted">${escapeHtml(roleName)}</li>
                        <li class="breadcrumb-item active text-primary fw-medium">${escapeHtml(pageTitle)}</li>
                    </ol>
                </nav>
            </div>
        </div>

        <div class="d-flex align-items-center gap-2">
            <a href="${noticesHref}" class="header-icon-btn" title="Campus Notices">
                <i class="bi bi-bell"></i>
            </a>
            <div class="dropdown">
                <button class="btn btn-light bg-white border d-flex align-items-center gap-2 py-1 px-2 rounded-3 dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    <div class="user-avatar">${escapeHtml(initials)}</div>
                    <div class="text-start lh-sm d-none d-sm-block">
                        <div class="small fw-semibold">${escapeHtml(displayName)}</div>
                        <span class="badge ${badgeClass}" style="font-size: 0.62rem;">${escapeHtml(user.role.toUpperCase())}</span>
                    </div>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                    ${profileItem}
                    <li><a class="dropdown-item small" href="/pages/change-password.html"><i class="bi bi-shield-lock me-2"></i>Change Password</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item small text-danger js-logout-btn" href="#"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
                </ul>
            </div>
        </div>
    `;

    const toggleBtn = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            if (window.innerWidth < 768) {
                sidebar.classList.toggle('show');
                if (backdrop) backdrop.classList.toggle('show');
            } else {
                document.body.classList.toggle('sidebar-collapsed');
            }
        });
    }
}
