document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student', 'My Results', 'results');
    if (!user) return;

    const data = await apiRequest('/api/student/results');
    const tbody = document.getElementById('stuResultsBody');
    if (data.results.length === 0) {
        tbody.innerHTML = renderEmptyRow(7, 'No enrolled courses.', 'bi-award');
        return;
    }

    tbody.innerHTML = data.results
        .map((r) => {
            const hasMarks = r.total_marks !== null && r.total_marks !== undefined;
            return `
            <tr>
                <td><span class="badge bg-dark">${escapeHtml(r.course_code)}</span></td>
                <td class="fw-medium">${escapeHtml(r.course_title)}</td>
                <td>${hasMarks ? r.quiz_marks : '<span class="text-muted">-</span>'}</td>
                <td>${hasMarks ? r.midterm_marks : '<span class="text-muted">-</span>'}</td>
                <td>${hasMarks ? r.final_marks : '<span class="text-muted">-</span>'}</td>
                <td class="fw-bold">${hasMarks ? r.total_marks : '<span class="text-muted">-</span>'}</td>
                <td>${hasMarks ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle">${escapeHtml(r.grade)}</span>` : '<span class="text-muted">Pending</span>'}</td>
            </tr>`;
        })
        .join('');
});
