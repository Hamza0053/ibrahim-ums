# Database Design — University Management System (UMS)

## 1. Database Engine & Configuration

- **Engine:** SQLite 3 via `better-sqlite3`
- **Foreign Keys:** Enabled on every connection via `PRAGMA foreign_keys = ON;`
- **Primary Keys:** Integer primary keys (`INTEGER PRIMARY KEY AUTOINCREMENT`) on all tables.
- **Security:** `users.password_hash` stores only `bcryptjs` hashed passwords.

## 2. Tables Overview (10 Tables)

1. `users` — Authentication credentials and role (`admin`, `faculty`, `student`).
2. `departments` — Academic departments.
3. `teachers` — Faculty profiles linked 1-to-1 with `users`.
4. `students` — Student profiles linked 1-to-1 with `users`.
5. `courses` — Courses linked to `departments` and optionally assigned to a `teachers` record.
6. `enrollments` — Many-to-many junction between `students` and `courses`.
7. `timetable` — Class schedule entries for `courses` and `teachers`.
8. `attendance` — Daily attendance records per `student` and `course`.
9. `marks` — Assessment marks (Quiz, Midterm, Final, Total, Grade) per `student` and `course`.
10. `notices` — Campus announcements published by Admin or Faculty.

## 3. Entity-Relationship Summary

- `users (1) ─── (0..1) teachers` (via `teachers.user_id`, `ON DELETE CASCADE`)
- `users (1) ─── (0..1) students` (via `students.user_id`, `ON DELETE CASCADE`)
- `departments (1) ─── (0..*) teachers` (via `teachers.department_id`, `ON DELETE RESTRICT`)
- `departments (1) ─── (0..*) students` (via `students.department_id`, `ON DELETE RESTRICT`)
- `departments (1) ─── (0..*) courses` (via `courses.department_id`, `ON DELETE RESTRICT`)
- `teachers (1) ─── (0..*) courses` (via `courses.teacher_id`, `ON DELETE SET NULL`)
- `students (1) ─── (0..*) enrollments ─── (1) courses` (`ON DELETE CASCADE`, `UNIQUE(student_id, course_id)`)
- `courses (1) ─── (0..*) timetable` (`ON DELETE CASCADE`)
- `teachers (1) ─── (0..*) timetable` (`ON DELETE CASCADE`)
- `students (1) ─── (0..*) attendance ─── (1) courses` (`ON DELETE CASCADE`, `UNIQUE(student_id, course_id, attendance_date)`)
- `students (1) ─── (0..*) marks ─── (1) courses` (`ON DELETE CASCADE`, `UNIQUE(student_id, course_id)`)
- `users (1) ─── (0..*) notices` (via `notices.published_by`, `ON DELETE CASCADE`)

## 4. Detailed Table Specifications

### 4.1 `users`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `username` | TEXT | NOT NULL, UNIQUE |
| `password_hash` | TEXT | NOT NULL |
| `role` | TEXT | NOT NULL, CHECK (`role IN ('admin', 'faculty', 'student')`) |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### 4.2 `departments`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `name` | TEXT | NOT NULL, UNIQUE |
| `code` | TEXT | NOT NULL, UNIQUE |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### 4.3 `teachers`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `user_id` | INTEGER | NOT NULL, UNIQUE, FK -> `users(id)` ON DELETE CASCADE |
| `employee_id` | TEXT | NOT NULL, UNIQUE |
| `name` | TEXT | NOT NULL |
| `department_id` | INTEGER | NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT |
| `email` | TEXT | NOT NULL, UNIQUE |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### 4.4 `students`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `user_id` | INTEGER | NOT NULL, UNIQUE, FK -> `users(id)` ON DELETE CASCADE |
| `roll_number` | TEXT | NOT NULL, UNIQUE |
| `name` | TEXT | NOT NULL |
| `department_id` | INTEGER | NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT |
| `degree` | TEXT | NOT NULL |
| `semester` | INTEGER | NOT NULL, CHECK (`semester >= 1`) |
| `email` | TEXT | NOT NULL, UNIQUE |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### 4.5 `courses`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `course_code` | TEXT | NOT NULL, UNIQUE |
| `title` | TEXT | NOT NULL |
| `credit_hours` | INTEGER | NOT NULL, CHECK (`credit_hours > 0`) |
| `department_id` | INTEGER | NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT |
| `teacher_id` | INTEGER | NULL, FK -> `teachers(id)` ON DELETE SET NULL |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### 4.6 `enrollments`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `student_id` | INTEGER | NOT NULL, FK -> `students(id)` ON DELETE CASCADE |
| `course_id` | INTEGER | NOT NULL, FK -> `courses(id)` ON DELETE CASCADE |
| `enrolled_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| — | — | UNIQUE (`student_id`, `course_id`) |

### 4.7 `timetable`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `course_id` | INTEGER | NOT NULL, FK -> `courses(id)` ON DELETE CASCADE |
| `teacher_id` | INTEGER | NOT NULL, FK -> `teachers(id)` ON DELETE CASCADE |
| `day_of_week` | TEXT | NOT NULL, CHECK (`day_of_week IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')`) |
| `start_time` | TEXT | NOT NULL |
| `end_time` | TEXT | NOT NULL |
| `classroom` | TEXT | NOT NULL |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### 4.8 `attendance`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `student_id` | INTEGER | NOT NULL, FK -> `students(id)` ON DELETE CASCADE |
| `course_id` | INTEGER | NOT NULL, FK -> `courses(id)` ON DELETE CASCADE |
| `attendance_date` | TEXT | NOT NULL |
| `status` | TEXT | NOT NULL, CHECK (`status IN ('Present', 'Absent')`) |
| `marked_by` | INTEGER | NULL, FK -> `teachers(id)` ON DELETE SET NULL |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| — | — | UNIQUE (`student_id`, `course_id`, `attendance_date`) |

