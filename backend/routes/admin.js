const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireRole('admin'));

function handleDbError(err, res, fallbackMessage = 'Database operation failed.') {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({ error: 'Duplicate record: a unique field value already exists.' });
    }
    if (err && err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
        return res.status(400).json({ error: 'Invalid reference or record is still in use.' });
    }
    if (err && err.code === 'SQLITE_CONSTRAINT_CHECK') {
        return res.status(400).json({ error: 'Input value violates database constraints.' });
    }
    console.error(err);
    return res.status(500).json({ error: fallbackMessage });
}

// GET /api/admin/stats
router.get('/stats', (req, res) => {
    const students = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
    const teachers = db.prepare('SELECT COUNT(*) AS count FROM teachers').get().count;
    const departments = db.prepare('SELECT COUNT(*) AS count FROM departments').get().count;
    const courses = db.prepare('SELECT COUNT(*) AS count FROM courses').get().count;
    res.json({ stats: { students, teachers, departments, courses } });
});

// ==================== STUDENTS (Phase 4A) ====================
router.get('/students', (req, res) => {
    const search = (req.query.search || '').trim();
    let rows;
    if (search) {
        const like = `%${search}%`;
        rows = db.prepare(`
            SELECT s.id, s.user_id, s.roll_number, s.name, s.department_id, d.name AS department_name,
                   s.degree, s.semester, s.email, u.username
            FROM students s
            JOIN departments d ON s.department_id = d.id
            JOIN users u ON s.user_id = u.id
            WHERE s.name LIKE ? OR s.roll_number LIKE ?
            ORDER BY s.id DESC
        `).all(like, like);
    } else {
        rows = db.prepare(`
            SELECT s.id, s.user_id, s.roll_number, s.name, s.department_id, d.name AS department_name,
                   s.degree, s.semester, s.email, u.username
            FROM students s
            JOIN departments d ON s.department_id = d.id
            JOIN users u ON s.user_id = u.id
            ORDER BY s.id DESC
        `).all();
    }
    res.json({ students: rows });
});

