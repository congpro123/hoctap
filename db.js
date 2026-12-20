'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const PRESENCE_STALE_MS = 90 * 1000; // 90 seconds
const SCRYPT_KEYLEN = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(String(password), salt, keyBuf.length);
    return keyBuf.length === derived.length && crypto.timingSafeEqual(keyBuf, derived);
  } catch (_) {
    return false;
  }
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function createToken() {
  return crypto.randomBytes(32).toString('hex');
}

function ensureParentDir(filePath) {
  const dir = path.dirname(path.resolve(filePath));
  fs.mkdirSync(dir, { recursive: true });
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role,
    createdAt: row.createdAt,
    lastSeenAt: row.lastSeenAt || row.createdAt
  };
}

function createSqliteAdapter(dbPath) {
  const { DatabaseSync } = require('node:sqlite');
  ensureParentDir(dbPath);
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      passwordHash TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      lastSeenAt TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      tokenHash TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS results (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      examId TEXT NOT NULL,
      examTitle TEXT NOT NULL,
      subject TEXT NOT NULL,
      date TEXT NOT NULL,
      points REAL NOT NULL,
      maxPoints REAL NOT NULL,
      correct INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      reason TEXT,
      timeSpent INTEGER NOT NULL DEFAULT 0,
      timeSpentText TEXT,
      answersJson TEXT NOT NULL DEFAULT '{}',
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_results_user ON results(userId, date DESC);
    CREATE INDEX IF NOT EXISTS idx_results_subject ON results(subject);

    CREATE TABLE IF NOT EXISTS presence (
      sessionId TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      displayName TEXT NOT NULL,
      examId TEXT NOT NULL,
      examTitle TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      startedAt TEXT NOT NULL,
      updatedAt INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  function rowToResult(row) {
    if (!row) return null;
    let answers = {};
    try { answers = JSON.parse(row.answersJson || '{}'); } catch (_) {}
    return {
      id: row.id,
      userId: row.userId,
      examId: row.examId,
      examTitle: row.examTitle,
      subject: row.subject,
      date: row.date,
      points: Number(row.points),
      maxPoints: Number(row.maxPoints),
      correct: Number(row.correct),
      total: Number(row.total),
      reason: row.reason || 'manual',
      timeSpent: Number(row.timeSpent || 0),
      timeSpentText: row.timeSpentText || '',
      answers
    };
  }

  return {
    engine: 'sqlite',
    dbPath,
    close() { db.close(); },

    findUserByUsername(username) {
      return db.prepare('SELECT * FROM users WHERE username = ?').get(String(username).trim().toLowerCase()) || null;
    },
    findUserById(id) {
      return db.prepare('SELECT * FROM users WHERE id = ?').get(String(id)) || null;
    },
    listUsers() {
      return db.prepare('SELECT id, username, name, role, createdAt, lastSeenAt FROM users ORDER BY createdAt ASC').all();
    },
    createUser({ id, username, name, role = 'student', passwordHash, createdAt }) {
      const u = String(username).trim().toLowerCase();
      db.prepare('INSERT INTO users (id, username, name, role, passwordHash, createdAt, lastSeenAt) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, u, name, role === 'admin' ? 'admin' : 'student', passwordHash, createdAt, createdAt);
      return sanitizeUser(this.findUserById(id));
    },
    touchUser(id, isoTime) {
      db.prepare('UPDATE users SET lastSeenAt = ? WHERE id = ?').run(isoTime, String(id));
    },
    updateUserPassword(id, passwordHash) {
      const info = db.prepare('UPDATE users SET passwordHash = ? WHERE id = ?').run(passwordHash, String(id));
      return info.changes > 0;
    },

    createSession({ tokenHash, userId, expiresAt, createdAt }) {
      db.prepare('INSERT INTO sessions (tokenHash, userId, expiresAt, createdAt) VALUES (?, ?, ?, ?)')
        .run(tokenHash, userId, expiresAt, createdAt);
    },
    findSession(tokenHash) {
      const row = db.prepare('SELECT * FROM sessions WHERE tokenHash = ?').get(tokenHash);
      if (!row) return null;
      if (Date.parse(row.expiresAt) <= Date.now()) {
        db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(tokenHash);
        return null;
      }
      return row;
    },
    deleteSession(tokenHash) {
      db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(tokenHash);
    },
    deleteUserSessions(userId) {
      db.prepare('DELETE FROM sessions WHERE userId = ?').run(String(userId));
    },

    findResultById(id) {
      return db.prepare('SELECT * FROM results WHERE id = ?').get(String(id)) || null;
    },
    upsertResult(record) {
      db.prepare(`
        INSERT INTO results (id, userId, examId, examTitle, subject, date, points, maxPoints, correct, total, reason, timeSpent, timeSpentText, answersJson)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          examTitle = excluded.examTitle,
          subject = excluded.subject,
          date = excluded.date,
          points = excluded.points,
          maxPoints = excluded.maxPoints,
          correct = excluded.correct,
          total = excluded.total,
          reason = excluded.reason,
          timeSpent = excluded.timeSpent,
          timeSpentText = excluded.timeSpentText,
          answersJson = excluded.answersJson
        WHERE results.userId = excluded.userId
      `).run(
        record.id, record.userId, record.examId, record.examTitle, record.subject,
        record.date, record.points, record.maxPoints, record.correct, record.total,
        record.reason, record.timeSpent, record.timeSpentText, JSON.stringify(record.answers || {})
      );
      return rowToResult(this.findResultById(record.id));
    },
    listResultsByUser(userId) {
      return db.prepare('SELECT * FROM results WHERE userId = ? ORDER BY date DESC').all(String(userId)).map(rowToResult);
    },
    listAllResults() {
      return db.prepare('SELECT * FROM results ORDER BY date DESC').all().map(rowToResult);
    },

    prunePresence(cutoffMs) {
      db.prepare('DELETE FROM presence WHERE updatedAt < ?').run(cutoffMs);
    },
    upsertPresence(entry) {
      db.prepare(`
        INSERT INTO presence (sessionId, userId, displayName, examId, examTitle, subject, status, startedAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(sessionId) DO UPDATE SET
          displayName = excluded.displayName,
          examId = excluded.examId,
          examTitle = excluded.examTitle,
          subject = excluded.subject,
          status = excluded.status,
          updatedAt = excluded.updatedAt
        WHERE presence.userId = excluded.userId
      `).run(
        entry.sessionId, entry.userId, entry.displayName, entry.examId,
        entry.examTitle, entry.subject, entry.status, entry.startedAt, entry.updatedAt
      );
    },
    findPresenceBySession(sessionId) {
      return db.prepare('SELECT * FROM presence WHERE sessionId = ?').get(String(sessionId)) || null;
    },
    deletePresence(sessionId) {
      const info = db.prepare('DELETE FROM presence WHERE sessionId = ?').run(String(sessionId));
      return info.changes > 0;
    },
    listPresence(cutoffMs) {
      this.prunePresence(cutoffMs);
      return db.prepare('SELECT * FROM presence ORDER BY updatedAt DESC').all();
    }
  };
}

function createJsonAdapter(jsonPath) {
  ensureParentDir(jsonPath);
  let state = { users: [], sessions: [], results: [], presence: [] };
  if (fs.existsSync(jsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      state = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        results: Array.isArray(parsed.results) ? parsed.results : [],
        presence: Array.isArray(parsed.presence) ? parsed.presence : []
      };
    } catch (_) {}
  }

  function flush() {
    ensureParentDir(jsonPath);
    const tmp = `${jsonPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmp, jsonPath);
  }

  return {
    engine: 'json',
    dbPath: jsonPath,
    close() { flush(); },

    findUserByUsername(username) {
      const u = String(username).trim().toLowerCase();
      return state.users.find(x => x.username === u) || null;
    },
    findUserById(id) {
      return state.users.find(x => x.id === String(id)) || null;
    },
    listUsers() {
      return state.users.map(sanitizeUser);
    },
    createUser({ id, username, name, role = 'student', passwordHash, createdAt }) {
      const user = {
        id,
        username: String(username).trim().toLowerCase(),
        name,
        role: role === 'admin' ? 'admin' : 'student',
        passwordHash,
        createdAt,
        lastSeenAt: createdAt
      };
      state.users.push(user);
      flush();
      return sanitizeUser(user);
    },
    touchUser(id, isoTime) {
      const u = this.findUserById(id);
      if (u) { u.lastSeenAt = isoTime; flush(); }
    },
    updateUserPassword(id, passwordHash) {
      const u = this.findUserById(id);
      if (!u) return false;
      u.passwordHash = passwordHash;
      flush();
      return true;
    },

    createSession(session) {
      state.sessions.push({ ...session });
      flush();
    },
    findSession(tokenHash) {
      const s = state.sessions.find(x => x.tokenHash === tokenHash);
      if (!s) return null;
      if (Date.parse(s.expiresAt) <= Date.now()) {
        this.deleteSession(tokenHash);
        return null;
      }
      return s;
    },
    deleteSession(tokenHash) {
      const len = state.sessions.length;
      state.sessions = state.sessions.filter(x => x.tokenHash !== tokenHash);
      if (state.sessions.length !== len) flush();
    },
    deleteUserSessions(userId) {
      const len = state.sessions.length;
      state.sessions = state.sessions.filter(x => x.userId !== String(userId));
      if (state.sessions.length !== len) flush();
    },

    findResultById(id) {
      return state.results.find(x => x.id === String(id)) || null;
    },
    upsertResult(record) {
      const idx = state.results.findIndex(x => x.id === record.id);
      if (idx >= 0) {
        if (state.results[idx].userId !== record.userId) return null;
        state.results[idx] = { ...record, answers: { ...(record.answers || {}) } };
      } else {
        state.results.push({ ...record, answers: { ...(record.answers || {}) } });
      }
      flush();
      return state.results.find(x => x.id === record.id) || null;
    },
    listResultsByUser(userId) {
      return state.results
        .filter(x => x.userId === String(userId))
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    },
    listAllResults() {
      return [...state.results].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    },

    prunePresence(cutoffMs) {
      const len = state.presence.length;
      state.presence = state.presence.filter(x => Number(x.updatedAt) >= cutoffMs);
      if (state.presence.length !== len) flush();
    },
    upsertPresence(entry) {
      const idx = state.presence.findIndex(x => x.sessionId === entry.sessionId);
      if (idx >= 0) {
        if (state.presence[idx].userId !== entry.userId) return;
        state.presence[idx] = { ...state.presence[idx], ...entry };
      } else {
        state.presence.push({ ...entry });
      }
      flush();
    },
    findPresenceBySession(sessionId) {
      return state.presence.find(x => x.sessionId === String(sessionId)) || null;
    },
    deletePresence(sessionId) {
      const len = state.presence.length;
      state.presence = state.presence.filter(x => x.sessionId !== String(sessionId));
      if (state.presence.length !== len) { flush(); return true; }
      return false;
    },
    listPresence(cutoffMs) {
      this.prunePresence(cutoffMs);
      return [...state.presence].sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt));
    }
  };
}

function createDatabase(options = {}) {
  const dbPath = options.dbPath || process.env.DB_PATH || path.join(__dirname, 'data', 'hoctap.db');
  const jsonFallbackPath = options.jsonPath || dbPath.replace(/\.db$/i, '') + '.json';

  let adapter;
  if (options.forceJson) {
    adapter = createJsonAdapter(jsonFallbackPath);
  } else {
    try {
      adapter = createSqliteAdapter(dbPath);
    } catch (err) {
      console.warn('[db] node:sqlite unavailable, falling back to atomic JSON:', err.message);
      adapter = createJsonAdapter(jsonFallbackPath);
    }
  }

  // Safe admin bootstrap purely from environment variables (never hardcoded!)
  const adminUsername = String(options.adminUsername ?? process.env.ADMIN_USERNAME ?? '').trim().toLowerCase();
  const adminPassword = String(options.adminPassword ?? process.env.ADMIN_PASSWORD ?? '');
  if (adminUsername && adminPassword) {
    const existing = adapter.findUserByUsername(adminUsername);
    if (!existing) {
      adapter.createUser({
        id: 'u-admin-' + crypto.randomBytes(4).toString('hex'),
        username: adminUsername,
        name: process.env.ADMIN_NAME || 'Quản trị viên (Admin)',
        role: 'admin',
        passwordHash: hashPassword(adminPassword),
        createdAt: new Date().toISOString()
      });
      console.log(`[db] Bootstrapped admin account '${adminUsername}' (${adapter.engine}).`);
    }
  }

  return {
    ...adapter,
    SESSION_TTL_MS,
    PRESENCE_STALE_MS,
    hashPassword,
    verifyPassword,
    hashToken,
    createToken,
    sanitizeUser
  };
}

module.exports = {
  createDatabase,
  hashPassword,
  verifyPassword,
  hashToken,
  createToken,
  sanitizeUser,
  SESSION_TTL_MS,
  PRESENCE_STALE_MS
};
