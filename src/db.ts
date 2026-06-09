import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'trackr.db');

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    date_applied TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('Applied', 'Interview Scheduled', 'Rejected', 'Offer Received')),
    email TEXT NOT NULL,
    job_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export default db;