router.post('/students', (req, res) => {
    const { roll_number, name, department_id, degree, semester, email, username, password } = req.body;
    if (!roll_number || !name || !department_id || !degree || !semester || !email || !username || !password) {
        return res.status(400).json({ error: 'All student and login fields are required.' });
    }
    if (String(password).length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    const semNum = Number(semester);
    if (!Number.isInteger(semNum) || semNum < 1) {
        return res.status(400).json({ error: 'Semester must be a positive integer.' });
    }

    try {
        const passwordHash = bcrypt.hashSync(String(password), 10);
        const createStudent = db.transaction(() => {
            const userResult = db
                .prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
                .run(String(username).trim(), passwordHash, 'student');

            const studentResult = db
                .prepare(`
                    INSERT INTO students (user_id, roll_number, name, department_id, degree, semester, email)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `)
                .run(
                    userResult.lastInsertRowid,
                    String(roll_number).trim(),
                    String(name).trim(),
                    Number(department_id),
                    String(degree).trim(),
                    semNum,
                    String(email).trim()
                );
            return studentResult.lastInsertRowid;
        });

        const id = createStudent();
        res.status(201).json({ message: 'Student created successfully.', id });
    } catch (err) {
        handleDbError(err, res, 'Failed to create student.');
    }
});

router.put('/students/:id', (req, res) => {
    const { roll_number, name, department_id, degree, semester, email } = req.body;
    if (!roll_number || !name || !department_id || !degree || !semester || !email) {
        return res.status(400).json({ error: 'All student fields are required.' });
    }
    const semNum = Number(semester);
    if (!Number.isInteger(semNum) || semNum < 1) {
        return res.status(400).json({ error: 'Semester must be a positive integer.' });
    }

    try {
        const result = db
            .prepare(`
                UPDATE students
                SET roll_number = ?, name = ?, department_id = ?, degree = ?, semester = ?, email = ?
                WHERE id = ?
            `)
            .run(
                String(roll_number).trim(),
                String(name).trim(),
                Number(department_id),
                String(degree).trim(),
                semNum,
                String(email).trim(),
                Number(req.params.id)
            );

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Student not found.' });
        }
        res.json({ message: 'Student updated successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to update student.');
    }
});

router.delete('/students/:id', (req, res) => {
    const student = db.prepare('SELECT id, user_id FROM students WHERE id = ?').get(Number(req.params.id));
    if (!student) {
        return res.status(404).json({ error: 'Student not found.' });
    }
    try {
        // Deleting user cascades to student, enrollments, attendance, marks
        db.prepare('DELETE FROM users WHERE id = ?').run(student.user_id);
        res.json({ message: 'Student deleted successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to delete student.');
    }
});

// ==================== TEACHERS (Phase 4B) ====================
router.get('/teachers', (req, res) => {
    const search = (req.query.search || '').trim();
    let rows;
    if (search) {
        const like = `%${search}%`;
        rows = db.prepare(`
            SELECT t.id, t.user_id, t.employee_id, t.name, t.department_id, d.name AS department_name,
                   t.email, u.username
            FROM teachers t
            JOIN departments d ON t.department_id = d.id
            JOIN users u ON t.user_id = u.id
            WHERE t.name LIKE ? OR t.employee_id LIKE ?
            ORDER BY t.id DESC
        `).all(like, like);
    } else {
        rows = db.prepare(`
            SELECT t.id, t.user_id, t.employee_id, t.name, t.department_id, d.name AS department_name,
                   t.email, u.username
            FROM teachers t
            JOIN departments d ON t.department_id = d.id
            JOIN users u ON t.user_id = u.id
            ORDER BY t.id DESC
        `).all();
    }
    res.json({ teachers: rows });
});

router.post('/teachers', (req, res) => {
    const { employee_id, name, department_id, email, username, password } = req.body;
    if (!employee_id || !name || !department_id || !email || !username || !password) {
        return res.status(400).json({ error: 'All teacher and login fields are required.' });
    }
    if (String(password).length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    try {
        const passwordHash = bcrypt.hashSync(String(password), 10);
        const createTeacher = db.transaction(() => {
            const userResult = db
                .prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
                .run(String(username).trim(), passwordHash, 'faculty');

            const teacherResult = db
                .prepare(`
                    INSERT INTO teachers (user_id, employee_id, name, department_id, email)
                    VALUES (?, ?, ?, ?, ?)
                `)
                .run(
                    userResult.lastInsertRowid,
                    String(employee_id).trim(),
                    String(name).trim(),
                    Number(department_id),
                    String(email).trim()
                );
            return teacherResult.lastInsertRowid;
        });

        const id = createTeacher();
        res.status(201).json({ message: 'Teacher created successfully.', id });
    } catch (err) {
        handleDbError(err, res, 'Failed to create teacher.');
    }
});

router.put('/teachers/:id', (req, res) => {
    const { employee_id, name, department_id, email } = req.body;
    if (!employee_id || !name || !department_id || !email) {
        return res.status(400).json({ error: 'All teacher fields are required.' });
    }

    try {
        const result = db
            .prepare(`
                UPDATE teachers
                SET employee_id = ?, name = ?, department_id = ?, email = ?
                WHERE id = ?
            `)
            .run(
                String(employee_id).trim(),
                String(name).trim(),
                Number(department_id),
                String(email).trim(),
                Number(req.params.id)
            );

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Teacher not found.' });
        }
        res.json({ message: 'Teacher updated successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to update teacher.');
    }
});

router.delete('/teachers/:id', (req, res) => {
    const teacher = db.prepare('SELECT id, user_id FROM teachers WHERE id = ?').get(Number(req.params.id));
    if (!teacher) {
        return res.status(404).json({ error: 'Teacher not found.' });
    }
    try {
        db.prepare('DELETE FROM users WHERE id = ?').run(teacher.user_id);
        res.json({ message: 'Teacher deleted successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to delete teacher.');
    }
});

// ==================== DEPARTMENTS (Phase 4C) ====================
router.get('/departments', (req, res) => {
    const rows = db.prepare('SELECT id, name, code, created_at FROM departments ORDER BY name ASC').all();
    res.json({ departments: rows });
});

router.post('/departments', (req, res) => {
    const { name, code } = req.body;
    if (!name || !code) {
        return res.status(400).json({ error: 'Department name and code are required.' });
    }
    try {
        const result = db
            .prepare('INSERT INTO departments (name, code) VALUES (?, ?)')
            .run(String(name).trim(), String(code).trim().toUpperCase());
        res.status(201).json({ message: 'Department created successfully.', id: result.lastInsertRowid });
    } catch (err) {
        handleDbError(err, res, 'Failed to create department.');
    }
});

router.put('/departments/:id', (req, res) => {
    const { name, code } = req.body;
    if (!name || !code) {
        return res.status(400).json({ error: 'Department name and code are required.' });
    }
    try {
        const result = db
            .prepare('UPDATE departments SET name = ?, code = ? WHERE id = ?')
            .run(String(name).trim(), String(code).trim().toUpperCase(), Number(req.params.id));
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Department not found.' });
        }
        res.json({ message: 'Department updated successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to update department.');
    }
});

router.delete('/departments/:id', (req, res) => {
    const deptId = Number(req.params.id);
    const studentCount = db.prepare('SELECT COUNT(*) AS count FROM students WHERE department_id = ?').get(deptId).count;
    const teacherCount = db.prepare('SELECT COUNT(*) AS count FROM teachers WHERE department_id = ?').get(deptId).count;
    const courseCount = db.prepare('SELECT COUNT(*) AS count FROM courses WHERE department_id = ?').get(deptId).count;

    if (studentCount > 0 || teacherCount > 0 || courseCount > 0) {
        return res.status(409).json({
            error: 'Cannot delete department because students, teachers, or courses are still assigned to it.',
        });
    }

    const result = db.prepare('DELETE FROM departments WHERE id = ?').run(deptId);
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Department not found.' });
    }
    res.json({ message: 'Department deleted successfully.' });
});

// ==================== COURSES (Phase 4D) ====================
router.get('/courses', (req, res) => {
    const rows = db.prepare(`
        SELECT c.id, c.course_code, c.title, c.credit_hours, c.department_id,
               d.name AS department_name, d.code AS department_code,
               c.teacher_id, t.name AS teacher_name
        FROM courses c
        JOIN departments d ON c.department_id = d.id
        LEFT JOIN teachers t ON c.teacher_id = t.id
        ORDER BY c.course_code ASC
    `).all();
    res.json({ courses: rows });
});

router.post('/courses', (req, res) => {
    const { course_code, title, credit_hours, department_id, teacher_id } = req.body;
    if (!course_code || !title || !credit_hours || !department_id) {
        return res.status(400).json({ error: 'Course code, title, credit hours, and department are required.' });
    }
    const credits = Number(credit_hours);
    if (!Number.isInteger(credits) || credits < 1) {
        return res.status(400).json({ error: 'Credit hours must be a positive integer.' });
    }

    try {
        const result = db
            .prepare(`
                INSERT INTO courses (course_code, title, credit_hours, department_id, teacher_id)
                VALUES (?, ?, ?, ?, ?)
            `)
            .run(
                String(course_code).trim().toUpperCase(),
                String(title).trim(),
                credits,
                Number(department_id),
                teacher_id ? Number(teacher_id) : null
            );
        res.status(201).json({ message: 'Course created successfully.', id: result.lastInsertRowid });
    } catch (err) {
        handleDbError(err, res, 'Failed to create course.');
    }
});

router.put('/courses/:id', (req, res) => {
    const { course_code, title, credit_hours, department_id, teacher_id } = req.body;
    if (!course_code || !title || !credit_hours || !department_id) {
        return res.status(400).json({ error: 'Course code, title, credit hours, and department are required.' });
    }
    const credits = Number(credit_hours);
    if (!Number.isInteger(credits) || credits < 1) {
        return res.status(400).json({ error: 'Credit hours must be a positive integer.' });
    }

    try {
        const result = db
            .prepare(`
                UPDATE courses
                SET course_code = ?, title = ?, credit_hours = ?, department_id = ?, teacher_id = ?
                WHERE id = ?
            `)
            .run(
                String(course_code).trim().toUpperCase(),
                String(title).trim(),
                credits,
                Number(department_id),
                teacher_id ? Number(teacher_id) : null,
                Number(req.params.id)
            );
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Course not found.' });
        }
        res.json({ message: 'Course updated successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to update course.');
    }
});

router.delete('/courses/:id', (req, res) => {
    try {
        const result = db.prepare('DELETE FROM courses WHERE id = ?').run(Number(req.params.id));
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Course not found.' });
        }
        res.json({ message: 'Course deleted successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to delete course.');
    }
});

// ==================== ENROLLMENTS (Phase 4E) ====================
router.get('/enrollments', (req, res) => {
    const { courseId, studentId } = req.query;
    const conditions = [];
    const params = [];

    if (courseId) {
        conditions.push('e.course_id = ?');
        params.push(Number(courseId));
    }
    if (studentId) {
        conditions.push('e.student_id = ?');
        params.push(Number(studentId));
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db.prepare(`
        SELECT e.id, e.student_id, s.roll_number, s.name AS student_name,
               e.course_id, c.course_code, c.title AS course_title, e.enrolled_at
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN courses c ON e.course_id = c.id
        ${whereClause}
        ORDER BY e.id DESC
    `).all(...params);

    res.json({ enrollments: rows });
});

router.post('/enrollments', (req, res) => {
    const { student_id, course_id } = req.body;
    if (!student_id || !course_id) {
        return res.status(400).json({ error: 'Student and course are required.' });
    }
    try {
        const result = db
            .prepare('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)')
            .run(Number(student_id), Number(course_id));
        res.status(201).json({ message: 'Student enrolled successfully.', id: result.lastInsertRowid });
    } catch (err) {
        if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({ error: 'Student is already enrolled in this course.' });
        }
        handleDbError(err, res, 'Failed to enroll student.');
    }
});

router.delete('/enrollments/:id', (req, res) => {
    const result = db.prepare('DELETE FROM enrollments WHERE id = ?').run(Number(req.params.id));
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Enrollment record not found.' });
    }
    res.json({ message: 'Enrollment removed successfully.' });
});

// ==================== TIMETABLE (Phase 4F) ====================
router.get('/timetable', (req, res) => {
    const rows = db.prepare(`
        SELECT tt.id, tt.course_id, c.course_code, c.title AS course_title,
               tt.teacher_id, t.name AS teacher_name,
               tt.day_of_week, tt.start_time, tt.end_time, tt.classroom
        FROM timetable tt
        JOIN courses c ON tt.course_id = c.id
        JOIN teachers t ON tt.teacher_id = t.id
        ORDER BY CASE tt.day_of_week
            WHEN 'Monday' THEN 1
            WHEN 'Tuesday' THEN 2
            WHEN 'Wednesday' THEN 3
            WHEN 'Thursday' THEN 4
            WHEN 'Friday' THEN 5
            WHEN 'Saturday' THEN 6
            ELSE 7 END, tt.start_time ASC
    `).all();
    res.json({ timetable: rows });
});

router.post('/timetable', (req, res) => {
    const { course_id, teacher_id, day_of_week, start_time, end_time, classroom } = req.body;
    if (!course_id || !teacher_id || !day_of_week || !start_time || !end_time || !classroom) {
        return res.status(400).json({ error: 'All timetable fields are required.' });
    }
    if (start_time >= end_time) {
        return res.status(400).json({ error: 'End time must be after start time.' });
    }

    try {
        const result = db
            .prepare(`
                INSERT INTO timetable (course_id, teacher_id, day_of_week, start_time, end_time, classroom)
                VALUES (?, ?, ?, ?, ?, ?)
            `)
            .run(
                Number(course_id),
                Number(teacher_id),
                String(day_of_week).trim(),
                String(start_time).trim(),
                String(end_time).trim(),
                String(classroom).trim()
            );
        res.status(201).json({ message: 'Timetable entry added successfully.', id: result.lastInsertRowid });
    } catch (err) {
        handleDbError(err, res, 'Failed to add timetable entry.');
    }
});

router.put('/timetable/:id', (req, res) => {
    const { course_id, teacher_id, day_of_week, start_time, end_time, classroom } = req.body;
    if (!course_id || !teacher_id || !day_of_week || !start_time || !end_time || !classroom) {
        return res.status(400).json({ error: 'All timetable fields are required.' });
    }
    if (start_time >= end_time) {
        return res.status(400).json({ error: 'End time must be after start time.' });
    }

    try {
        const result = db
            .prepare(`
                UPDATE timetable
                SET course_id = ?, teacher_id = ?, day_of_week = ?, start_time = ?, end_time = ?, classroom = ?
                WHERE id = ?
            `)
            .run(
                Number(course_id),
                Number(teacher_id),
                String(day_of_week).trim(),
                String(start_time).trim(),
                String(end_time).trim(),
                String(classroom).trim(),
                Number(req.params.id)
            );
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Timetable entry not found.' });
        }
        res.json({ message: 'Timetable entry updated successfully.' });
    } catch (err) {
        handleDbError(err, res, 'Failed to update timetable entry.');
    }
});

router.delete('/timetable/:id', (req, res) => {
    const result = db.prepare('DELETE FROM timetable WHERE id = ?').run(Number(req.params.id));
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Timetable entry not found.' });
    }
    res.json({ message: 'Timetable entry deleted successfully.' });
});

module.exports = router;
