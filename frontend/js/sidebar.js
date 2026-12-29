const SIDEBAR_MENUS = {
    admin: {
        portalLabel: 'Admin Portal',
        groups: [
            {
                label: 'Overview',
                items: [{ key: 'dashboard', title: 'Dashboard', href: '/pages/admin/dashboard.html', icon: 'bi-grid-1x2' }],
            },
            {
                label: 'Administration',
                items: [
                    { key: 'students', title: 'Students', href: '/pages/admin/students.html', icon: 'bi-people' },
                    { key: 'teachers', title: 'Teachers', href: '/pages/admin/teachers.html', icon: 'bi-person-badge' },
                    { key: 'departments', title: 'Departments', href: '/pages/admin/departments.html', icon: 'bi-building' },
                    { key: 'courses', title: 'Courses', href: '/pages/admin/courses.html', icon: 'bi-book' },
                    { key: 'enrollments', title: 'Enrollments', href: '/pages/admin/enrollments.html', icon: 'bi-person-plus' },
                    { key: 'notices', title: 'Notices', href: '/pages/admin/notices.html', icon: 'bi-megaphone' },
                ],
            },
        ],
    },
    faculty: {
        portalLabel: 'Faculty Portal',
        groups: [
            {
                label: 'Teaching',
                items: [
                    { key: 'dashboard', title: 'Dashboard', href: '/pages/faculty/dashboard.html', icon: 'bi-grid-1x2' },
                    { key: 'courses', title: 'My Courses', href: '/pages/faculty/courses.html', icon: 'bi-book' },
                    { key: 'attendance', title: 'Attendance', href: '/pages/faculty/attendance.html', icon: 'bi-calendar-check' },
                    { key: 'marks', title: 'Marks', href: '/pages/faculty/marks.html', icon: 'bi-award' },
                    { key: 'notices', title: 'Notices', href: '/pages/faculty/notices.html', icon: 'bi-megaphone' },
                ],
            },
        ],
    },
    student: {
        portalLabel: 'Student Portal',
        groups: [
            {
                label: 'Academics',
                items: [
                    { key: 'dashboard', title: 'Dashboard', href: '/pages/student/dashboard.html', icon: 'bi-grid-1x2' },
                    { key: 'profile', title: 'My Profile', href: '/pages/student/profile.html', icon: 'bi-person' },
                    { key: 'courses', title: 'My Courses', href: '/pages/student/courses.html', icon: 'bi-book' },
                    { key: 'attendance', title: 'My Attendance', href: '/pages/student/attendance.html', icon: 'bi-calendar-check' },
                    { key: 'results', title: 'My Results', href: '/pages/student/results.html', icon: 'bi-award' },
                    { key: 'notices', title: 'Notices', href: '/pages/student/notices.html', icon: 'bi-megaphone' },
                ],
            },
        ],
    },
};

function renderSidebar(user, activeKey) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    const config = SIDEBAR_MENUS[user.role];
    if (!config) return;

    const displayName = user.displayName || user.username;
    const initials = getInitials(displayName);
    const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);

    const groupsHtml = config.groups
        .map(
            (group) => `
        <div class="sidebar-section-label">${escapeHtml(group.label)}</div>
        <nav class="nav flex-column">
            ${group.items
                .map(
                    (item) => `
                <a class="nav-link ${item.key === activeKey ? 'active' : ''}" href="${item.href}">
                    <i class="bi ${item.icon}"></i> <span>${escapeHtml(item.title)}</span>
                </a>`
                )
                .join('')}
        </nav>`
        )
        .join('');

    sidebar.innerHTML = `
        <div class="sidebar-brand">
            <div class="sidebar-brand-icon"><i class="bi bi-mortarboard-fill"></i></div>
            <div>
                <div class="sidebar-brand-title">University Management System</div>
                <div class="sidebar-brand-sub">${escapeHtml(config.portalLabel)}</div>
            </div>
        </div>

        ${groupsHtml}

        <div class="sidebar-section-label">Account</div>
        <nav class="nav flex-column">
            <a class="nav-link ${activeKey === 'change-password' ? 'active' : ''}" href="/pages/change-password.html">
                <i class="bi bi-shield-lock"></i> <span>Change Password</span>
            </a>
        </nav>

        <div class="sidebar-footer d-flex align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2 min-w-0">
                <div class="sidebar-user-avatar">${escapeHtml(initials)}</div>
                <div class="lh-sm text-truncate">
                    <div class="small fw-semibold text-white text-truncate">${escapeHtml(displayName)}</div>
                    <div class="text-secondary" style="font-size: 0.7rem;">${escapeHtml(roleLabel)}</div>
                </div>
            </div>
            <button class="btn btn-sm btn-outline-light border-0 js-logout-btn" title="Logout">
                <i class="bi bi-box-arrow-right"></i>
            </button>
        </div>
    `;

    setupSidebarBackdrop();
}

function setupSidebarBackdrop() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    let backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        document.body.appendChild(backdrop);
        backdrop.addEventListener('click', () => {
            sidebar.classList.remove('show');
            backdrop.classList.remove('show');
        });
    }
}
