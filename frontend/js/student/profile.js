document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student', 'My Profile', 'profile');
    if (!user) return;

    const data = await apiRequest('/api/student/profile');
    const p = data.profile;
    document.getElementById('stuProfileBody').innerHTML = `
        <tr><th class="text-muted" style="width: 170px;">Roll Number</th><td class="fw-semibold">${escapeHtml(p.roll_number)}</td></tr>
        <tr><th class="text-muted">Full Name</th><td>${escapeHtml(p.name)}</td></tr>
        <tr><th class="text-muted">Username</th><td><code>${escapeHtml(p.username)}</code></td></tr>
        <tr><th class="text-muted">Department</th><td>${escapeHtml(p.department_name)} (${escapeHtml(p.department_code)})</td></tr>
        <tr><th class="text-muted">Degree</th><td>${escapeHtml(p.degree)}</td></tr>
        <tr><th class="text-muted">Semester</th><td><span class="badge bg-primary-subtle text-primary">Semester ${p.semester}</span></td></tr>
        <tr><th class="text-muted">Email</th><td>${escapeHtml(p.email)}</td></tr>
    `;
});
