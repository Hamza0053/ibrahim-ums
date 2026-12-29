document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student', 'Dashboard', 'dashboard');
    if (!user) return;

    const [dashData, coursesData] = await Promise.all([
        apiRequest('/api/student/dashboard'),
        apiRequest('/api/student/courses'),
    ]);

    document.getElementById('stuDashCourses').textContent = dashData.enrolledCount;
    document.getElementById('stuDashAttendance').textContent = `${dashData.attendance.percentage}%`;

    const coursesBody = document.getElementById('stuDashCoursesBody');
    if (coursesData.courses.length === 0) {
        coursesBody.innerHTML = renderEmptyRow(3, 'Not enrolled in any courses.', 'bi-book');
    } else {
        coursesBody.innerHTML = coursesData.courses
            .map(
                (c) => `
            <tr>
                <td><span class="badge bg-dark">${escapeHtml(c.course_code)}</span></td>
                <td class="fw-medium">${escapeHtml(c.title)}</td>
                <td class="text-muted">${c.teacher_name ? escapeHtml(c.teacher_name) : 'Unassigned'}</td>
            </tr>`
            )
            .join('');
    }

    const recentContainer = document.getElementById('stuRecentNotices');
    if (!dashData.recentNotices || dashData.recentNotices.length === 0) {
        recentContainer.innerHTML = '<div class="text-muted small text-center py-3">No recent notices.</div>';
    } else {
        recentContainer.innerHTML = dashData.recentNotices
            .map(
                (n) => `
            <div class="pb-2 mb-2 border-bottom">
                <div class="fw-semibold small">${escapeHtml(n.title)}</div>
                <div class="text-muted" style="font-size: 0.75rem;">${escapeHtml(n.created_at)} • ${escapeHtml(n.published_by_username)}</div>
            </div>`
            )
            .join('');
    }
});
