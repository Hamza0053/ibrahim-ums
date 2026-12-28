let assignedCourses = [];

document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('faculty');
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('attDateInput').value = today;

    setupFacultyHandlers();
    await Promise.all([loadAssignedCourses(), loadTeachingTimetable(), loadFacultyNotices()]);
});

function setupFacultyHandlers() {
    document.getElementById('loadAttBtn').addEventListener('click', loadAttendanceForDate);
    document.getElementById('attCourseSelect').addEventListener('change', loadAttendanceForDate);
    document.getElementById('saveAttBtn').addEventListener('click', saveAttendance);

    document.getElementById('loadMarksBtn').addEventListener('click', loadMarksForCourse);
    document.getElementById('marksCourseSelect').addEventListener('change', loadMarksForCourse);
    document.getElementById('saveMarksBtn').addEventListener('click', saveMarks);

    document.getElementById('facultyNoticeForm').addEventListener('submit', publishNotice);
}

// ==================== 5A & 5B: COURSES ====================
async function loadAssignedCourses() {
    const data = await apiRequest('/api/faculty/courses');
    assignedCourses = data.courses;

    // Dashboard cards
    const cardsEl = document.getElementById('facultyDashboardCards');
    if (assignedCourses.length === 0) {
        cardsEl.innerHTML = '<div class="col-12"><div class="alert alert-secondary">No courses are currently assigned to you.</div></div>';
    } else {
        cardsEl.innerHTML = assignedCourses
            .map(
                (c) => `
            <div class="col-md-6 col-lg-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body">
                        <span class="badge bg-primary mb-2">${escapeHtml(c.course_code)}</span>
                        <h6 class="card-title fw-bold">${escapeHtml(c.title)}</h6>
                        <p class="card-text small text-muted mb-1">Department: ${escapeHtml(c.department_name)}</p>
                        <p class="card-text small text-muted mb-0">Credit Hours: ${c.credit_hours} | Enrolled: <strong>${c.enrolled_count}</strong></p>
                    </div>
                </div>
            </div>`
            )
            .join('');
    }

    // My Courses table
    const tbody = document.getElementById('facultyCoursesBody');
    if (assignedCourses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">No assigned courses.</td></tr>';
    } else {
        tbody.innerHTML = assignedCourses
            .map(
                (c) => `
            <tr>
                <td><span class="badge bg-dark">${escapeHtml(c.course_code)}</span></td>
                <td>${escapeHtml(c.title)}</td>
                <td>${c.credit_hours}</td>
                <td>${escapeHtml(c.department_name)}</td>
                <td>${c.enrolled_count}</td>
                <td>
                    <button class="btn btn-outline-primary btn-sm" onclick="viewCourseStudents(${c.id})">View Students</button>
                </td>
            </tr>`
            )
            .join('');
    }

    // Populate Attendance & Marks dropdowns
    const optionsHtml = assignedCourses
        .map((c) => `<option value="${c.id}">${escapeHtml(c.course_code)} — ${escapeHtml(c.title)}</option>`)
        .join('');
    document.getElementById('attCourseSelect').innerHTML = optionsHtml;
    document.getElementById('marksCourseSelect').innerHTML = optionsHtml;

    if (assignedCourses.length > 0) {
        await Promise.all([loadAttendanceForDate(), loadMarksForCourse()]);
    }
}

window.viewCourseStudents = async (courseId) => {
    try {
        const data = await apiRequest(`/api/faculty/courses/${courseId}/students`);
        document.getElementById('courseStudentsCard').classList.remove('d-none');
        document.getElementById('courseStudentsHeader').textContent = `Enrolled Students — ${data.course.course_code} (${data.course.title})`;

        const tbody = document.getElementById('courseStudentsBody');
        if (data.students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No students enrolled in this course.</td></tr>';
            return;
        }
        tbody.innerHTML = data.students
            .map(
                (s) => `
            <tr>
                <td>${escapeHtml(s.roll_number)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.department_name)}</td>
                <td>${escapeHtml(s.degree)} (Sem ${s.semester})</td>
                <td>${escapeHtml(s.email)}</td>
            </tr>`
            )
            .join('');
    } catch (err) {
        showAlert('facultyGlobalAlert', err.message, 'danger');
    }
};

