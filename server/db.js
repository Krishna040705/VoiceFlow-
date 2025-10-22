const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');

const dbFilePath = path.join(__dirname, 'data.sqlite');

let SQL;
let db;
const ready = (async () => {
  // Initialize SQL.js and database
  try {
    SQL = await initSqlJs({
      locateFile: (file) => require.resolve('sql.js/dist/sql-wasm.wasm')
    });
  } catch (e) {
    // Fallback to default init if locateFile resolution fails
    SQL = await initSqlJs();
  }

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    db = new SQL.Database(new Uint8Array(fileBuffer));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login TEXT
    );
  `);

  persist();
})();

function persist() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbFilePath, buffer);
}

async function ensureReady() { await ready; }

async function getUserByEmail(email) {
  await ensureReady();
  const stmt = db.prepare('SELECT id, name, email, password_hash, created_at, last_login FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1;');
  stmt.bind([email]);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return row;
}

async function createUser({ name, email, passwordHash }) {
  await ensureReady();
  const now = new Date().toISOString();
  const stmt = db.prepare('INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?);');
  stmt.run([name, email, passwordHash, now]);
  stmt.free();
  persist();
  return { name, email, created_at: now };
}

async function updateLastLogin(email) {
  await ensureReady();
  const now = new Date().toISOString();
  const stmt = db.prepare('UPDATE users SET last_login = ? WHERE LOWER(email) = LOWER(?);');
  stmt.run([now, email]);
  stmt.free();
  persist();
  return now;
}

module.exports = {
  getUserByEmail,
  createUser,
  updateLastLogin,
};
