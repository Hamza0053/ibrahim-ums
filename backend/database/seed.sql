PRAGMA foreign_keys = ON;

-- Demo Users (1 Admin, 3 Faculty, 5 Students)
-- Note: Password hashes will be generated/verified with bcryptjs in Phase 3.
-- Demo passwords:
--   admin    -> admin123
--   faculty* -> faculty123
--   student* -> student123
INSERT INTO users (id, username, password_hash, role) VALUES
(1, 'admin', '$2a$10$PLACEHOLDER_ADMIN_HASH_TO_BE_SET_IN_PHASE_3', 'admin'),
(2, 'faculty1', '$2a$10$PLACEHOLDER_FACULTY_HASH_TO_BE_SET_IN_PHASE_3', 'faculty'),
(3, 'faculty2', '$2a$10$PLACEHOLDER_FACULTY_HASH_TO_BE_SET_IN_PHASE_3', 'faculty'),
(4, 'faculty3', '$2a$10$PLACEHOLDER_FACULTY_HASH_TO_BE_SET_IN_PHASE_3', 'faculty'),
(5, 'student1', '$2a$10$PLACEHOLDER_STUDENT_HASH_TO_BE_SET_IN_PHASE_3', 'student'),
(6, 'student2', '$2a$10$PLACEHOLDER_STUDENT_HASH_TO_BE_SET_IN_PHASE_3', 'student'),
(7, 'student3', '$2a$10$PLACEHOLDER_STUDENT_HASH_TO_BE_SET_IN_PHASE_3', 'student'),
(8, 'student4', '$2a$10$PLACEHOLDER_STUDENT_HASH_TO_BE_SET_IN_PHASE_3', 'student'),
(9, 'student5', '$2a$10$PLACEHOLDER_STUDENT_HASH_TO_BE_SET_IN_PHASE_3', 'student');

-- 2 Departments
INSERT INTO departments (id, name, code) VALUES
(1, 'Computer Science', 'CS'),
(2, 'Software Engineering', 'SE');

-- 3 Faculty Members
INSERT INTO teachers (id, user_id, employee_id, name, department_id, email) VALUES
(1, 2, 'EMP-101', 'Dr. Ali Khan', 1, 'ali.khan@ums.edu'),
(2, 3, 'EMP-102', 'Prof. Sara Ahmed', 1, 'sara.ahmed@ums.edu'),
(3, 4, 'EMP-103', 'Dr. Usman Tariq', 2, 'usman.tariq@ums.edu');

-- 5 Students
INSERT INTO students (id, user_id, roll_number, name, department_id, degree, semester, email) VALUES
(1, 5, 'BSCS-2024-001', 'Ayesha Malik', 1, 'BSCS', 5, 'ayesha.malik@ums.edu'),
(2, 6, 'BSCS-2024-002', 'Bilal Hassan', 1, 'BSCS', 5, 'bilal.hassan@ums.edu'),
(3, 7, 'BSCS-2024-003', 'Hira Noor', 1, 'BSCS', 5, 'hira.noor@ums.edu'),
(4, 8, 'BSSE-2024-001', 'Hamza Raza', 2, 'BSSE', 5, 'hamza.raza@ums.edu'),
(5, 9, 'BSSE-2024-002', 'Zainab Fatima', 2, 'BSSE', 5, 'zainab.fatima@ums.edu');

-- 4 Courses
INSERT INTO courses (id, course_code, title, credit_hours, department_id, teacher_id) VALUES
(1, 'CS-301', 'Web Engineering', 3, 1, 1),
(2, 'CS-302', 'Database Systems', 3, 1, 2),
(3, 'SE-301', 'Software Design and Architecture', 3, 2, 3),
(4, 'CS-303', 'Computer Networks', 3, 1, 1);

-- Enrollments
INSERT INTO enrollments (student_id, course_id) VALUES
(1, 1), (1, 2), (1, 4),
(2, 1), (2, 2),
(3, 1), (3, 4),
(4, 3), (4, 1),
(5, 3), (5, 2);

-- Timetable Records
INSERT INTO timetable (course_id, teacher_id, day_of_week, start_time, end_time, classroom) VALUES
(1, 1, 'Monday', '09:00', '10:30', 'CS-101'),
(2, 2, 'Tuesday', '11:00', '12:30', 'CS-102'),
(3, 3, 'Wednesday', '09:00', '10:30', 'SE-201'),
(4, 1, 'Thursday', '14:00', '15:30', 'CS-103');

-- Sample Attendance
INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by) VALUES
(1, 1, '2026-10-05', 'Present', 1),
(2, 1, '2026-10-05', 'Present', 1),
(3, 1, '2026-10-05', 'Absent', 1),
(4, 1, '2026-10-05', 'Present', 1);

-- Sample Marks
INSERT INTO marks (student_id, course_id, quiz_marks, midterm_marks, final_marks, total_marks, grade) VALUES
(1, 1, 14, 31, 44, 89, 'A'),
(2, 1, 12, 26, 38, 76, 'B+');

-- Sample Notices
INSERT INTO notices (title, description, published_by) VALUES
('Welcome to Fall 2026 Semester', 'Classes for BSCS and BSSE 5th Semester commence from Monday. Please check your timetable.', 1),
('Midterm Examination Schedule', 'Midterm examinations will be held in Week 8. Detailed date sheets will be shared soon.', 1),
('Web Engineering Lab 1', 'All CS-301 students must submit Lab Assignment 1 by Friday 5:00 PM.', 2);
