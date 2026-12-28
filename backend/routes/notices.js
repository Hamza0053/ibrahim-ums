const express = require('express');
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/notices — All authenticated users
router.get('/', requireAuth, (req, res) => {
    const notices = db.prepare(`
        SELECT n.id, n.title, n.description, n.created_at, u.username AS published_by_username, u.role AS published_by_role
        FROM notices n
        JOIN users u ON n.published_by = u.id
        ORDER BY n.created_at DESC, n.id DESC
    `).all();
    res.json({ notices });
});

// POST /api/notices — Admin and Faculty
router.post('/', requireRole('admin', 'faculty'), (req, res) => {
    const { title, description } = req.body;
    if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required.' });
    }

    const result = db
        .prepare('INSERT INTO notices (title, description, published_by) VALUES (?, ?, ?)')
        .run(String(title).trim(), String(description).trim(), req.session.user.id);

    res.status(201).json({ message: 'Notice published successfully.', id: result.lastInsertRowid });
});

// DELETE /api/notices/:id — Admin only
router.delete('/:id', requireRole('admin'), (req, res) => {
    const result = db.prepare('DELETE FROM notices WHERE id = ?').run(Number(req.params.id));
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Notice not found.' });
    }
    res.json({ message: 'Notice deleted successfully.' });
});

module.exports = router;