// ==================== 5C: ATTENDANCE ====================
async function loadAttendanceForDate() {
    const courseId = document.getElementById('attCourseSelect').value;
    const date = document.getElementById('attDateInput').value;
    if (!courseId || !date) return;

    try {
        const data = await apiRequest(`/api/faculty/attendance?courseId=${encodeURIComponent(courseId)}&date=${encodeURIComponent(date)}`);
        document.getElementById('attMarkCard').classList.remove('d-none');
        document.getElementById('attMarkTitle').textContent = `Attendance for ${data.course.course_code} on ${date}`;

        const tbody = document.getElementById('attStudentsBody');
        if (data.students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-3">No students enrolled.</td></tr>';
        } else {
            tbody.innerHTML = data.students
                .map((s) => {
                    const status = s.status || 'Present';
                    return `
                    <tr data-student-id="${s.student_id}">
                        <td>${escapeHtml(s.roll_number)}</td>
                        <td>${escapeHtml(s.name)}</td>
                        <td>
                            <div class="btn-group btn-group-sm" role="group">
                                <input type="radio" class="btn-check" name="att_${s.student_id}" id="att_p_${s.student_id}" value="Present" ${status === 'Present' ? 'checked' : ''}>
                                <label class="btn btn-outline-success" for="att_p_${s.student_id}">Present</label>
                                <input type="radio" class="btn-check" name="att_${s.student_id}" id="att_a_${s.student_id}" value="Absent" ${status === 'Absent' ? 'checked' : ''}>
                                <label class="btn btn-outline-danger" for="att_a_${s.student_id}">Absent</label>
                            </div>
                        </td>
                    </tr>`;
                })
                .join('');
        }

        const histBody = document.getElementById('attHistoryBody');
        if (data.history.length === 0) {
            histBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No attendance history yet.</td></tr>';
        } else {
            histBody.innerHTML = data.history
                .map(
                    (h) => `
                <tr>
                    <td>${escapeHtml(h.attendance_date)}</td>
                    <td class="text-success fw-semibold">${h.present_count}</td>
                    <td class="text-danger fw-semibold">${h.absent_count}</td>
                    <td>${h.total_marked}</td>
                    <td>
                        <button class="btn btn-outline-primary btn-sm" onclick="editAttendanceDate('${escapeHtml(h.attendance_date)}')">Edit</button>
                    </td>
                </tr>`
                )
                .join('');
        }
    } catch (err) {
        showAlert('facultyGlobalAlert', err.message, 'danger');
    }
}

window.editAttendanceDate = async (dateStr) => {
    document.getElementById('attDateInput').value = dateStr;
    await loadAttendanceForDate();
};

async function saveAttendance() {
    const course_id = document.getElementById('attCourseSelect').value;
    const attendance_date = document.getElementById('attDateInput').value;
    const rows = document.querySelectorAll('#attStudentsBody tr[data-student-id]');

    const records = Array.from(rows).map((tr) => {
        const studentId = tr.getAttribute('data-student-id');
        const checked = tr.querySelector(`input[name="att_${studentId}"]:checked`);
        return {
            student_id: Number(studentId),
            status: checked ? checked.value : 'Present',
        };
    });

    if (records.length === 0) {
        showAlert('facultyGlobalAlert', 'No students to mark attendance for.', 'warning');
        return;
    }

    try {
        await apiRequest('/api/faculty/attendance', {
            method: 'POST',
            body: JSON.stringify({ course_id, attendance_date, records }),
        });
        showAlert('facultyGlobalAlert', 'Attendance saved successfully.', 'success');
        await loadAttendanceForDate();
    } catch (err) {
        showAlert('facultyGlobalAlert', err.message, 'danger');
    }
}

// ==================== 5D: MARKS & GRADING ====================
function computeClientGrade(total) {
    if (total >= 85) return 'A';
    if (total >= 80) return 'A-';
    if (total >= 75) return 'B+';
    if (total >= 70) return 'B';
    if (total >= 65) return 'B-';
    if (total >= 60) return 'C+';
    if (total >= 55) return 'C';
    if (total >= 50) return 'D';
    return 'F';
}

