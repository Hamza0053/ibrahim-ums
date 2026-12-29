document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('faculty', 'Dashboard', 'dashboard');
    if (!user) return;

    const data = await apiRequest('/api/faculty/courses');
    const courses = data.courses;

    const totalEnrolled = courses.reduce((sum, c) => sum + (Number(c.enrolled_count) || 0), 0);
    document.getElementById('facStatCourses').textContent = courses.length;
    document.getElementById('facStatStudents').textContent = totalEnrolled;

    const cardsEl = document.getElementById('facultyDashboardCards');
    if (courses.length === 0) {
        cardsEl.innerHTML = '<div class="col-12"><div class="card"><div class="empty-state"><i class="bi bi-book"></i><div>No courses are currently assigned to you.</div></div></div></div>';
        return;
    }

    cardsEl.innerHTML = courses
        .map(
            (c) => `
        <div class="col-md-6 col-lg-4">
            <div class="card stat-card h-100">
                <div class="card-body d-flex flex-column justify-content-between">
                    <div>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${escapeHtml(c.course_code)}</span>
                            <span class="small text-muted">${c.credit_hours} Credits</span>
                        </div>
                        <h6 class="fw-bold mb-1">${escapeHtml(c.title)}</h6>
                        <p class="small text-muted mb-3">${escapeHtml(c.department_name)}</p>
                    </div>
                    <div class="pt-2 border-top d-flex justify-content-between align-items-center small">
                        <span class="text-muted"><i class="bi bi-people me-1"></i><strong>${c.enrolled_count}</strong> Students</span>
                        <a class="btn btn-link btn-sm p-0 text-decoration-none" href="/pages/faculty/courses.html">View Roster</a>
                    </div>
                </div>
            </div>
        </div>`
        )
        .join('');
});
