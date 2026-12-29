document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('faculty', 'Attendance', 'attendance');
    if (!user) return;

    document.getElementById('attDateInput').value = new Date().toISOString().split('T')[0];
    document.getElementById('loadAttBtn').addEventListener('click', loadAttendanceForDate);
    document.getElementById('attCourseSelect').addEventListener('change', loadAttendanceForDate);
    document.getElementById('saveAttBtn').addEventListener('click', saveAttendance);

    const data = await apiRequest('/api/faculty/courses');
    const select = document.getElementById('attCourseSelect');
    select.innerHTML = data.courses
        .map((c) => `<option value="${c.id}">${escapeHtml(c.course_code)} — ${escapeHtml(c.title)}</option>`)
        .join('');

    if (data.courses.length > 0) {
        await loadAttendanceForDate();
    }
});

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
            tbody.innerHTML = renderEmptyRow(3, 'No students enrolled.', 'bi-people');
        } else {
            tbody.innerHTML = data.students
                .map((s) => {
                    const status = s.status || 'Present';
                    return `
                    <tr data-student-id="${s.student_id}">
                        <td class="fw-medium">${escapeHtml(s.roll_number)}</td>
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
            histBody.innerHTML = renderEmptyRow(5, 'No attendance history yet.', 'bi-calendar-x');
        } else {
            histBody.innerHTML = data.history
                .map(
                    (h) => `
                <tr>
                    <td class="fw-medium">${escapeHtml(h.attendance_date)}</td>
                    <td><span class="badge bg-success-subtle text-success">${h.present_count} Present</span></td>
                    <td><span class="badge bg-danger-subtle text-danger">${h.absent_count} Absent</span></td>
                    <td>${h.total_marked}</td>
                    <td class="text-end">
                        <button class="btn btn-outline-secondary btn-sm" onclick="editAttendanceDate('${escapeHtml(h.attendance_date)}')">
                            <i class="bi bi-pencil me-1"></i>Edit
                        </button>
                    </td>
                </tr>`
                )
                .join('');
        }
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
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
        showAlert('pageAlert', 'No students to mark attendance for.', 'warning');
        return;
    }

    try {
        await apiRequest('/api/faculty/attendance', {
            method: 'POST',
            body: JSON.stringify({ course_id, attendance_date, records }),
        });
        showAlert('pageAlert', 'Attendance saved successfully.', 'success');
        await loadAttendanceForDate();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}
