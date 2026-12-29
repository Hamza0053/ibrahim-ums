let teachersCache = [];
let departmentsCache = [];
let teacherModal;

document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Teachers', 'teachers');
    if (!user) return;

    teacherModal = new bootstrap.Modal(document.getElementById('teacherModal'));
    document.getElementById('teacherSearch').addEventListener('input', (e) => loadTeachers(e.target.value));
    document.getElementById('addTeacherBtn').addEventListener('click', () => openTeacherModal());
    document.getElementById('teacherForm').addEventListener('submit', saveTeacher);

    await loadDepartments();
    await loadTeachers();
});

async function loadDepartments() {
    const data = await apiRequest('/api/admin/departments');
    departmentsCache = data.departments;
}

async function loadTeachers(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await apiRequest(`/api/admin/teachers${query}`);
    if (!search) teachersCache = data.teachers;

    const tbody = document.getElementById('teachersTableBody');
    if (data.teachers.length === 0) {
        tbody.innerHTML = renderEmptyRow(6, 'No teachers found.', 'bi-person-badge');
        return;
    }

    tbody.innerHTML = data.teachers
        .map(
            (t) => `
        <tr>
            <td class="fw-medium">${escapeHtml(t.employee_id)}</td>
            <td>${escapeHtml(t.name)}</td>
            <td>${escapeHtml(t.department_name)}</td>
            <td class="text-muted">${escapeHtml(t.email)}</td>
            <td><code>${escapeHtml(t.username)}</code></td>
            <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" onclick="editTeacher(${t.id})">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteTeacher(${t.id})">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </td>
        </tr>`
        )
        .join('');
}

function openTeacherModal(teacher = null) {
    document.getElementById('teacherModalTitle').textContent = teacher ? 'Edit Teacher' : 'Add Teacher';
    document.getElementById('teacherId').value = teacher ? teacher.id : '';
    document.getElementById('teacherEmpId').value = teacher ? teacher.employee_id : '';
    document.getElementById('teacherName').value = teacher ? teacher.name : '';
    document.getElementById('teacherDept').innerHTML = departmentsCache
        .map((d) => `<option value="${d.id}" ${teacher && String(d.id) === String(teacher.department_id) ? 'selected' : ''}>${escapeHtml(d.name)} (${escapeHtml(d.code)})</option>`)
        .join('');
    document.getElementById('teacherEmail').value = teacher ? teacher.email : '';

    const loginDiv = document.getElementById('teacherLoginFields');
    const usernameInput = document.getElementById('teacherUsername');
    const passwordInput = document.getElementById('teacherPassword');

    if (teacher) {
        loginDiv.classList.add('d-none');
        usernameInput.required = false;
        passwordInput.required = false;
    } else {
        loginDiv.classList.remove('d-none');
        usernameInput.value = '';
        passwordInput.value = '';
        usernameInput.required = true;
        passwordInput.required = true;
    }
    teacherModal.show();
}

window.editTeacher = (id) => {
    const teacher = teachersCache.find((t) => t.id === id);
    if (teacher) openTeacherModal(teacher);
};

async function saveTeacher(e) {
    e.preventDefault();
    const id = document.getElementById('teacherId').value;
    const payload = {
        employee_id: document.getElementById('teacherEmpId').value.trim(),
        name: document.getElementById('teacherName').value.trim(),
        department_id: document.getElementById('teacherDept').value,
        email: document.getElementById('teacherEmail').value.trim(),
    };
    if (!id) {
        payload.username = document.getElementById('teacherUsername').value.trim();
        payload.password = document.getElementById('teacherPassword').value;
    }

    try {
        if (id) {
            await apiRequest(`/api/admin/teachers/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Teacher updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/teachers', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Teacher added successfully.', 'success');
        }
        teacherModal.hide();
        await loadTeachers(document.getElementById('teacherSearch').value);
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}

window.deleteTeacher = async (id) => {
    const confirmed = await confirmDialog('Delete Teacher', 'Delete this teacher and their associated login account?');
    if (!confirmed) return;
    try {
        await apiRequest(`/api/admin/teachers/${id}`, { method: 'DELETE' });
        showAlert('pageAlert', 'Teacher deleted successfully.', 'success');
        await loadTeachers(document.getElementById('teacherSearch').value);
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
