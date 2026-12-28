let departmentsCache = [];
let teachersCache = [];
let studentsCache = [];
let coursesCache = [];

let studentModal, teacherModal, departmentModal, courseModal, timetableModal;

document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin');
    if (!user) return;

    studentModal = new bootstrap.Modal(document.getElementById('studentModal'));
    teacherModal = new bootstrap.Modal(document.getElementById('teacherModal'));
    departmentModal = new bootstrap.Modal(document.getElementById('departmentModal'));
    courseModal = new bootstrap.Modal(document.getElementById('courseModal'));
    timetableModal = new bootstrap.Modal(document.getElementById('timetableModal'));

    setupEventHandlers();
    await refreshAll();
});

async function refreshAll() {
    await Promise.all([
        loadStats(),
        loadDepartments(),
        loadTeachers(),
        loadStudents(),
        loadCourses(),
        loadEnrollments(),
        loadTimetable(),
        loadAdminNotices(),
    ]);
}

function setupEventHandlers() {
    // Search inputs
    document.getElementById('studentSearch').addEventListener('input', (e) => {
        loadStudents(e.target.value);
    });
    document.getElementById('teacherSearch').addEventListener('input', (e) => {
        loadTeachers(e.target.value);
    });

    // Add buttons
    document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal());
    document.getElementById('addTeacherBtn').addEventListener('click', () => openTeacherModal());
    document.getElementById('addDepartmentBtn').addEventListener('click', () => openDepartmentModal());
    document.getElementById('addCourseBtn').addEventListener('click', () => openCourseModal());
    document.getElementById('addTimetableBtn').addEventListener('click', () => openTimetableModal());

    // Forms
    document.getElementById('studentForm').addEventListener('submit', saveStudent);
    document.getElementById('teacherForm').addEventListener('submit', saveTeacher);
    document.getElementById('departmentForm').addEventListener('submit', saveDepartment);
    document.getElementById('courseForm').addEventListener('submit', saveCourse);
    document.getElementById('enrollmentForm').addEventListener('submit', saveEnrollment);
    document.getElementById('timetableForm').addEventListener('submit', saveTimetable);
    document.getElementById('adminNoticeForm').addEventListener('submit', publishAdminNotice);
}

async function loadStats() {
    const data = await apiRequest('/api/admin/stats');
    document.getElementById('statStudents').textContent = data.stats.students;
    document.getElementById('statTeachers').textContent = data.stats.teachers;
    document.getElementById('statDepartments').textContent = data.stats.departments;
    document.getElementById('statCourses').textContent = data.stats.courses;
}

// ==================== DEPARTMENTS ====================
async function loadDepartments() {
    const data = await apiRequest('/api/admin/departments');
    departmentsCache = data.departments;

    const tbody = document.getElementById('departmentsTableBody');
    if (departmentsCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-3">No departments found.</td></tr>';
        return;
    }

    tbody.innerHTML = departmentsCache
        .map(
            (d) => `
        <tr>
            <td><span class="badge bg-secondary">${escapeHtml(d.code)}</span></td>
            <td>${escapeHtml(d.name)}</td>
            <td>
                <button class="btn btn-outline-primary btn-sm me-1" onclick="editDepartment(${d.id})">Edit</button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteDepartment(${d.id})">Delete</button>
            </td>
        </tr>`
        )
        .join('');
}

function populateDeptSelect(selectId, selectedVal = '') {
    const select = document.getElementById(selectId);
    select.innerHTML = departmentsCache
        .map((d) => `<option value="${d.id}" ${String(d.id) === String(selectedVal) ? 'selected' : ''}>${escapeHtml(d.name)} (${escapeHtml(d.code)})</option>`)
        .join('');
}

function openDepartmentModal(dept = null) {
    document.getElementById('departmentModalTitle').textContent = dept ? 'Edit Department' : 'Add Department';
    document.getElementById('departmentId').value = dept ? dept.id : '';
    document.getElementById('departmentCode').value = dept ? dept.code : '';
    document.getElementById('departmentName').value = dept ? dept.name : '';
    departmentModal.show();
}

window.editDepartment = (id) => {
    const dept = departmentsCache.find((d) => d.id === id);
    if (dept) openDepartmentModal(dept);
};

