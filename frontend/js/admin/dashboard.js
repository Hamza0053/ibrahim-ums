document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Dashboard', 'dashboard');
    if (!user) return;

    const [statsRes, studentsRes, noticesRes] = await Promise.all([
        apiRequest('/api/admin/stats'),
        apiRequest('/api/admin/students'),
        apiRequest('/api/notices'),
    ]);

    document.getElementById('statStudents').textContent = statsRes.stats.students;
    document.getElementById('statTeachers').textContent = statsRes.stats.teachers;
    document.getElementById('statDepartments').textContent = statsRes.stats.departments;
    document.getElementById('statCourses').textContent = statsRes.stats.courses;

    const recentStudents = studentsRes.students.slice(0, 5);
    const tbody = document.getElementById('recentStudentsBody');
    if (recentStudents.length === 0) {
        tbody.innerHTML = renderEmptyRow(4, 'No students registered yet.', 'bi-people');
    } else {
        tbody.innerHTML = recentStudents
            .map(
                (s) => `
            <tr>
                <td class="fw-medium">${escapeHtml(s.roll_number)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.department_name)}</td>
                <td><span class="badge bg-primary-subtle text-primary">Sem ${s.semester}</span></td>
            </tr>`
            )
            .join('');
    }

    const recentNotices = noticesRes.notices.slice(0, 3);
    const noticesEl = document.getElementById('dashRecentNotices');
    noticesEl.innerHTML =
        recentNotices.length === 0
            ? '<div class="text-muted small text-center py-3">No notices published yet.</div>'
            : recentNotices
                  .map(
                      (n) => `
                <div class="pb-2 mb-2 border-bottom">
                    <div class="fw-semibold small">${escapeHtml(n.title)}</div>
                    <div class="text-muted" style="font-size: 0.75rem;">${escapeHtml(n.created_at)} • ${escapeHtml(n.published_by_username)}</div>
                </div>`
                  )
                  .join('');
});
