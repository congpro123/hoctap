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

function createPostgresAdapter(databaseUrl) {
  const { Pool } = require('pg');
  const isLocal = /^postgres(ql)?:\/\/([^@]+@)?(localhost|127\.0\.0\.1)(:\d+)?\//i.test(databaseUrl);
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 10
  });

  function rowToResult(row) {
    if (!row) return null;
    let answers = {};
    try { answers = JSON.parse(row.answersjson || row.answersJson || '{}'); } catch (_) {}
    return {
      id: row.id,
      userId: row.userid ?? row.userId,
      examId: row.examid ?? row.examId,
      examTitle: row.examtitle ?? row.examTitle,
      subject: row.subject,
      date: row.date,
      points: Number(row.points),
      maxPoints: Number(row.maxpoints ?? row.maxPoints),
      correct: Number(row.correct),
      total: Number(row.total),
      reason: row.reason || 'manual',
      timeSpent: Number(row.timespent ?? row.timeSpent ?? 0),
      timeSpentText: row.timespenttext ?? row.timeSpentText ?? '',
      answers
    };
  }

  function normUser(row) {
    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      name: row.name,
      role: row.role,
      passwordHash: row.passwordhash ?? row.passwordHash,
      createdAt: row.createdat ?? row.createdAt,
      lastSeenAt: row.lastseenat ?? row.lastSeenAt ?? row.createdat ?? row.createdAt
    };
  }

  function normPresence(row) {
    if (!row) return null;
    return {
      sessionId: row.sessionid ?? row.sessionId,
      userId: row.userid ?? row.userId,
      displayName: row.displayname ?? row.displayName,
      examId: row.examid ?? row.examId,
      examTitle: row.examtitle ?? row.examTitle,
      subject: row.subject,
      status: row.status,
      startedAt: row.startedat ?? row.startedAt,
      updatedAt: Number(row.updatedat ?? row.updatedAt)
    };
  }

  const readyPromise = pool.query(`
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
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS results (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      examId TEXT NOT NULL,
      examTitle TEXT NOT NULL,
      subject TEXT NOT NULL,
      date TEXT NOT NULL,
      points DOUBLE PRECISION NOT NULL,
      maxPoints DOUBLE PRECISION NOT NULL,
      correct INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      reason TEXT,
      timeSpent INTEGER NOT NULL DEFAULT 0,
      timeSpentText TEXT,
      answersJson TEXT NOT NULL DEFAULT '{}'
    );
    CREATE INDEX IF NOT EXISTS idx_results_user ON results(userId, date DESC);
    CREATE INDEX IF NOT EXISTS idx_results_subject ON results(subject);
    CREATE TABLE IF NOT EXISTS presence (
      sessionId TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      displayName TEXT NOT NULL,
      examId TEXT NOT NULL,
      examTitle TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      startedAt TEXT NOT NULL,
      updatedAt BIGINT NOT NULL
    );
  `).catch(err => {
    console.error('[db] Postgres schema init error:', err.message);
    throw err;
  });

  return {
    engine: 'postgres',
    dbPath: databaseUrl.replace(/:[^:@]+@/, ':***@'),
    ready: readyPromise,
    async close() { await pool.end(); },

    async findUserByUsername(username) {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [String(username).trim().toLowerCase()]);
      return normUser(rows[0]);
    },
    async findUserById(id) {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [String(id)]);
      return normUser(rows[0]);
    },
    async listUsers() {
      await readyPromise;
      const { rows } = await pool.query('SELECT id, username, name, role, createdAt, lastSeenAt FROM users ORDER BY createdAt ASC');
      return rows.map(r => sanitizeUser(normUser(r)));
    },
    async createUser({ id, username, name, role = 'student', passwordHash, createdAt }) {
      await readyPromise;
      const u = String(username).trim().toLowerCase();
      await pool.query(
        'INSERT INTO users (id, username, name, role, passwordHash, createdAt, lastSeenAt) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [id, u, name, role === 'admin' ? 'admin' : 'student', passwordHash, createdAt, createdAt]
      );
      return sanitizeUser(await this.findUserById(id));
    },
    async touchUser(id, isoTime) {
      await readyPromise;
      await pool.query('UPDATE users SET lastSeenAt = $1 WHERE id = $2', [isoTime, String(id)]);
    },
    async updateUserPassword(id, passwordHash) {
      await readyPromise;
      const { rowCount } = await pool.query('UPDATE users SET passwordHash = $1 WHERE id = $2', [passwordHash, String(id)]);
      return rowCount > 0;
    },

    async createSession({ tokenHash, userId, expiresAt, createdAt }) {
      await readyPromise;
      await pool.query(
        'INSERT INTO sessions (tokenHash, userId, expiresAt, createdAt) VALUES ($1,$2,$3,$4)',
        [tokenHash, userId, expiresAt, createdAt]
      );
    },
    async findSession(tokenHash) {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM sessions WHERE tokenHash = $1', [tokenHash]);
      if (!rows[0]) return null;
      const s = {
        tokenHash: rows[0].tokenhash ?? rows[0].tokenHash,
        userId: rows[0].userid ?? rows[0].userId,
        expiresAt: rows[0].expiresat ?? rows[0].expiresAt,
        createdAt: rows[0].createdat ?? rows[0].createdAt
      };
      if (Date.parse(s.expiresAt) <= Date.now()) {
        await pool.query('DELETE FROM sessions WHERE tokenHash = $1', [tokenHash]);
        return null;
      }
      return s;
    },
    async deleteSession(tokenHash) {
      await readyPromise;
      await pool.query('DELETE FROM sessions WHERE tokenHash = $1', [tokenHash]);
    },
    async deleteUserSessions(userId) {
      await readyPromise;
      await pool.query('DELETE FROM sessions WHERE userId = $1', [String(userId)]);
    },

    async findResultById(id) {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM results WHERE id = $1', [String(id)]);
      return rowToResult(rows[0]);
    },
    async upsertResult(record) {
      await readyPromise;
      await pool.query(`
        INSERT INTO results (id, userId, examId, examTitle, subject, date, points, maxPoints, correct, total, reason, timeSpent, timeSpentText, answersJson)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        ON CONFLICT(id) DO UPDATE SET
          examTitle = EXCLUDED.examTitle,
          subject = EXCLUDED.subject,
          date = EXCLUDED.date,
          points = EXCLUDED.points,
          maxPoints = EXCLUDED.maxPoints,
          correct = EXCLUDED.correct,
          total = EXCLUDED.total,
          reason = EXCLUDED.reason,
          timeSpent = EXCLUDED.timeSpent,
          timeSpentText = EXCLUDED.timeSpentText,
          answersJson = EXCLUDED.answersJson
        WHERE results.userId = EXCLUDED.userId
      `, [
        record.id, record.userId, record.examId, record.examTitle, record.subject,
        record.date, record.points, record.maxPoints, record.correct, record.total,
        record.reason, record.timeSpent, record.timeSpentText, JSON.stringify(record.answers || {})
      ]);
      return this.findResultById(record.id);
    },
    async listResultsByUser(userId) {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM results WHERE userId = $1 ORDER BY date DESC', [String(userId)]);
      return rows.map(rowToResult);
    },
    async listAllResults() {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM results ORDER BY date DESC');
      return rows.map(rowToResult);
    },

    async prunePresence(cutoffMs) {
      await readyPromise;
      await pool.query('DELETE FROM presence WHERE updatedAt < $1', [cutoffMs]);
    },
    async upsertPresence(entry) {
      await readyPromise;
      await pool.query(`
        INSERT INTO presence (sessionId, userId, displayName, examId, examTitle, subject, status, startedAt, updatedAt)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT(sessionId) DO UPDATE SET
          displayName = EXCLUDED.displayName,
          examId = EXCLUDED.examId,
          examTitle = EXCLUDED.examTitle,
          subject = EXCLUDED.subject,
          status = EXCLUDED.status,
          updatedAt = EXCLUDED.updatedAt
        WHERE presence.userId = EXCLUDED.userId
      `, [
        entry.sessionId, entry.userId, entry.displayName, entry.examId,
        entry.examTitle, entry.subject, entry.status, entry.startedAt, entry.updatedAt
      ]);
    },
    async findPresenceBySession(sessionId) {
      await readyPromise;
      const { rows } = await pool.query('SELECT * FROM presence WHERE sessionId = $1', [String(sessionId)]);
      return normPresence(rows[0]);
    },
    async deletePresence(sessionId) {
      await readyPromise;
      const { rowCount } = await pool.query('DELETE FROM presence WHERE sessionId = $1', [String(sessionId)]);
      return rowCount > 0;
    },
    async listPresence(cutoffMs) {
      await this.prunePresence(cutoffMs);
      const { rows } = await pool.query('SELECT * FROM presence ORDER BY updatedAt DESC');
      return rows.map(normPresence);
    }
  };
}

