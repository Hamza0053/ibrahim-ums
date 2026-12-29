document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('faculty', 'My Courses', 'courses');
    if (!user) return;

    const data = await apiRequest('/api/faculty/courses');
    const tbody = document.getElementById('facultyCoursesBody');
    if (data.courses.length === 0) {
        tbody.innerHTML = renderEmptyRow(6, 'No assigned courses.', 'bi-book');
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
            <td><span class="badge bg-light text-dark border">${c.enrolled_count}</span></td>
            <td class="text-end">
                <button class="btn btn-outline-primary btn-sm" onclick="viewCourseStudents(${c.id})">
                    <i class="bi bi-people me-1"></i>View Students
                </button>
            </td>
        </tr>`
        )
        .join('');
});

window.viewCourseStudents = async (courseId) => {
    try {
        const data = await apiRequest(`/api/faculty/courses/${courseId}/students`);
        document.getElementById('courseStudentsCard').classList.remove('d-none');
        document.getElementById('courseStudentsHeader').textContent = `Enrolled Students — ${data.course.course_code} (${data.course.title})`;

        const tbody = document.getElementById('courseStudentsBody');
        if (data.students.length === 0) {
            tbody.innerHTML = renderEmptyRow(5, 'No students enrolled in this course.', 'bi-people');
            return;
        }

        tbody.innerHTML = data.students
            .map(
                (s) => `
            <tr>
                <td class="fw-medium">${escapeHtml(s.roll_number)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.department_name)}</td>
                <td><span class="badge bg-light text-dark border">${escapeHtml(s.degree)} • Sem ${s.semester}</span></td>
                <td class="text-muted">${escapeHtml(s.email)}</td>
            </tr>`
            )
            .join('');
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
