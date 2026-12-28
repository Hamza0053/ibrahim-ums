const express = require('express');
const db = require('../config/db');
const { requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireRole('student'));

function getStudentByUserId(userId) {
    return db.prepare(`
        SELECT s.id, s.user_id, s.roll_number, s.name, s.department_id,
               d.name AS department_name, d.code AS department_code,
               s.degree, s.semester, s.email, u.username
        FROM students s
        JOIN departments d ON s.department_id = d.id
        JOIN users u ON s.user_id = u.id
        WHERE s.user_id = ?
    `).get(userId);
}

// GET /api/student/dashboard
router.get('/dashboard', (req, res) => {
    const student = getStudentByUserId(req.session.user.id);
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const enrolledCount = db
        .prepare('SELECT COUNT(*) AS count FROM enrollments WHERE student_id = ?')
        .get(student.id).count;

    const attStats = db.prepare(`
        SELECT COUNT(*) AS total,
               SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present
        FROM attendance
        WHERE student_id = ?
    `).get(student.id);

    const totalClasses = attStats.total || 0;
    const presentClasses = attStats.present || 0;
    const attendancePercentage = totalClasses > 0 ? Number(((presentClasses / totalClasses) * 100).toFixed(1)) : 0;

    const recentNotices = db.prepare(`
        SELECT n.id, n.title, n.description, n.created_at, u.username AS published_by_username
        FROM notices n
        JOIN users u ON n.published_by = u.id
        ORDER BY n.created_at DESC, n.id DESC
        LIMIT 3
    `).all();

    res.json({
        enrolledCount,
        attendance: {
            total: totalClasses,
            present: presentClasses,
            percentage: attendancePercentage,
        },
        recentNotices,
    });
});

// GET /api/student/profile
router.get('/profile', (req, res) => {
    const student = getStudentByUserId(req.session.user.id);
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });
    res.json({ profile: student });
});

// GET /api/student/courses
router.get('/courses', (req, res) => {
    const student = getStudentByUserId(req.session.user.id);
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const courses = db.prepare(`
        SELECT c.id, c.course_code, c.title, c.credit_hours,
               d.name AS department_name, t.name AS teacher_name
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        JOIN departments d ON c.department_id = d.id
        LEFT JOIN teachers t ON c.teacher_id = t.id
        WHERE e.student_id = ?
        ORDER BY c.course_code ASC
    `).all(student.id);

    res.json({ courses });
});

// GET /api/student/timetable
router.get('/timetable', (req, res) => {
    const student = getStudentByUserId(req.session.user.id);
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const timetable = db.prepare(`
        SELECT tt.id, c.course_code, c.title AS course_title,
               t.name AS teacher_name, tt.day_of_week,
               tt.start_time, tt.end_time, tt.classroom
        FROM enrollments e
        JOIN timetable tt ON e.course_id = tt.course_id
        JOIN courses c ON tt.course_id = c.id
        JOIN teachers t ON tt.teacher_id = t.id
        WHERE e.student_id = ?
        ORDER BY CASE tt.day_of_week
            WHEN 'Monday' THEN 1
            WHEN 'Tuesday' THEN 2
            WHEN 'Wednesday' THEN 3
            WHEN 'Thursday' THEN 4
            WHEN 'Friday' THEN 5
            WHEN 'Saturday' THEN 6
            ELSE 7 END, tt.start_time ASC
    `).all(student.id);

    res.json({ timetable });
});

// GET /api/student/attendance
router.get('/attendance', (req, res) => {
    const student = getStudentByUserId(req.session.user.id);
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const records = db.prepare(`
        SELECT a.attendance_date, a.status, c.course_code, c.title AS course_title
        FROM attendance a
        JOIN courses c ON a.course_id = c.id
        WHERE a.student_id = ?
        ORDER BY a.attendance_date DESC, c.course_code ASC
    `).all(student.id);

    const summaryByCourse = db.prepare(`
        SELECT c.course_code, c.title AS course_title,
               COUNT(a.id) AS total_classes,
               SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) AS present_count
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        LEFT JOIN attendance a ON a.course_id = c.id AND a.student_id = e.student_id
        WHERE e.student_id = ?
        GROUP BY c.id
        ORDER BY c.course_code ASC
    `).all(student.id).map((row) => ({
        ...row,
        present_count: row.present_count || 0,
        percentage: row.total_classes > 0 ? Number((((row.present_count || 0) / row.total_classes) * 100).toFixed(1)) : 0,
    }));

    const totalClasses = records.length;
    const presentCount = records.filter((r) => r.status === 'Present').length;
    const overallPercentage = totalClasses > 0 ? Number(((presentCount / totalClasses) * 100).toFixed(1)) : 0;

    res.json({
        records,
        summaryByCourse,
        overall: {
            totalClasses,
            presentCount,
            percentage: overallPercentage,
        },
    });
});

// GET /api/student/results
router.get('/results', (req, res) => {
    const student = getStudentByUserId(req.session.user.id);
    if (!student) return res.status(404).json({ error: 'Student profile not found.' });

    const results = db.prepare(`
        SELECT c.course_code, c.title AS course_title, c.credit_hours,
               m.quiz_marks, m.midterm_marks, m.final_marks, m.total_marks, m.grade
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        LEFT JOIN marks m ON m.course_id = c.id AND m.student_id = e.student_id
        WHERE e.student_id = ?
        ORDER BY c.course_code ASC
    `).all(student.id);

    res.json({ results });
});

module.exports = router;
