document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student', 'My Attendance', 'attendance');
    if (!user) return;

    const data = await apiRequest('/api/student/attendance');
    document.getElementById('stuOverallAttBadge').textContent = `Overall: ${data.overall.percentage}% (${data.overall.presentCount}/${data.overall.totalClasses})`;

    const summaryBody = document.getElementById('stuAttSummaryBody');
    if (data.summaryByCourse.length === 0) {
        summaryBody.innerHTML = renderEmptyRow(4, 'No enrolled courses.', 'bi-calendar-x');
    } else {
        summaryBody.innerHTML = data.summaryByCourse
            .map(
                (s) => `
            <tr>
                <td class="fw-medium"><span class="badge bg-light text-dark border me-1">${escapeHtml(s.course_code)}</span> ${escapeHtml(s.course_title)}</td>
                <td>${s.present_count}</td>
                <td>${s.total_classes}</td>
                <td><span class="badge ${s.percentage >= 75 ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}">${s.percentage}%</span></td>
            </tr>`
            )
            .join('');
    }

    const recordsBody = document.getElementById('stuAttRecordsBody');
    if (data.records.length === 0) {
        recordsBody.innerHTML = renderEmptyRow(3, 'No attendance records found.', 'bi-calendar-check');
    } else {
        recordsBody.innerHTML = data.records
            .map(
                (r) => `
            <tr>
                <td class="fw-medium">${escapeHtml(r.attendance_date)}</td>
                <td>${escapeHtml(r.course_code)} — ${escapeHtml(r.course_title)}</td>
                <td><span class="badge ${r.status === 'Present' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}">${escapeHtml(r.status)}</span></td>
            </tr>`
            )
            .join('');
    }
});
