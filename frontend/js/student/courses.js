document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student', 'My Courses', 'courses');
    if (!user) return;

    const data = await apiRequest('/api/student/courses');
    const tbody = document.getElementById('stuCoursesBody');
    if (data.courses.length === 0) {
        tbody.innerHTML = renderEmptyRow(5, 'Not enrolled in any courses.', 'bi-book');
        return;
    }

    tbody.innerHTML = data.courses
        .map(
            (c) => `
        <tr>
            <td><span class="badge bg-dark">${escapeHtml(c.course_code)}</span></td>
            <td class="fw-medium">${escapeHtml(c.title)}</td>
            <td>${c.credit_hours}</td>
            <td>${escapeHtml(c.department_name)}</td>
            <td>${c.teacher_name ? escapeHtml(c.teacher_name) : '<span class="text-muted">Unassigned</span>'}</td>
        </tr>`
        )
        .join('');
});
