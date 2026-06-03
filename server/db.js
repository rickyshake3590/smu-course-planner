const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'planner.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ---- Schema ----
db.exec(`
  CREATE TABLE IF NOT EXISTS plan_state (
    module_id  TEXT PRIMARY KEY,
    semester   TEXT,
    completed  INTEGER DEFAULT 0,
    grade      TEXT
  );

  CREATE TABLE IF NOT EXISTS slot_selections (
    slot_id   TEXT PRIMARY KEY,
    option_id TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS slot_state (
    option_id TEXT PRIMARY KEY,
    semester  TEXT,
    completed INTEGER DEFAULT 0,
    grade     TEXT
  );

  CREATE TABLE IF NOT EXISTS custom_modules (
    id         TEXT PRIMARY KEY,
    code       TEXT NOT NULL,
    name       TEXT NOT NULL,
    cu         REAL DEFAULT 1,
    basket     TEXT DEFAULT 'free-elective',
    track      TEXT,
    note       TEXT,
    created_at TEXT
  );
`);

module.exports = db;
