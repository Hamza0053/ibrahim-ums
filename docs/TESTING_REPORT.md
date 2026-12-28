# Testing Report — University Management System (UMS)

## 1. Test Environment

- **Runtime:** Node.js + Express.js (`http://localhost:3000`)
- **Database:** SQLite (`better-sqlite3`) with `database/schema.sql` and `database/seed.sql`
- **Method:** Automated HTTP/API integration suite + static asset checks

## 2. 20-Point Verification Checklist Results

| # | Test Area | Result | Notes |
|---|---|---|---|
| 1 | Admin authentication | **PASS** | `admin` / `admin123` login, session cookie issued |
| 2 | Faculty authentication | **PASS** | `faculty1` & `faculty2` login, display names resolved |
| 3 | Student authentication | **PASS** | `student1` login, `password_hash` omitted |
| 4 | Student CRUD | **PASS** | Create with login account, search, update, delete |
| 5 | Teacher CRUD | **PASS** | Create with login account, update, delete |
| 6 | Department CRUD | **PASS** | Create, update, delete |
| 7 | Course CRUD | **PASS** | Create, update teacher/department, delete |
| 8 | Course enrollment | **PASS** | Enroll student, remove enrollment |
| 9 | Timetable management | **PASS** | Create and delete schedule entry |
| 10 | Attendance management | **PASS** | Save/update Present/Absent for assigned course |
| 11 | Marks management | **PASS** | Save Quiz/Midterm/Final marks |
| 12 | Grade calculations | **PASS** | All 9 boundaries (`85->A` down to `49->F`) verified |
| 13 | Student portal | **PASS** | Dashboard, profile, courses, timetable, attendance, results |
| 14 | Faculty portal | **PASS** | Assigned courses and teaching timetable |
| 15 | Notice board | **PASS** | Admin/Faculty publish, Student view, Admin delete |
| 16 | Password changes | **PASS** | Password updated and verified with new login |
| 17 | Role-based access | **PASS** | Cross-role API requests rejected with `403` |
| 18 | Student data privacy | **PASS** | Student endpoints scoped to `req.session.user.id` |
| 19 | Faculty course restrictions | **PASS** | Unassigned course access rejected with `403` |
| 20 | Database constraints | **PASS** | Duplicate enrollment (`409`) and referenced dept delete (`409`) blocked |

**Summary:** 20 / 20 checklist items passed. All 10 frontend HTML/CSS/JS assets returned HTTP `200`.
