document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student');
    if (!user) return;

    await Promise.all([
        loadDashboard(),
        loadProfile(),
        loadCourses(),
        loadTimetable(),
        loadAttendance(),
        loadResults(),
        loadNotices(),
    ]);
});

function renderNoticeCards(notices, emptyText) {
    if (!notices || notices.length === 0) {
        return `<div class="alert alert-secondary">${escapeHtml(emptyText)}</div>`;
    }
    return notices
        .map(
            (n) => `
        <div class="card border-0 shadow-sm">
            <div class="card-body">
                <h6 class="fw-bold mb-1">${escapeHtml(n.title)}</h6>
                <p class="mb-2 small">${escapeHtml(n.description)}</p>
                <div class="small text-muted">Published by ${escapeHtml(n.published_by_username)} on ${escapeHtml(n.created_at)}</div>
            </div>
        </div>`
        )
        .join('');
}

async function loadDashboard() {
    const data = await apiRequest('/api/student/dashboard');
    document.getElementById('stuDashCourses').textContent = data.enrolledCount;
    document.getElementById('stuDashAttendance').textContent = `${data.attendance.percentage}%`;
    document.getElementById('stuRecentNotices').innerHTML = renderNoticeCards(data.recentNotices, 'No recent notices.');
}

async function loadProfile() {
    const data = await apiRequest('/api/student/profile');
    const p = data.profile;
    document.getElementById('stuProfileBody').innerHTML = `
        <tr><th class="text-muted" style="width: 160px;">Roll Number</th><td>${escapeHtml(p.roll_number)}</td></tr>
        <tr><th class="text-muted">Full Name</th><td>${escapeHtml(p.name)}</td></tr>
        <tr><th class="text-muted">Username</th><td><code>${escapeHtml(p.username)}</code></td></tr>
        <tr><th class="text-muted">Department</th><td>${escapeHtml(p.department_name)} (${escapeHtml(p.department_code)})</td></tr>
        <tr><th class="text-muted">Degree</th><td>${escapeHtml(p.degree)}</td></tr>
        <tr><th class="text-muted">Semester</th><td>${p.semester}</td></tr>
        <tr><th class="text-muted">Email</th><td>${escapeHtml(p.email)}</td></tr>
    `;
}

async function loadCourses() {
    const data = await apiRequest('/api/student/courses');
    const tbody = document.getElementById('stuCoursesBody');
    if (data.courses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Not enrolled in any courses.</td></tr>';
        return;
    }
    tbody.innerHTML = data.courses
        .map(
            (c) => `
        <tr>
            <td><span class="badge bg-dark">${escapeHtml(c.course_code)}</span></td>
            <td>${escapeHtml(c.title)}</td>
            <td>${c.credit_hours}</td>
            <td>${escapeHtml(c.department_name)}</td>
            <td>${c.teacher_name ? escapeHtml(c.teacher_name) : '<span class="text-muted">Unassigned</span>'}</td>
        </tr>`
        )
        .join('');
}

async function loadTimetable() {
    const data = await apiRequest('/api/student/timetable');
    const tbody = document.getElementById('stuTimetableBody');
    if (data.timetable.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No classes scheduled.</td></tr>';
        return;
    }
    tbody.innerHTML = data.timetable
        .map(
            (tt) => `
        <tr>
            <td><strong>${escapeHtml(tt.day_of_week)}</strong></td>
            <td>${escapeHtml(tt.start_time)} – ${escapeHtml(tt.end_time)}</td>
            <td>${escapeHtml(tt.course_code)} — ${escapeHtml(tt.course_title)}</td>
            <td>${escapeHtml(tt.teacher_name)}</td>
            <td>${escapeHtml(tt.classroom)}</td>
        </tr>`
        )
        .join('');
}

async function loadAttendance() {
    const data = await apiRequest('/api/student/attendance');
    document.getElementById('stuOverallAttBadge').textContent = `Overall: ${data.overall.percentage}% (${data.overall.presentCount}/${data.overall.totalClasses})`;

    const summaryBody = document.getElementById('stuAttSummaryBody');
    if (data.summaryByCourse.length === 0) {
        summaryBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">No enrolled courses.</td></tr>';
    } else {
        summaryBody.innerHTML = data.summaryByCourse
            .map(
                (s) => `
            <tr>
                <td>${escapeHtml(s.course_code)} — ${escapeHtml(s.course_title)}</td>
                <td>${s.present_count}</td>
                <td>${s.total_classes}</td>
                <td><strong>${s.percentage}%</strong></td>
            </tr>`
            )
            .join('');
    }

    const recordsBody = document.getElementById('stuAttRecordsBody');
    if (data.records.length === 0) {
        recordsBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-3">No attendance records found.</td></tr>';
    } else {
        recordsBody.innerHTML = data.records
            .map(
                (r) => `
            <tr>
                <td>${escapeHtml(r.attendance_date)}</td>
                <td>${escapeHtml(r.course_code)} — ${escapeHtml(r.course_title)}</td>
                <td><span class="badge ${r.status === 'Present' ? 'bg-success' : 'bg-danger'}">${escapeHtml(r.status)}</span></td>
            </tr>`
            )
            .join('');
    }
}

async function loadResults() {
    const data = await apiRequest('/api/student/results');
    const tbody = document.getElementById('stuResultsBody');
    if (data.results.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No enrolled courses.</td></tr>';
        return;
    }
    tbody.innerHTML = data.results
        .map((r) => {
            const hasMarks = r.total_marks !== null && r.total_marks !== undefined;
            return `
            <tr>
                <td><span class="badge bg-dark">${escapeHtml(r.course_code)}</span></td>
                <td>${escapeHtml(r.course_title)}</td>
                <td>${hasMarks ? r.quiz_marks : '<span class="text-muted">-</span>'}</td>
                <td>${hasMarks ? r.midterm_marks : '<span class="text-muted">-</span>'}</td>
                <td>${hasMarks ? r.final_marks : '<span class="text-muted">-</span>'}</td>
                <td class="fw-bold">${hasMarks ? r.total_marks : '<span class="text-muted">-</span>'}</td>
                <td>${hasMarks ? `<span class="badge bg-primary">${escapeHtml(r.grade)}</span>` : '<span class="text-muted">Pending</span>'}</td>
            </tr>`;
        })
        .join('');
}

async function loadNotices() {
    const data = await apiRequest('/api/notices');
    document.getElementById('stuNoticesList').innerHTML = renderNoticeCards(data.notices, 'No notices published.');
}