### 4.9 `marks`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `student_id` | INTEGER | NOT NULL, FK -> `students(id)` ON DELETE CASCADE |
| `course_id` | INTEGER | NOT NULL, FK -> `courses(id)` ON DELETE CASCADE |
| `quiz_marks` | REAL | NOT NULL, DEFAULT 0, CHECK (`quiz_marks >= 0 AND quiz_marks <= 15`) |
| `midterm_marks` | REAL | NOT NULL, DEFAULT 0, CHECK (`midterm_marks >= 0 AND midterm_marks <= 35`) |
| `final_marks` | REAL | NOT NULL, DEFAULT 0, CHECK (`final_marks >= 0 AND final_marks <= 50`) |
| `total_marks` | REAL | NOT NULL, DEFAULT 0, CHECK (`total_marks >= 0 AND total_marks <= 100`) |
| `grade` | TEXT | NOT NULL, DEFAULT 'F' |
| `updated_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| — | — | UNIQUE (`student_id`, `course_id`) |

### 4.10 `notices`
| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `title` | TEXT | NOT NULL |
| `description` | TEXT | NOT NULL |
| `published_by` | INTEGER | NOT NULL, FK -> `users(id)` ON DELETE CASCADE |
| `created_at` | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## 5. Planned Indexes (Phase 2)

- `idx_students_department` on `students(department_id)`
- `idx_teachers_department` on `teachers(department_id)`
- `idx_courses_department` on `courses(department_id)`
- `idx_courses_teacher` on `courses(teacher_id)`
- `idx_enrollments_course` on `enrollments(course_id)`
- `idx_attendance_course_date` on `attendance(course_id, attendance_date)`
- `idx_marks_course` on `marks(course_id)`
- `idx_timetable_course` on `timetable(course_id)`
- `idx_timetable_teacher` on `timetable(teacher_id)`

## 6. Demo Credentials (`database/seed.sql`)

| Role | Username | Password | Linked Profile |
|---|---|---|---|
| Admin | `admin` | `admin123` | System Administrator |
| Faculty | `faculty1` | `faculty123` | Dr. Ali Khan (`EMP-101`, CS) |
| Faculty | `faculty2` | `faculty123` | Prof. Sara Ahmed (`EMP-102`, CS) |
| Faculty | `faculty3` | `faculty123` | Dr. Usman Tariq (`EMP-103`, SE) |
| Student | `student1` | `student123` | Ayesha Malik (`BSCS-2024-001`, CS) |
| Student | `student2` | `student123` | Bilal Hassan (`BSCS-2024-002`, CS) |
| Student | `student3` | `student123` | Hira Noor (`BSCS-2024-003`, CS) |
| Student | `student4` | `student123` | Hamza Raza (`BSSE-2024-001`, SE) |
| Student | `student5` | `student123` | Zainab Fatima (`BSSE-2024-002`, SE) |

*(Note: In Phase 2, `seed.sql` uses placeholder hashes. In Phase 3, `bcryptjs` hashes will be generated and stored for these demo passwords.)*

