# Project Overview — University Management System (UMS)

## 1. Purpose

The University Management System (UMS) is a web-based academic management application built for a **BSCS 5th Semester Web Engineering** project. It demonstrates core full-stack concepts including CRUD operations, relational database modeling, session-based authentication, role-based access control (RBAC), and clean frontend/backend integration.

## 2. User Roles

1. **Admin**
   - Manages the overall system: students, teachers, departments, courses, enrollments, timetables, and notices.
   - Creates login accounts for students and teachers (no public registration).
2. **Faculty**
   - Views assigned courses and enrolled students.
   - Marks and updates student attendance.
   - Enters and updates student marks (Quiz, Midterm, Final) with automatic total and grade calculation.
   - Views teaching timetable and publishes/views campus notices.
3. **Student**
   - Views personal profile, enrolled courses, class timetable, attendance records/percentage, marks/grades, and campus notices.
   - Can change their own account password.
   - Strictly restricted to their own academic data.

## 3. Proposed Folder Structure

```text
ums/
├── AGENTS.md                   # Agent guidelines and project rules
├── README.md                   # Final setup and usage guide (Phase 8)
├── .gitignore                  # Ignore node_modules, ums.db, etc.
├── package.json                # Node.js dependencies and scripts
├── server.js                   # Express application entry point
├── config/
│   └── db.js                   # SQLite connection, PRAGMA foreign_keys, schema/seed init
├── database/
│   ├── schema.sql              # SQLite table definitions and indexes
│   ├── seed.sql                # Demo data for testing
│   └── ums.db                  # SQLite database file (generated)
├── middleware/
│   └── auth.js                 # Authentication and role-check middleware
├── routes/
│   ├── auth.js                 # Login, logout, session check, change password
│   ├── admin.js                # Admin CRUD & dashboard stats endpoints
│   ├── faculty.js              # Faculty courses, attendance, marks, timetable endpoints
│   ├── student.js              # Student profile, courses, timetable, attendance, results
│   └── notices.js              # Notice board endpoints
├── utils/
│   └── grading.js              # Total marks and letter grade calculation helper
├── public/
│   ├── index.html              # Login page
│   ├── css/
│   │   └── style.css           # Custom layout styles (sidebar, navbar, cards)
│   ├── js/
│   │   ├── common.js           # Shared API helper, alerts, auth guard, navigation
│   │   ├── login.js            # Login form handler
│   │   ├── admin.js            # Admin dashboard & management logic
│   │   ├── faculty.js          # Faculty portal logic
│   │   └── student.js          # Student portal logic
│   ├── admin/
│   │   └── dashboard.html      # Admin portal (sidebar + views)
│   ├── faculty/
│   │   └── dashboard.html      # Faculty portal (sidebar + views)
│   └── student/
│       └── dashboard.html      # Student portal (sidebar + views)
└── docs/
    ├── PROJECT_OVERVIEW.md
    ├── FEATURES.md
    ├── DATABASE_DESIGN.md
    ├── API_ROUTES.md
    ├── PROJECT_ROADMAP.md
    ├── PROJECT_REPORT.md       # Final report (Phase 8)
    └── TESTING_REPORT.md       # Final test report (Phase 8)
```

## 4. Required Pages & Navigation

### Public Page
- **Login Page (`public/index.html`)**: Username and password login form; redirects authenticated users to their role-specific dashboard.

### Admin Portal (`public/admin/dashboard.html`)
Sidebar navigation items:
1. Dashboard (4 summary cards: Students, Teachers, Departments, Courses)
2. Students (List, Search by name/roll number, Add, Edit, Delete)
3. Teachers (List, Search, Add, Edit, Delete)
4. Departments (List, Add, Edit, Delete)
5. Courses (List, Add, Edit, Delete, Assign Teacher & Department)
6. Enrollments (Enroll student in course, View, Remove)
7. Timetable (Schedule list, Add, Edit, Delete)
8. Notices (Publish, View, Delete)
9. Change Password
10. Logout (in top navbar / sidebar footer)

### Faculty Portal (`public/faculty/dashboard.html`)
Sidebar navigation items:
1. Dashboard (Assigned courses summary)
2. My Courses (Assigned courses & enrolled students list)
3. Attendance (Select course & date, mark Present/Absent, view/edit history)
4. Marks (Select course, enter/update Quiz/Midterm/Final, auto total & grade)
5. Teaching Timetable (Assigned schedule)
6. Notice Board (Publish & View notices)
7. Change Password
8. Logout

### Student Portal (`public/student/dashboard.html`)
Sidebar navigation items:
1. Dashboard (Enrolled courses count, attendance overview, recent notices)
2. My Profile (Personal details)
3. My Courses (Enrolled courses & instructors)
4. My Timetable (Weekly class schedule)
5. My Attendance (Records & attendance percentage)
6. My Results (Quiz, Midterm, Final, Total, Grade)
7. Notice Board (View notices)
8. Change Password
9. Logout

## 5. Dependencies

### Production Dependencies (`package.json`)
- `express` — Web server and routing
- `better-sqlite3` — Synchronous, fast SQLite3 driver for Node.js
- `express-session` — Cookie-based session management
- `bcryptjs` — Password hashing and verification

### Frontend Libraries
- **Bootstrap 5** (CSS + JS Bundle via CDN) — Responsive grid, tables, forms, modals, alerts, navbar.

## 6. Potential Problems & Mitigations

| Potential Problem | Mitigation |
|---|---|
| **Foreign key violations on delete** (e.g., deleting a department that has students/courses) | Use `ON DELETE RESTRICT` on `departments` references, check dependencies in backend, and return a clear `409 Conflict` error message to the UI. |
| **Orphaned user accounts** when deleting a student or teacher | Wrap student/teacher creation and deletion in SQLite transactions (`db.transaction(...)`) so both the profile row and `users` row are created/deleted together. |
| **Duplicate records** (username, roll number, employee ID, course code, enrollment, attendance, marks) | Enforce `UNIQUE` constraints in SQLite and handle `SQLITE_CONSTRAINT_UNIQUE` gracefully with `400`/`409` JSON errors. |
| **Unauthorized data access** (Student viewing another student's marks; Faculty editing unassigned course) | Verify `req.session.user` role and ownership/assignment on every backend route using `req.session.user.id` rather than trusting client-supplied IDs. |
| **Invalid marks exceeding max limits** | Validate `0 <= quiz <= 15`, `0 <= midterm <= 35`, `0 <= final <= 50` on both frontend HTML inputs and backend Express routes. |
| **Session loss or cookie issues in local development** | Configure `express-session` with `httpOnly: true`, `sameSite: 'lax'`, and a clean secret; handle `401 Unauthorized` in `common.js` by redirecting to `/index.html`. |