async function loadMarksForCourse() {
    const courseId = document.getElementById('marksCourseSelect').value;
    if (!courseId) return;

    try {
        const data = await apiRequest(`/api/faculty/marks/${encodeURIComponent(courseId)}`);
        document.getElementById('marksCard').classList.remove('d-none');
        document.getElementById('marksCardTitle').textContent = `Marks — ${data.course.course_code} (${data.course.title})`;

        const tbody = document.getElementById('marksTableBody');
        if (data.students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No students enrolled.</td></tr>';
            return;
        }

        tbody.innerHTML = data.students
            .map(
                (s) => `
            <tr data-student-id="${s.student_id}">
                <td>${escapeHtml(s.roll_number)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td><input type="number" class="form-control form-control-sm mark-input mark-quiz" min="0" max="15" step="0.5" value="${s.quiz_marks}"></td>
                <td><input type="number" class="form-control form-control-sm mark-input mark-midterm" min="0" max="35" step="0.5" value="${s.midterm_marks}"></td>
                <td><input type="number" class="form-control form-control-sm mark-input mark-final" min="0" max="50" step="0.5" value="${s.final_marks}"></td>
                <td class="fw-bold mark-total">${s.total_marks}</td>
                <td><span class="badge bg-secondary mark-grade">${escapeHtml(s.grade)}</span></td>
            </tr>`
            )
            .join('');

        tbody.querySelectorAll('.mark-input').forEach((input) => {
            input.addEventListener('input', () => {
                const tr = input.closest('tr');
                const q = Number(tr.querySelector('.mark-quiz').value || 0);
                const m = Number(tr.querySelector('.mark-midterm').value || 0);
                const f = Number(tr.querySelector('.mark-final').value || 0);
                const total = Number((q + m + f).toFixed(2));
                tr.querySelector('.mark-total').textContent = total;
                tr.querySelector('.mark-grade').textContent = computeClientGrade(total);
            });
        });
    } catch (err) {
        showAlert('facultyGlobalAlert', err.message, 'danger');
    }
}

async function saveMarks() {
    const course_id = document.getElementById('marksCourseSelect').value;
    const rows = document.querySelectorAll('#marksTableBody tr[data-student-id]');

    const records = [];
    for (const tr of rows) {
        const student_id = Number(tr.getAttribute('data-student-id'));
        const quiz_marks = Number(tr.querySelector('.mark-quiz').value);
        const midterm_marks = Number(tr.querySelector('.mark-midterm').value);
        const final_marks = Number(tr.querySelector('.mark-final').value);

        if (quiz_marks < 0 || quiz_marks > 15 || midterm_marks < 0 || midterm_marks > 35 || final_marks < 0 || final_marks > 50) {
            showAlert('facultyGlobalAlert', 'Marks must be within valid limits: Quiz (0-15), Midterm (0-35), Final (0-50).', 'danger');
            return;
        }
        records.push({ student_id, quiz_marks, midterm_marks, final_marks });
    }

    if (records.length === 0) {
        showAlert('facultyGlobalAlert', 'No student marks to save.', 'warning');
        return;
    }

    try {
        await apiRequest('/api/faculty/marks', {
            method: 'POST',
            body: JSON.stringify({ course_id, records }),
        });
        showAlert('facultyGlobalAlert', 'Marks and grades saved successfully.', 'success');
        await loadMarksForCourse();
    } catch (err) {
        showAlert('facultyGlobalAlert', err.message, 'danger');
    }
}

// ==================== 5E: TIMETABLE ====================
async function loadTeachingTimetable() {
    const data = await apiRequest('/api/faculty/timetable');
    const tbody = document.getElementById('facultyTimetableBody');
    if (data.timetable.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">No classes scheduled.</td></tr>';
        return;
    }
    tbody.innerHTML = data.timetable
        .map(
            (tt) => `
        <tr>
            <td><strong>${escapeHtml(tt.day_of_week)}</strong></td>
            <td>${escapeHtml(tt.start_time)} – ${escapeHtml(tt.end_time)}</td>
            <td>${escapeHtml(tt.course_code)} — ${escapeHtml(tt.course_title)}</td>
            <td>${escapeHtml(tt.classroom)}</td>
        </tr>`
        )
        .join('');
}

// ==================== 5F: NOTICES ====================
async function loadFacultyNotices() {
    const data = await apiRequest('/api/notices');
    const container = document.getElementById('facultyNoticesList');
    if (data.notices.length === 0) {
        container.innerHTML = '<div class="alert alert-secondary">No notices published yet.</div>';
        return;
    }
    container.innerHTML = data.notices
        .map(
            (n) => `
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <h6 class="fw-bold mb-1">${escapeHtml(n.title)}</h6>
                    <span class="badge bg-light text-dark border">${escapeHtml(n.published_by_role.toUpperCase())}</span>
                </div>
                <p class="mb-2 small">${escapeHtml(n.description)}</p>
                <div class="small text-muted">Published by ${escapeHtml(n.published_by_username)} on ${escapeHtml(n.created_at)}</div>
            </div>
        </div>`
        )
        .join('');
}

async function publishNotice(e) {
    e.preventDefault();
    const title = document.getElementById('noticeTitle').value.trim();
    const description = document.getElementById('noticeDescription').value.trim();

    try {
        await apiRequest('/api/notices', {
            method: 'POST',
            body: JSON.stringify({ title, description }),
        });
        showAlert('facultyGlobalAlert', 'Notice published successfully.', 'success');
        document.getElementById('facultyNoticeForm').reset();
        await loadFacultyNotices();
    } catch (err) {
        showAlert('facultyGlobalAlert', err.message, 'danger');
    }
}
