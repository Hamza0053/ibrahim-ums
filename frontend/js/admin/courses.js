let coursesCache = [];
let departmentsCache = [];
let teachersCache = [];
let courseModal;

document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Courses', 'courses');
    if (!user) return;

    courseModal = new bootstrap.Modal(document.getElementById('courseModal'));
    document.getElementById('addCourseBtn').addEventListener('click', () => openCourseModal());
    document.getElementById('courseForm').addEventListener('submit', saveCourse);

    await Promise.all([loadDepartments(), loadTeachers(), loadCourses()]);
});

async function loadDepartments() {
    const data = await apiRequest('/api/admin/departments');
    departmentsCache = data.departments;
}

async function loadTeachers() {
    const data = await apiRequest('/api/admin/teachers');
    teachersCache = data.teachers;
}

async function loadCourses() {
    const data = await apiRequest('/api/admin/courses');
    coursesCache = data.courses;

    const tbody = document.getElementById('coursesTableBody');
    if (coursesCache.length === 0) {
        tbody.innerHTML = renderEmptyRow(6, 'No courses found.', 'bi-book');
        return;
    }

    tbody.innerHTML = coursesCache
        .map(
            (c) => `
        <tr>
            <td><span class="badge bg-dark">${escapeHtml(c.course_code)}</span></td>
            <td class="fw-medium">${escapeHtml(c.title)}</td>
            <td>${c.credit_hours}</td>
            <td>${escapeHtml(c.department_name)}</td>
            <td>${c.teacher_name ? escapeHtml(c.teacher_name) : '<span class="badge bg-warning-subtle text-warning">Unassigned</span>'}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" onclick="editCourse(${c.id})">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteCourse(${c.id})">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </td>
        </tr>`
        )
        .join('');
}

function openCourseModal(course = null) {
    document.getElementById('courseModalTitle').textContent = course ? 'Edit Course' : 'Add Course';
    document.getElementById('courseId').value = course ? course.id : '';
    document.getElementById('courseCode').value = course ? course.course_code : '';
    document.getElementById('courseTitle').value = course ? course.title : '';
    document.getElementById('courseCredits').value = course ? course.credit_hours : 3;

    document.getElementById('courseDept').innerHTML = departmentsCache
        .map((d) => `<option value="${d.id}" ${course && String(d.id) === String(course.department_id) ? 'selected' : ''}>${escapeHtml(d.name)} (${escapeHtml(d.code)})</option>`)
        .join('');

    const teacherOpts = ['<option value="">-- Unassigned --</option>'];
    teachersCache.forEach((t) => {
        teacherOpts.push(
            `<option value="${t.id}" ${course && String(t.id) === String(course.teacher_id) ? 'selected' : ''}>${escapeHtml(t.name)} (${escapeHtml(t.employee_id)})</option>`
        );
    });
    document.getElementById('courseTeacher').innerHTML = teacherOpts.join('');
    courseModal.show();
}

window.editCourse = (id) => {
    const course = coursesCache.find((c) => c.id === id);
    if (course) openCourseModal(course);
};

async function saveCourse(e) {
    e.preventDefault();
    const id = document.getElementById('courseId').value;
    const payload = {
        course_code: document.getElementById('courseCode').value.trim(),
        title: document.getElementById('courseTitle').value.trim(),
        credit_hours: document.getElementById('courseCredits').value,
        department_id: document.getElementById('courseDept').value,
        teacher_id: document.getElementById('courseTeacher').value || null,
    };

    try {
        if (id) {
            await apiRequest(`/api/admin/courses/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Course updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/courses', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Course added successfully.', 'success');
        }
        courseModal.hide();
        await loadCourses();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}

window.deleteCourse = async (id) => {
    const confirmed = await confirmDialog('Delete Course', 'Delete this course? Related enrollments and marks will also be removed.');
    if (!confirmed) return;
    try {
        await apiRequest(`/api/admin/courses/${id}`, { method: 'DELETE' });
        showAlert('pageAlert', 'Course deleted successfully.', 'success');
        await loadCourses();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
