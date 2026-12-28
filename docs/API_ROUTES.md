# API Routes Plan — University Management System (UMS)

All API routes return JSON. Protected routes require an active session (`401 Unauthorized` if not logged in) and matching role (`403 Forbidden` if unauthorized).

---

## 1. Authentication Routes (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Authenticate user with `username` & `password`, create session |
| POST | `/api/auth/logout` | Authenticated | Destroy session and clear cookie |
| GET | `/api/auth/me` | Authenticated | Return current logged-in user info (id, username, role, profile) |
| POST | `/api/auth/change-password` | Authenticated | Verify current password and update to new hashed password |

---

## 2. Admin Routes (`/api/admin`) — Role: `admin`

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Get counts of students, teachers, departments, courses |

### Students
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/students` | List all students (supports `?search=` by name or roll number) |
| POST | `/api/admin/students` | Create student + associated `users` login account |
| PUT | `/api/admin/students/:id` | Update student details |
| DELETE | `/api/admin/students/:id` | Delete student + associated `users` account |

### Teachers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/teachers` | List all teachers (supports `?search=` by name or employee ID) |
| POST | `/api/admin/teachers` | Create teacher + associated `users` login account |
| PUT | `/api/admin/teachers/:id` | Update teacher details |
| DELETE | `/api/admin/teachers/:id` | Delete teacher + associated `users` account |

### Departments
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/departments` | List all departments |
| POST | `/api/admin/departments` | Create department |
| PUT | `/api/admin/departments/:id` | Update department |
| DELETE | `/api/admin/departments/:id` | Delete department (fails if referenced by students/teachers/courses) |

### Courses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/courses` | List all courses with department and teacher names |
| POST | `/api/admin/courses` | Create course |
| PUT | `/api/admin/courses/:id` | Update course and teacher/department assignment |
| DELETE | `/api/admin/courses/:id` | Delete course |

### Enrollments
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/enrollments` | List enrollments (supports `?courseId=` or `?studentId=`) |
| POST | `/api/admin/enrollments` | Enroll student in course (rejects duplicates) |
| DELETE | `/api/admin/enrollments/:id` | Remove enrollment |

### Timetable
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/timetable` | List all timetable entries with course & teacher names |
| POST | `/api/admin/timetable` | Create timetable entry |
| PUT | `/api/admin/timetable/:id` | Update timetable entry |
| DELETE | `/api/admin/timetable/:id` | Delete timetable entry |

---

## 3. Faculty Routes (`/api/faculty`) — Role: `faculty`

*(All routes verify that the requested `courseId` is assigned to the logged-in teacher.)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/faculty/courses` | List courses assigned to the logged-in faculty member |
| GET | `/api/faculty/courses/:courseId/students` | List students enrolled in the assigned course |
| GET | `/api/faculty/attendance` | Get attendance history (`?courseId=&date=`) |
| POST | `/api/faculty/attendance` | Save or update attendance records for a course and date |
| GET | `/api/faculty/marks/:courseId` | Get enrolled students and their marks for an assigned course |
| POST | `/api/faculty/marks` | Save or update marks (validates max 15/35/50, computes total & grade) |
| GET | `/api/faculty/timetable` | View teaching timetable for logged-in faculty member |

---

## 4. Student Routes (`/api/student`) — Role: `student`

*(All routes read `req.session.user.id` to return only the logged-in student's data.)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/student/dashboard` | Summary: enrolled courses count, attendance %, recent notices |
| GET | `/api/student/profile` | Logged-in student's personal profile |
| GET | `/api/student/courses` | Enrolled courses with instructor names |
| GET | `/api/student/timetable` | Weekly timetable for enrolled courses |
| GET | `/api/student/attendance` | Attendance records and overall/course-wise percentage |
| GET | `/api/student/results` | Quiz, midterm, final, total marks, and grades for enrolled courses |

---

## 5. Notice Board Routes (`/api/notices`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/notices` | Authenticated (All roles) | View all published notices (newest first) |
| POST | `/api/notices` | `admin`, `faculty` | Publish a new notice |
| DELETE | `/api/notices/:id` | `admin` | Delete a notice |
