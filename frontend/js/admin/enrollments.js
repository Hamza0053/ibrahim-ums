document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Enrollments', 'enrollments');
    if (!user) return;

    document.getElementById('enrollmentForm').addEventListener('submit', saveEnrollment);
    await Promise.all([loadDropdowns(), loadEnrollments()]);
});

async function loadDropdowns() {
    const [stuData, crsData] = await Promise.all([
        apiRequest('/api/admin/students'),
        apiRequest('/api/admin/courses'),
    ]);

    document.getElementById('enrollStudentId').innerHTML = stuData.students
        .map((s) => `<option value="${s.id}">${escapeHtml(s.roll_number)} — ${escapeHtml(s.name)}</option>`)
        .join('');

    document.getElementById('enrollCourseId').innerHTML = crsData.courses
        .map((c) => `<option value="${c.id}">${escapeHtml(c.course_code)} — ${escapeHtml(c.title)}</option>`)
        .join('');
}

async function loadEnrollments() {
    const data = await apiRequest('/api/admin/enrollments');
    const tbody = document.getElementById('enrollmentsTableBody');
    if (data.enrollments.length === 0) {
        tbody.innerHTML = renderEmptyRow(5, 'No enrollments found.', 'bi-person-plus');
        return;
    }

    tbody.innerHTML = data.enrollments
        .map(
            (e) => `
        <tr>
            <td class="fw-medium">${escapeHtml(e.roll_number)}</td>
            <td>${escapeHtml(e.student_name)}</td>
            <td><span class="badge bg-light text-dark border me-1">${escapeHtml(e.course_code)}</span> ${escapeHtml(e.course_title)}</td>
            <td class="small text-muted">${escapeHtml(e.enrolled_at)}</td>
            <td class="text-end">
                <button class="btn btn-outline-danger btn-sm" onclick="removeEnrollment(${e.id})">
                    <i class="bi bi-trash"></i> Remove
                </button>
            </td>
        </tr>`
        )
        .join('');
}

async function saveEnrollment(e) {
    e.preventDefault();
    const payload = {
        student_id: document.getElementById('enrollStudentId').value,
        course_id: document.getElementById('enrollCourseId').value,
    };
    try {
        await apiRequest('/api/admin/enrollments', { method: 'POST', body: JSON.stringify(payload) });
        showAlert('pageAlert', 'Student enrolled successfully.', 'success');
        await loadEnrollments();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}

window.removeEnrollment = async (id) => {
    const confirmed = await confirmDialog('Remove Enrollment', 'Remove this student from the selected course?', 'Remove');
    if (!confirmed) return;
    try {
        await apiRequest(`/api/admin/enrollments/${id}`, { method: 'DELETE' });
        showAlert('pageAlert', 'Enrollment removed successfully.', 'success');
        await loadEnrollments();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