async function saveDepartment(e) {
    e.preventDefault();
    const id = document.getElementById('departmentId').value;
    const payload = {
        code: document.getElementById('departmentCode').value.trim(),
        name: document.getElementById('departmentName').value.trim(),
    };

    try {
        if (id) {
            await apiRequest(`/api/admin/departments/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Department updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/departments', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Department added successfully.', 'success');
        }
        departmentModal.hide();
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.deleteDepartment = async (id) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
        await apiRequest(`/api/admin/departments/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Department deleted successfully.', 'success');
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};

// ==================== STUDENTS ====================
async function loadStudents(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await apiRequest(`/api/admin/students${query}`);
    if (!search) studentsCache = data.students;

    const tbody = document.getElementById('studentsTableBody');
    if (data.students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No students found.</td></tr>';
    } else {
        tbody.innerHTML = data.students
            .map(
                (s) => `
            <tr>
                <td>${escapeHtml(s.roll_number)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.department_name)}</td>
                <td>${escapeHtml(s.degree)} (Sem ${s.semester})</td>
                <td>${escapeHtml(s.email)}</td>
                <td><code>${escapeHtml(s.username)}</code></td>
                <td>
                    <button class="btn btn-outline-primary btn-sm me-1" onclick="editStudent(${s.id})">Edit</button>
                    <button class="btn btn-outline-danger btn-sm" onclick="deleteStudent(${s.id})">Delete</button>
                </td>
            </tr>`
            )
            .join('');
    }

    if (!search) {
        const enrollSelect = document.getElementById('enrollStudentId');
        enrollSelect.innerHTML = studentsCache
            .map((s) => `<option value="${s.id}">${escapeHtml(s.roll_number)} — ${escapeHtml(s.name)}</option>`)
            .join('');
    }
}

function openStudentModal(student = null) {
    document.getElementById('studentModalTitle').textContent = student ? 'Edit Student' : 'Add Student';
    document.getElementById('studentId').value = student ? student.id : '';
    document.getElementById('studentRoll').value = student ? student.roll_number : '';
    document.getElementById('studentName').value = student ? student.name : '';
    populateDeptSelect('studentDept', student ? student.department_id : '');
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
            showAlert('adminGlobalAlert', 'Student updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/students', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Student added successfully.', 'success');
        }
        studentModal.hide();
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.deleteStudent = async (id) => {
    if (!confirm('Delete this student and their login account?')) return;
    try {
        await apiRequest(`/api/admin/students/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Student deleted successfully.', 'success');
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};

// ==================== TEACHERS ====================
async function loadTeachers(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await apiRequest(`/api/admin/teachers${query}`);
    if (!search) teachersCache = data.teachers;

    const tbody = document.getElementById('teachersTableBody');
    if (data.teachers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">No teachers found.</td></tr>';
        return;
    }

    tbody.innerHTML = data.teachers
        .map(
            (t) => `
        <tr>
            <td>${escapeHtml(t.employee_id)}</td>
            <td>${escapeHtml(t.name)}</td>
            <td>${escapeHtml(t.department_name)}</td>
            <td>${escapeHtml(t.email)}</td>
            <td><code>${escapeHtml(t.username)}</code></td>
            <td>
                <button class="btn btn-outline-primary btn-sm me-1" onclick="editTeacher(${t.id})">Edit</button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteTeacher(${t.id})">Delete</button>
            </td>
        </tr>`
        )
        .join('');
}

function populateTeacherSelect(selectId, selectedVal = '', includeUnassigned = false) {
    const select = document.getElementById(selectId);
    const options = includeUnassigned ? ['<option value="">-- Unassigned --</option>'] : [];
    teachersCache.forEach((t) => {
        options.push(`<option value="${t.id}" ${String(t.id) === String(selectedVal) ? 'selected' : ''}>${escapeHtml(t.name)} (${escapeHtml(t.employee_id)})</option>`);
    });
    select.innerHTML = options.join('');
}

function openTeacherModal(teacher = null) {
    document.getElementById('teacherModalTitle').textContent = teacher ? 'Edit Teacher' : 'Add Teacher';
    document.getElementById('teacherId').value = teacher ? teacher.id : '';
    document.getElementById('teacherEmpId').value = teacher ? teacher.employee_id : '';
    document.getElementById('teacherName').value = teacher ? teacher.name : '';
    populateDeptSelect('teacherDept', teacher ? teacher.department_id : '');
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
            showAlert('adminGlobalAlert', 'Teacher updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/teachers', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Teacher added successfully.', 'success');
        }
        teacherModal.hide();
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.deleteTeacher = async (id) => {
    if (!confirm('Delete this teacher and their login account?')) return;
    try {
        await apiRequest(`/api/admin/teachers/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Teacher deleted successfully.', 'success');
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};

// ==================== COURSES ====================
async function loadCourses() {
    const data = await apiRequest('/api/admin/courses');
    coursesCache = data.courses;

    const tbody = document.getElementById('coursesTableBody');
    if (coursesCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">No courses found.</td></tr>';
    } else {
        tbody.innerHTML = coursesCache
            .map(
                (c) => `
            <tr>
                <td><span class="badge bg-dark">${escapeHtml(c.course_code)}</span></td>
                <td>${escapeHtml(c.title)}</td>
                <td>${c.credit_hours}</td>
                <td>${escapeHtml(c.department_name)}</td>
                <td>${c.teacher_name ? escapeHtml(c.teacher_name) : '<span class="text-muted">Unassigned</span>'}</td>
                <td>
                    <button class="btn btn-outline-primary btn-sm me-1" onclick="editCourse(${c.id})">Edit</button>
                    <button class="btn btn-outline-danger btn-sm" onclick="deleteCourse(${c.id})">Delete</button>
                </td>
            </tr>`
            )
            .join('');
    }

    const enrollCourseSelect = document.getElementById('enrollCourseId');
    enrollCourseSelect.innerHTML = coursesCache
        .map((c) => `<option value="${c.id}">${escapeHtml(c.course_code)} — ${escapeHtml(c.title)}</option>`)
        .join('');
}

function openCourseModal(course = null) {
    document.getElementById('courseModalTitle').textContent = course ? 'Edit Course' : 'Add Course';
    document.getElementById('courseId').value = course ? course.id : '';
    document.getElementById('courseCode').value = course ? course.course_code : '';
    document.getElementById('courseTitle').value = course ? course.title : '';
    document.getElementById('courseCredits').value = course ? course.credit_hours : 3;
    populateDeptSelect('courseDept', course ? course.department_id : '');
    populateTeacherSelect('courseTeacher', course && course.teacher_id ? course.teacher_id : '', true);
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
            showAlert('adminGlobalAlert', 'Course updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/courses', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Course added successfully.', 'success');
        }
        courseModal.hide();
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.deleteCourse = async (id) => {
    if (!confirm('Delete this course? Related enrollments, marks, and timetable entries will be removed.')) return;
    try {
        await apiRequest(`/api/admin/courses/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Course deleted successfully.', 'success');
        await refreshAll();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};

// ==================== ENROLLMENTS ====================
async function loadEnrollments() {
    const data = await apiRequest('/api/admin/enrollments');
    const tbody = document.getElementById('enrollmentsTableBody');
    if (data.enrollments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No enrollments found.</td></tr>';
        return;
    }

    tbody.innerHTML = data.enrollments
        .map(
            (e) => `
        <tr>
            <td>${escapeHtml(e.roll_number)}</td>
            <td>${escapeHtml(e.student_name)}</td>
            <td>${escapeHtml(e.course_code)} — ${escapeHtml(e.course_title)}</td>
            <td class="small text-muted">${escapeHtml(e.enrolled_at)}</td>
            <td>
                <button class="btn btn-outline-danger btn-sm" onclick="removeEnrollment(${e.id})">Remove</button>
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
        showAlert('adminGlobalAlert', 'Student enrolled successfully.', 'success');
        await loadEnrollments();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.removeEnrollment = async (id) => {
    if (!confirm('Remove this student enrollment?')) return;
    try {
        await apiRequest(`/api/admin/enrollments/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Enrollment removed successfully.', 'success');
        await loadEnrollments();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};

// ==================== TIMETABLE ====================
let timetableCache = [];

async function loadTimetable() {
    const data = await apiRequest('/api/admin/timetable');
    timetableCache = data.timetable;

    const tbody = document.getElementById('timetableTableBody');
    if (timetableCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">No timetable entries found.</td></tr>';
        return;
    }

    tbody.innerHTML = timetableCache
        .map(
            (tt) => `
        <tr>
            <td><strong>${escapeHtml(tt.day_of_week)}</strong></td>
            <td>${escapeHtml(tt.start_time)} – ${escapeHtml(tt.end_time)}</td>
            <td>${escapeHtml(tt.course_code)} — ${escapeHtml(tt.course_title)}</td>
            <td>${escapeHtml(tt.teacher_name)}</td>
            <td>${escapeHtml(tt.classroom)}</td>
            <td>
                <button class="btn btn-outline-primary btn-sm me-1" onclick="editTimetable(${tt.id})">Edit</button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteTimetable(${tt.id})">Delete</button>
            </td>
        </tr>`
        )
        .join('');
}

function openTimetableModal(tt = null) {
    document.getElementById('timetableModalTitle').textContent = tt ? 'Edit Schedule' : 'Add Schedule';
    document.getElementById('timetableId').value = tt ? tt.id : '';

    const courseSelect = document.getElementById('ttCourse');
    courseSelect.innerHTML = coursesCache
        .map((c) => `<option value="${c.id}" ${tt && tt.course_id === c.id ? 'selected' : ''}>${escapeHtml(c.course_code)} — ${escapeHtml(c.title)}</option>`)
        .join('');

    populateTeacherSelect('ttTeacher', tt ? tt.teacher_id : '', false);

    document.getElementById('ttDay').value = tt ? tt.day_of_week : 'Monday';
    document.getElementById('ttClassroom').value = tt ? tt.classroom : '';
    document.getElementById('ttStartTime').value = tt ? tt.start_time : '09:00';
    document.getElementById('ttEndTime').value = tt ? tt.end_time : '10:30';
    timetableModal.show();
}

window.editTimetable = (id) => {
    const tt = timetableCache.find((item) => item.id === id);
    if (tt) openTimetableModal(tt);
};

async function saveTimetable(e) {
    e.preventDefault();
    const id = document.getElementById('timetableId').value;
    const payload = {
        course_id: document.getElementById('ttCourse').value,
        teacher_id: document.getElementById('ttTeacher').value,
        day_of_week: document.getElementById('ttDay').value,
        start_time: document.getElementById('ttStartTime').value,
        end_time: document.getElementById('ttEndTime').value,
        classroom: document.getElementById('ttClassroom').value.trim(),
    };

    try {
        if (id) {
            await apiRequest(`/api/admin/timetable/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Timetable updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/timetable', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('adminGlobalAlert', 'Timetable added successfully.', 'success');
        }
        timetableModal.hide();
        await loadTimetable();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.deleteTimetable = async (id) => {
    if (!confirm('Delete this timetable entry?')) return;
    try {
        await apiRequest(`/api/admin/timetable/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Timetable entry deleted.', 'success');
        await loadTimetable();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};

// ==================== NOTICES ====================
async function loadAdminNotices() {
    const data = await apiRequest('/api/notices');
    const container = document.getElementById('adminNoticesList');
    if (data.notices.length === 0) {
        container.innerHTML = '<div class="alert alert-secondary">No notices published yet.</div>';
        return;
    }
    container.innerHTML = data.notices
        .map(
            (n) => `
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start gap-2">
                    <div>
                        <h6 class="fw-bold mb-1">${escapeHtml(n.title)}</h6>
                        <p class="mb-2 small">${escapeHtml(n.description)}</p>
                        <div class="small text-muted">Published by ${escapeHtml(n.published_by_username)} (${escapeHtml(n.published_by_role)}) on ${escapeHtml(n.created_at)}</div>
                    </div>
                    <button class="btn btn-outline-danger btn-sm text-nowrap" onclick="deleteAdminNotice(${n.id})">Delete</button>
                </div>
            </div>
        </div>`
        )
        .join('');
}

async function publishAdminNotice(e) {
    e.preventDefault();
    const title = document.getElementById('adminNoticeTitle').value.trim();
    const description = document.getElementById('adminNoticeDescription').value.trim();
    try {
        await apiRequest('/api/notices', {
            method: 'POST',
            body: JSON.stringify({ title, description }),
        });
        showAlert('adminGlobalAlert', 'Notice published successfully.', 'success');
        document.getElementById('adminNoticeForm').reset();
        await loadAdminNotices();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
}

window.deleteAdminNotice = async (id) => {
    if (!confirm('Are you sure you want to delete this notice?')) return;
    try {
        await apiRequest(`/api/notices/${id}`, { method: 'DELETE' });
        showAlert('adminGlobalAlert', 'Notice deleted successfully.', 'success');
        await loadAdminNotices();
    } catch (err) {
        showAlert('adminGlobalAlert', err.message, 'danger');
    }
};
