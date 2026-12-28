# Functional Requirements — University Management System (UMS)

## 1. Authentication & Security (All Roles)

- Login with `username` and `password`.
- No public self-registration; Admin creates Student and Teacher accounts.
- Passwords hashed with `bcryptjs` before storing in SQLite.
- Cookie-based sessions managed by `express-session` (persists across browser refresh).
- Logout destroys the server session and clears the session cookie.
- Change Password allows any authenticated user to update their password after verifying their current password.
- Role-based route protection on all backend APIs and frontend portals.

---

## 2. Admin Features

### 2.1 Dashboard
- Display summary counts:
  - Total Students
  - Total Teachers
  - Total Departments
  - Total Courses

### 2.2 Student Management
- Add a new student with: Roll Number, Name, Department, Degree, Semester, Email, plus login Username and Password.
- View all students with readable department names.
- Search students by Name or Roll Number.
- Edit student details.
- Delete student (and associated user account).

### 2.3 Teacher Management
- Add a new teacher with: Employee ID, Name, Department, Email, plus login Username and Password.
- View all teachers with readable department names.
- Search teachers by Name or Employee ID.
- Edit teacher details.
- Delete teacher (and associated user account).

### 2.4 Department Management
- Add department (Name, Code).
- View all departments.
- Edit department.
- Delete department (blocked if students, teachers, or courses are still linked to it).

### 2.5 Course Management
- Add course: Course Code, Title, Credit Hours, Department, Assigned Teacher.
- View all courses with readable Department and Teacher names.
- Edit course details and teacher assignment.
- Delete course.

### 2.6 Course Enrollment
- Select a student and a course to enroll.
- View enrolled students (filterable by course or student).
- Remove an enrollment.
- Prevent duplicate student-course enrollments.

### 2.7 Timetable Management
- Create schedule entries: Course, Teacher, Day of Week, Start Time, End Time, Classroom.
- View, edit, and delete timetable entries.

### 2.8 Notice Management
- Publish notices (Title, Description).
- View all notices.
- Delete notices.

---

## 3. Faculty Features

### 3.1 Faculty Dashboard
- Display courses assigned to the logged-in faculty member.

### 3.2 My Courses
- View only assigned courses.
- View list of students enrolled in each assigned course.

### 3.3 Attendance Management
- Select an assigned course and attendance date.
- Display enrolled students for that course.
- Mark each student as `Present` or `Absent`.
- Save attendance records.
- View attendance history by course/date.
- Edit previously saved attendance records.

### 3.4 Marks Management
- Select an assigned course.
- View enrolled students.
- Enter or update marks:
  - Quiz (0–15)
  - Midterm (0–35)
  - Final (0–50)
- Automatically calculate Total Marks (`Quiz + Midterm + Final`, max 100).
- Automatically assign Grade using the predefined grading scale:
  - 85–100: A
  - 80–84: A-
  - 75–79: B+
  - 70–74: B
  - 65–69: B-
  - 60–64: C+
  - 55–59: C
  - 50–54: D
  - Below 50: F

### 3.5 Teaching Timetable
- View weekly teaching schedule for courses assigned to the logged-in faculty member.

### 3.6 Notice Board
- Publish notices (Title, Description).
- View all published notices.

---

## 4. Student Features

*Note: Students can only view their own academic information.*

### 4.1 Student Dashboard
- Overview of enrolled courses count, overall attendance summary, and recent notices.

### 4.2 My Profile
- View personal information (Roll Number, Name, Department, Degree, Semester, Email, Username).

### 4.3 My Courses
- View enrolled courses and their assigned instructors.

### 4.4 My Timetable
- View weekly class schedule for enrolled courses.

### 4.5 My Attendance
- View attendance records per course/date.
- View calculated attendance percentage.

### 4.6 My Results
- View Quiz, Midterm, Final, Total Marks, and Grade for enrolled courses.

### 4.7 Notice Board
- View all published notices.

### 4.8 Change Password
- Update account password.