function createDatabase(options = {}) {
  const databaseUrl = String(options.databaseUrl ?? process.env.DATABASE_URL ?? '').trim();
  const dbPath = options.dbPath || process.env.DB_PATH || path.join(__dirname, 'data', 'hoctap.db');
  const jsonFallbackPath = options.jsonPath || dbPath.replace(/\.db$/i, '') + '.json';

  let adapter;
  if (databaseUrl && /^postgres(ql)?:\/\//i.test(databaseUrl)) {
    adapter = createPostgresAdapter(databaseUrl);
  } else if (options.forceJson) {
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
  const bootstrapAdmin = async () => {
    if (!adminUsername || !adminPassword) return;
    const existing = await adapter.findUserByUsername(adminUsername);
    if (!existing) {
      await adapter.createUser({
        id: 'u-admin-' + crypto.randomBytes(4).toString('hex'),
        username: adminUsername,
        name: process.env.ADMIN_NAME || 'Quản trị viên (Admin)',
        role: 'admin',
        passwordHash: hashPassword(adminPassword),
        createdAt: new Date().toISOString()
      });
      console.log(`[db] Bootstrapped admin account '${adminUsername}' (${adapter.engine}).`);
    }
  };
  const ready = adapter.ready
    ? adapter.ready.then(bootstrapAdmin).catch(err => { console.error('[db] init/bootstrap failed:', err.message); })
    : bootstrapAdmin();

  return {
    ...adapter,
    ready,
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
