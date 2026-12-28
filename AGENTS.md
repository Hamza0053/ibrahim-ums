# AGENTS.md — University Management System (UMS)

This file provides project rules, conventions, and workflow instructions for AI coding agents working on this repository.

## 1. Project Identity

- **Project Name:** University Management System (UMS)
- **Context:** BSCS 5th Semester Web Engineering Project
- **Goal:** A simple, functional, beginner-friendly web application demonstrating CRUD operations, relational database design, authentication, role-based access control, and frontend-backend integration.

## 2. Approved Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6), Bootstrap 5
- **Backend:** Node.js, Express.js
- **Database:** SQLite with `better-sqlite3`
- **Authentication:** `express-session`, `bcryptjs`
- **Version Control:** Git, GitHub

### Prohibited Technologies
Do NOT introduce React, Next.js, TypeScript, Prisma, MongoDB, PostgreSQL, Tailwind CSS, microservices, ORMs, or unnecessary third-party libraries.

## 3. Core Rules

1. Read `AGENTS.md` and relevant `docs/` files before making changes.
2. Follow the phased development plan in `docs/PROJECT_ROADMAP.md` strictly in order.
3. Do not start the next major phase without explicit user approval.
4. Keep code simple, readable, and beginner-friendly. Avoid over-engineering.
5. Use parameterized SQL queries (`?` placeholders) via `better-sqlite3` for all database operations.
6. Enable SQLite foreign keys (`PRAGMA foreign_keys = ON;`) on every database connection.
7. Validate all important inputs on the backend and return clear HTTP status codes and JSON messages.
8. Never expose `password_hash` or sensitive fields in API responses.
9. Enforce authentication and role-based access control on every protected backend route.
10. Students may only access their own records; Faculty may only manage courses assigned to them.
11. Do not silently change the database schema; update `docs/DATABASE_DESIGN.md` if any schema change is approved.
12. Test every feature after implementation and fix errors before proceeding.
13. Do not introduce features outside the approved scope in `docs/FEATURES.md`.
14. Do not push to GitHub without user permission.

## 4. Grading Scale Reference

- Total Marks = Quiz (max 15) + Midterm (max 35) + Final (max 50) = 100
- `85–100`: A
- `80–84`: A-
- `75–79`: B+
- `70–74`: B
- `65–69`: B-
- `60–64`: C+
- `55–59`: C
- `50–54`: D
- `Below 50`: F

## 5. Documentation Map

- `docs/PROJECT_OVERVIEW.md` — Project scope, roles, folder structure, dependencies, and risks.
- `docs/FEATURES.md` — Detailed functional requirements by role.
- `docs/DATABASE_DESIGN.md` — SQLite tables, columns, constraints, and ER relationships.
- `docs/API_ROUTES.md` — Planned REST API endpoints and access rules.
- `docs/PROJECT_ROADMAP.md` — Phase-by-phase implementation plan and status.
