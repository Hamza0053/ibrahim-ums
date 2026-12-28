const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const cleanUsername = String(username).trim();
    const user = db
        .prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?')
        .get(cleanUsername);

    if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
        return res.status(401).json({ error: 'Invalid username or password.' });
    }

    req.session.user = {
        id: user.id,
        username: user.username,
        role: user.role,
    };

    return res.json({
        message: 'Login successful.',
        user: req.session.user,
    });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    if (!req.session) {
        return res.json({ message: 'Logged out.' });
    }
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to log out.' });
        }
        res.clearCookie('connect.sid');
        return res.json({ message: 'Logged out successfully.' });
    });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
    const { id, role } = req.session.user;
    const user = db
        .prepare('SELECT id, username, role, created_at FROM users WHERE id = ?')
        .get(id);

    if (!user) {
        return res.status(401).json({ error: 'User session is no longer valid.' });
    }

    let displayName = user.username;
    if (role === 'faculty') {
        const teacher = db.prepare('SELECT name FROM teachers WHERE user_id = ?').get(id);
        if (teacher) displayName = teacher.name;
    } else if (role === 'student') {
        const student = db.prepare('SELECT name FROM students WHERE user_id = ?').get(id);
        if (student) displayName = student.name;
    } else if (role === 'admin') {
        displayName = 'Administrator';
    }

    return res.json({
        user: {
            id: user.id,
            username: user.username,
            role: user.role,
            displayName,
        },
    });
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current password and new password are required.' });
    }

    if (String(newPassword).length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    const user = db
        .prepare('SELECT id, password_hash FROM users WHERE id = ?')
        .get(req.session.user.id);

    if (!user) {
        return res.status(404).json({ error: 'User not found.' });
    }

    if (!bcrypt.compareSync(String(currentPassword), user.password_hash)) {
        return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const newHash = bcrypt.hashSync(String(newPassword), 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);

    return res.json({ message: 'Password updated successfully.' });
});

module.exports = router;
