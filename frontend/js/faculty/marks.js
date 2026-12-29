document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('faculty', 'Marks Management', 'marks');
    if (!user) return;

    document.getElementById('loadMarksBtn').addEventListener('click', loadMarksForCourse);
    document.getElementById('marksCourseSelect').addEventListener('change', loadMarksForCourse);
    document.getElementById('saveMarksBtn').addEventListener('click', saveMarks);

    const data = await apiRequest('/api/faculty/courses');
    const select = document.getElementById('marksCourseSelect');
    select.innerHTML = data.courses
        .map((c) => `<option value="${c.id}">${escapeHtml(c.course_code)} — ${escapeHtml(c.title)}</option>`)
        .join('');

    if (data.courses.length > 0) {
        await loadMarksForCourse();
    }
});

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
            tbody.innerHTML = renderEmptyRow(7, 'No students enrolled.', 'bi-award');
            return;
        }

        tbody.innerHTML = data.students
            .map(
                (s) => `
            <tr data-student-id="${s.student_id}">
                <td class="fw-medium">${escapeHtml(s.roll_number)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td><input type="number" class="form-control form-control-sm mark-input mark-quiz" min="0" max="15" step="0.5" value="${s.quiz_marks}"></td>
                <td><input type="number" class="form-control form-control-sm mark-input mark-midterm" min="0" max="35" step="0.5" value="${s.midterm_marks}"></td>
                <td><input type="number" class="form-control form-control-sm mark-input mark-final" min="0" max="50" step="0.5" value="${s.final_marks}"></td>
                <td class="fw-bold mark-total">${s.total_marks}</td>
                <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle mark-grade">${escapeHtml(s.grade)}</span></td>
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
        showAlert('pageAlert', err.message, 'danger');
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
            showAlert('pageAlert', 'Marks must be within valid limits: Quiz (0-15), Midterm (0-35), Final (0-50).', 'danger');
            return;
        }
        records.push({ student_id, quiz_marks, midterm_marks, final_marks });
    }

    if (records.length === 0) {
        showAlert('pageAlert', 'No student marks to save.', 'warning');
        return;
    }

    try {
        await apiRequest('/api/faculty/marks', {
            method: 'POST',
            body: JSON.stringify({ course_id, records }),
        });
        showAlert('pageAlert', 'Marks and grades saved successfully.', 'success');
        await loadMarksForCourse();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}
