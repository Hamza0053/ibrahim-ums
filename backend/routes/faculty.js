const express = require('express');
const db = require('../config/db');
const { requireRole } = require('../middleware/auth');
const { validateAndComputeMarks } = require('../utils/grading');

const router = express.Router();
router.use(requireRole('faculty'));

function getTeacherByUserId(userId) {
    return db.prepare('SELECT id, employee_id, name, department_id, email FROM teachers WHERE user_id = ?').get(userId);
}

function getAssignedCourse(teacherId, courseId) {
    return db
        .prepare('SELECT id, course_code, title FROM courses WHERE id = ? AND teacher_id = ?')
        .get(Number(courseId), teacherId);
}

// GET /api/faculty/courses (Phase 5A & 5B)
router.get('/courses', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const courses = db.prepare(`
        SELECT c.id, c.course_code, c.title, c.credit_hours, d.name AS department_name,
               (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolled_count
        FROM courses c
        JOIN departments d ON c.department_id = d.id
        WHERE c.teacher_id = ?
        ORDER BY c.course_code ASC
    `).all(teacher.id);

    res.json({ courses });
});

// GET /api/faculty/courses/:courseId/students (Phase 5B)
router.get('/courses/:courseId/students', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const course = getAssignedCourse(teacher.id, req.params.courseId);
    if (!course) {
        return res.status(403).json({ error: 'Access denied. You are not assigned to this course.' });
    }

    const students = db.prepare(`
        SELECT s.id, s.roll_number, s.name, s.degree, s.semester, s.email, d.name AS department_name
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN departments d ON s.department_id = d.id
        WHERE e.course_id = ?
        ORDER BY s.roll_number ASC
    `).all(course.id);

    res.json({ course, students });
});

// GET /api/faculty/attendance?courseId=&date= (Phase 5C)
router.get('/attendance', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const { courseId, date } = req.query;
    if (!courseId) {
        return res.status(400).json({ error: 'courseId is required.' });
    }

    const course = getAssignedCourse(teacher.id, courseId);
    if (!course) {
        return res.status(403).json({ error: 'Access denied. You are not assigned to this course.' });
    }

    let studentsForDate = [];
    if (date) {
        studentsForDate = db.prepare(`
            SELECT s.id AS student_id, s.roll_number, s.name, a.status
            FROM enrollments e
            JOIN students s ON e.student_id = s.id
            LEFT JOIN attendance a
                ON a.student_id = s.id AND a.course_id = e.course_id AND a.attendance_date = ?
            WHERE e.course_id = ?
            ORDER BY s.roll_number ASC
        `).all(String(date).trim(), course.id);
    }

    const history = db.prepare(`
        SELECT attendance_date,
               SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present_count,
               SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) AS absent_count,
               COUNT(*) AS total_marked
        FROM attendance
        WHERE course_id = ?
        GROUP BY attendance_date
        ORDER BY attendance_date DESC
    `).all(course.id);

    res.json({ course, students: studentsForDate, history });
});

// POST /api/faculty/attendance (Phase 5C)
router.post('/attendance', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const { course_id, attendance_date, records } = req.body;
    if (!course_id || !attendance_date || !Array.isArray(records) || records.length === 0) {
        return res.status(400).json({ error: 'Course, date, and attendance records are required.' });
    }

    const course = getAssignedCourse(teacher.id, course_id);
    if (!course) {
        return res.status(403).json({ error: 'Access denied. You are not assigned to this course.' });
    }

    for (const rec of records) {
        if (!rec.student_id || !['Present', 'Absent'].includes(rec.status)) {
            return res.status(400).json({ error: 'Each record must have a valid student_id and status (Present or Absent).' });
        }
    }

    const upsertStmt = db.prepare(`
        INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(student_id, course_id, attendance_date)
        DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by
    `);

    const saveAll = db.transaction(() => {
        for (const rec of records) {
            upsertStmt.run(Number(rec.student_id), course.id, String(attendance_date).trim(), rec.status, teacher.id);
        }
    });

    saveAll();
    res.json({ message: 'Attendance saved successfully.' });
});

// GET /api/faculty/marks/:courseId (Phase 5D)
router.get('/marks/:courseId', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const course = getAssignedCourse(teacher.id, req.params.courseId);
    if (!course) {
        return res.status(403).json({ error: 'Access denied. You are not assigned to this course.' });
    }

    const students = db.prepare(`
        SELECT s.id AS student_id, s.roll_number, s.name,
               COALESCE(m.quiz_marks, 0) AS quiz_marks,
               COALESCE(m.midterm_marks, 0) AS midterm_marks,
               COALESCE(m.final_marks, 0) AS final_marks,
               COALESCE(m.total_marks, 0) AS total_marks,
               COALESCE(m.grade, 'F') AS grade
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        LEFT JOIN marks m ON m.student_id = s.id AND m.course_id = e.course_id
        WHERE e.course_id = ?
        ORDER BY s.roll_number ASC
    `).all(course.id);

    res.json({ course, students });
});

// POST /api/faculty/marks (Phase 5D)
router.post('/marks', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const { course_id, records } = req.body;
    if (!course_id || !Array.isArray(records) || records.length === 0) {
        return res.status(400).json({ error: 'Course and marks records are required.' });
    }

    const course = getAssignedCourse(teacher.id, course_id);
    if (!course) {
        return res.status(403).json({ error: 'Access denied. You are not assigned to this course.' });
    }

    const validated = [];
    for (const rec of records) {
        const result = validateAndComputeMarks(rec.quiz_marks, rec.midterm_marks, rec.final_marks);
        if (result.error) {
            return res.status(400).json({ error: result.error });
        }
        validated.push({
            student_id: Number(rec.student_id),
            ...result,
        });
    }

    const upsertMarks = db.prepare(`
        INSERT INTO marks (student_id, course_id, quiz_marks, midterm_marks, final_marks, total_marks, grade, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(student_id, course_id)
        DO UPDATE SET
            quiz_marks = excluded.quiz_marks,
            midterm_marks = excluded.midterm_marks,
            final_marks = excluded.final_marks,
            total_marks = excluded.total_marks,
            grade = excluded.grade,
            updated_at = CURRENT_TIMESTAMP
    `);

    const saveAll = db.transaction(() => {
        for (const item of validated) {
            upsertMarks.run(item.student_id, course.id, item.quiz, item.midterm, item.final, item.total, item.grade);
        }
    });

    saveAll();
    res.json({ message: 'Marks and grades saved successfully.' });
});

// GET /api/faculty/timetable (Phase 5E)
router.get('/timetable', (req, res) => {
    const teacher = getTeacherByUserId(req.session.user.id);
    if (!teacher) return res.status(404).json({ error: 'Faculty profile not found.' });

    const timetable = db.prepare(`
        SELECT tt.id, c.course_code, c.title AS course_title,
               tt.day_of_week, tt.start_time, tt.end_time, tt.classroom
        FROM timetable tt
        JOIN courses c ON tt.course_id = c.id
        WHERE tt.teacher_id = ?
        ORDER BY CASE tt.day_of_week
            WHEN 'Monday' THEN 1
            WHEN 'Tuesday' THEN 2
            WHEN 'Wednesday' THEN 3
            WHEN 'Thursday' THEN 4
            WHEN 'Friday' THEN 5
            WHEN 'Saturday' THEN 6
            ELSE 7 END, tt.start_time ASC
    `).all(teacher.id);

    res.json({ timetable });
});

module.exports = router;
