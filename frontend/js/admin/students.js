let studentsCache = [];
let departmentsCache = [];
let studentModal;

document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Students', 'students');
    if (!user) return;

    studentModal = new bootstrap.Modal(document.getElementById('studentModal'));
    document.getElementById('studentSearch').addEventListener('input', (e) => loadStudents(e.target.value));
    document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal());
    document.getElementById('studentForm').addEventListener('submit', saveStudent);

    await loadDepartments();
    await loadStudents();
});

async function loadDepartments() {
    const data = await apiRequest('/api/admin/departments');
    departmentsCache = data.departments;
}

async function loadStudents(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await apiRequest(`/api/admin/students${query}`);
    if (!search) studentsCache = data.students;

    const tbody = document.getElementById('studentsTableBody');
    if (data.students.length === 0) {
        tbody.innerHTML = renderEmptyRow(7, 'No students found.', 'bi-people');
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
            <td><code>${escapeHtml(s.username)}</code></td>
            <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" onclick="editStudent(${s.id})">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteStudent(${s.id})">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </td>
        </tr>`
        )
        .join('');
}

function openStudentModal(student = null) {
    document.getElementById('studentModalTitle').textContent = student ? 'Edit Student' : 'Add Student';
    document.getElementById('studentId').value = student ? student.id : '';
    document.getElementById('studentRoll').value = student ? student.roll_number : '';
    document.getElementById('studentName').value = student ? student.name : '';
    document.getElementById('studentDept').innerHTML = departmentsCache
        .map((d) => `<option value="${d.id}" ${student && String(d.id) === String(student.department_id) ? 'selected' : ''}>${escapeHtml(d.name)} (${escapeHtml(d.code)})</option>`)
        .join('');
    document.getElementById('studentDegree').value = student ? student.degree : '';
    document.getElementById('studentSemester').value = student ? student.semester : 1;
    document.getElementById('studentEmail').value = student ? student.email : '';

    const loginDiv = document.getElementById('studentLoginFields');
    const usernameInput = document.getElementById('studentUsername');
    const passwordInput = document.getElementById('studentPassword');

    if (student) {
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
    studentModal.show();
}

window.editStudent = (id) => {
    const student = studentsCache.find((s) => s.id === id);
    if (student) openStudentModal(student);
};

async function saveStudent(e) {
    e.preventDefault();
    const id = document.getElementById('studentId').value;
    const payload = {
        roll_number: document.getElementById('studentRoll').value.trim(),
        name: document.getElementById('studentName').value.trim(),
        department_id: document.getElementById('studentDept').value,
        degree: document.getElementById('studentDegree').value.trim(),
        semester: document.getElementById('studentSemester').value,
        email: document.getElementById('studentEmail').value.trim(),
    };
    if (!id) {
        payload.username = document.getElementById('studentUsername').value.trim();
        payload.password = document.getElementById('studentPassword').value;
    }

    try {
        if (id) {
            await apiRequest(`/api/admin/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Student updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/students', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Student added successfully.', 'success');
        }
        studentModal.hide();
        await loadStudents(document.getElementById('studentSearch').value);
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}

window.deleteStudent = async (id) => {
    const confirmed = await confirmDialog('Delete Student', 'Delete this student and their associated login account?');
    if (!confirmed) return;
    try {
        await apiRequest(`/api/admin/students/${id}`, { method: 'DELETE' });
        showAlert('pageAlert', 'Student deleted successfully.', 'success');
        await loadStudents(document.getElementById('studentSearch').value);
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
