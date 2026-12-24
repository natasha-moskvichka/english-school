import express from 'express';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = process.env.DATA_DIR || __dirname;
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'data.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS records (
    table_name TEXT NOT NULL,
    id TEXT NOT NULL,
    data TEXT NOT NULL,
    PRIMARY KEY (table_name, id)
  );
`);

const demoUsers = [
    {
        id: 'admin-1',
        name: 'Администратор',
        email: 'admin@test.com',
        password: '123',
        role: 'admin',
    },
    {
        id: 'teacher-1',
        name: 'Екатерина',
        email: 'teacher@test.com',
        password: '123',
        role: 'teacher',
    },
    {
        id: 'student-1',
        name: 'Олеся Иванова',
        email: 'student@test.com',
        password: '123',
        role: 'student',
        level: 'B1',
        defaultLessonTypeId: 'General',
        teacherId: 'teacher-1',
        remainderLessons: 6,
        countLessons: 0,
    },

];

const usersCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM records WHERE table_name = 'users'")
    .get().cnt;

if (usersCount === 0) {
    const insertUser = db.prepare(
        'INSERT INTO records (table_name, id, data) VALUES (?, ?, ?)'
    );
    for (const user of demoUsers) {
        insertUser.run('users', user.id, JSON.stringify(user));
    }
}

const lessonsCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM records WHERE table_name = 'lessons'")
    .get().cnt;

const demoLessonsPath = path.join(__dirname, 'demo-lessons.json');
if (lessonsCount === 0 && fs.existsSync(demoLessonsPath)) {
    const demoLessons = JSON.parse(fs.readFileSync(demoLessonsPath, 'utf-8'));
    const insertLesson = db.prepare(
        'INSERT INTO records (table_name, id, data) VALUES (?, ?, ?)'
    );
    for (const lesson of demoLessons) {
        insertLesson.run('lessons', String(lesson.id), JSON.stringify(lesson));
    }
}

app.use(express.json({ limit: '5mb' }));

function matchesOr(row, expr) {
    return expr.split(',').some((part) => {
        const [field, op, ...rest] = part.trim().split('.');
        const val = rest.join('.');
        if (op === 'eq') return String(row[field]) === val;
        if (op === 'neq') return String(row[field]) !== val;
        return false;
    });
}

function applyFilters(rows, filters = []) {
    return rows.filter((row) =>
        filters.every(({ type, field, value }) => {
            if (type === 'eq') return String(row[field]) === String(value);
            if (type === 'neq') return String(row[field]) !== String(value);
            if (type === 'in') return Array.isArray(value) && value.map(String).includes(String(row[field]));
            if (type === 'or') return matchesOr(row, String(value));
            return true;
        })
    );
}

function pickColumns(row, select) {
    if (!select || select.trim() === '*') return row;
    const cols = select.split(',').map((c) => c.trim()).filter(Boolean);
    const out = {};
    for (const col of cols) {
        if (col in row) out[col] = row[col];
    }
    return out;
}

app.post('/api/query', (req, res) => {
    try {
        const { table, action = 'select', select = '*', filters = [], payload, options = {} } = req.body;
        if (!table || typeof table !== 'string') {
            return res.status(400).json({ data: null, error: { message: 'Не указана таблица' } });
        }

        const loadAll = () =>
            db
                .prepare('SELECT data FROM records WHERE table_name = ?')
                .all(table)
                .map((r) => JSON.parse(r.data));

        if (action === 'select') {
            const matched = applyFilters(loadAll(), filters);
            const count = options.count === 'exact' ? matched.length : null;
            const data = options.head ? null : matched.map((row) => pickColumns(row, select));
            return res.json({ data, count, error: null });
        }

        if (action === 'insert') {
            const items = Array.isArray(payload) ? payload : [payload];
            const stmt = db.prepare('INSERT OR REPLACE INTO records (table_name, id, data) VALUES (?, ?, ?)');
            const saved = items.map((item) => {
                const record = { ...item, id: item.id ?? crypto.randomUUID() };
                stmt.run(table, String(record.id), JSON.stringify(record));
                return record;
            });
            return res.json({ data: Array.isArray(payload) ? saved : saved[0], error: null });
        }

        if (action === 'update') {
            const matched = applyFilters(loadAll(), filters);
            const stmt = db.prepare('UPDATE records SET data = ? WHERE table_name = ? AND id = ?');
            const updated = matched.map((row) => {
                const next = { ...row, ...payload, id: row.id };
                stmt.run(JSON.stringify(next), table, String(row.id));
                return next;
            });
            return res.json({ data: updated, error: null });
        }

        if (action === 'delete') {
            const matched = applyFilters(loadAll(), filters);
            const stmt = db.prepare('DELETE FROM records WHERE table_name = ? AND id = ?');
            for (const row of matched) {
                stmt.run(table, String(row.id));
            }
            return res.json({ data: matched, error: null });
        }

        return res.status(400).json({ data: null, error: { message: `Неизвестное действие: ${action}` } });
    } catch (err) {
        return res.status(500).json({ data: null, error: { message: err.message } });
    }
});

const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));
app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
