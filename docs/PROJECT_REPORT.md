# Project Report — University Management System (UMS)

## 1. Introduction

The University Management System (UMS) was developed as a BSCS 5th Semester Web Engineering project to demonstrate full-stack web development using Node.js, Express.js, SQLite (`better-sqlite3`), and Bootstrap 5.

## 2. System Architecture

- **Client Layer (`public/`):** Responsive Bootstrap 5 interface with Vanilla ES6 JavaScript communicating via `fetch` JSON APIs.
- **Server Layer (`server.js`, `routes/`, `middleware/`):** Express.js REST API enforcing session authentication (`express-session`) and role-based access control (`requireAuth`, `requireRole`).
- **Data Layer (`config/db.js`, `database/schema.sql`):** Relational SQLite database with 10 normalized tables, foreign key enforcement (`PRAGMA foreign_keys = ON`), `UNIQUE` constraints, and `CHECK` constraints.

## 3. Security & Data Integrity

- **Password Hashing:** All passwords are hashed with `bcryptjs` (salt rounds = 10); `password_hash` is never returned in API responses.
- **SQL Injection Prevention:** All queries use parameterized `?` placeholders via `better-sqlite3`.
- **Access Control:**
  - Admin routes require `role === 'admin'`.
  - Faculty routes require `role === 'faculty'` and verify `courses.teacher_id` matches the logged-in teacher.
  - Student routes require `role === 'student'` and filter strictly by `req.session.user.id`.

## 4. Grading System

Total Marks = Quiz (0–15) + Midterm (0–35) + Final (0–50) = 100.

| Marks | Grade |
|---|---|
| 85–100 | A |
| 80–84 | A- |
| 75–79 | B+ |
| 70–74 | B |
| 65–69 | B- |
| 60–64 | C+ |
| 55–59 | C |
| 50–54 | D |
| Below 50 | F |

## 5. Conclusion

All 8 development phases were completed sequentially, tested after each phase, and verified against the functional and security requirements.
