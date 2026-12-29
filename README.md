# University Management System (UMS)

A simple, functional, beginner-friendly web-based University Management System built for a **BSCS 5th Semester Web Engineering** project.

## 1. Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6), Bootstrap 5
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`better-sqlite3`)
- **Authentication:** `express-session`, `bcryptjs`

## 2. Main Features

### Admin
- Dashboard with total students, teachers, departments, and courses
- Student & Teacher management (CRUD, search, automatic login account creation)
- Department management (CRUD with referential integrity protection)
- Course management (CRUD, department and teacher assignment)
- Course enrollment (enroll, view, remove, duplicate prevention)
- Notice management (publish, view, delete)
- Change password

### Faculty
- Dashboard displaying assigned courses
- View assigned courses and enrolled students
- Attendance management (mark Present/Absent, view history, edit records)
- Marks management (Quiz max 15, Midterm max 35, Final max 50, automatic total & grade calculation)
- Notice board (publish and view notices)
- Change password

### Student
- Dashboard (enrolled courses count, overall attendance percentage, recent notices)
- My Profile, My Courses, My Attendance (records + percentage), My Results (Quiz, Midterm, Final, Total, Grade)
- Notice Board (view notices)
- Change password

## 3. Setup Guide (From GitHub to Running)

### Prerequisites
- **Node.js** (v18 or higher recommended) — [nodejs.org](https://nodejs.org/)
- **Git** (optional, if cloning via terminal) — [git-scm.com](https://git-scm.com/)

### Step-by-Step Instructions

1. **Download or clone the repository from GitHub:**
   - **Option A — Using Git:**
     ```bash
     git clone <your-github-repo-url>
     cd ums
     ```
   - **Option B — Download ZIP:**
     1. On GitHub, click **Code → Download ZIP**.
     2. Extract the ZIP folder and open a terminal inside the extracted `ums` directory.

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Start the application:**
   ```bash
   npm start
   ```
   On first startup, `backend/config/db.js` automatically creates `backend/database/ums.db`, enables `PRAGMA foreign_keys = ON`, runs `backend/database/schema.sql`, and seeds sample data from `backend/database/seed.sql`.

4. **Open in your browser:**
   Go to `http://localhost:3000` and sign in using the demo credentials below.

> **Resetting the Database:** To reset all data back to the initial demo state, stop the server, delete `backend/database/ums.db`, and run `npm start` again.

## 4. Demo Login Credentials

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Faculty | `faculty1` | `faculty123` |
| Faculty | `faculty2` | `faculty123` |
| Faculty | `faculty3` | `faculty123` |
| Student | `student1` | `student123` |
| Student | `student2` | `student123` |
| Student | `student3` | `student123` |
| Student | `student4` | `student123` |
| Student | `student5` | `student123` |

## 5. Project Folder Structure

```text
ums/
├── AGENTS.md
├── README.md
├── package.json
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── database/
│   │   ├── schema.sql
│   │   ├── seed.sql
│   │   └── ums.db
│   ├── middleware/auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── faculty.js
│   │   ├── student.js
│   │   └── notices.js
│   └── utils/grading.js
├── frontend/
│   ├── index.html
│   ├── css/
│   │   ├── main.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── dashboard.css
│   │   ├── forms.css
│   │   └── tables.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── sidebar.js
│   │   ├── header.js
│   │   ├── ui.js
│   │   ├── login.js
│   │   ├── change-password.js
│   │   ├── admin/
│   │   ├── faculty/
│   │   └── student/
│   └── pages/
│       ├── change-password.html
│       ├── admin/
│       ├── faculty/
│       └── student/
└── docs/
```
