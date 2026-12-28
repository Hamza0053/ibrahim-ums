const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'database', 'ums.db');
const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
const seedPath = path.join(__dirname, '..', 'database', 'seed.sql');

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

function initializeDatabase() {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql);
    db.pragma('foreign_keys = ON');

    const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    if (userCount === 0 && fs.existsSync(seedPath)) {
        const seedSql = fs.readFileSync(seedPath, 'utf8');
        db.exec(seedSql);
    }

    // Ensure demo users have valid bcryptjs hashes instead of Phase 2 placeholders
    const placeholderAdmin = db
        .prepare("SELECT id, password_hash FROM users WHERE username = 'admin'")
        .get();

    if (placeholderAdmin && placeholderAdmin.password_hash.startsWith('$2a$10$PLACEHOLDER_')) {
        const adminHash = bcrypt.hashSync('admin123', 10);
        const facultyHash = bcrypt.hashSync('faculty123', 10);
        const studentHash = bcrypt.hashSync('student123', 10);

        const updateHash = db.prepare('UPDATE users SET password_hash = ? WHERE role = ?');
        const applyHashes = db.transaction(() => {
            updateHash.run(adminHash, 'admin');
            updateHash.run(facultyHash, 'faculty');
            updateHash.run(studentHash, 'student');
        });
        applyHashes();
    }
}

initializeDatabase();

module.exports = db;
