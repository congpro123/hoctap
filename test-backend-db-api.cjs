const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const TMP_DIR = path.join(__dirname, 'tmp');
const TMP_DB = path.join(TMP_DIR, `test-hoctap-${Date.now()}.db`);
fs.mkdirSync(TMP_DIR, { recursive: true });

process.env.DB_PATH = TMP_DB;
process.env.ADMIN_USERNAME = 'admin_test';
process.env.ADMIN_PASSWORD = 'StrongTestPassword!123';

const { server, db } = require('./server.js');

async function req(baseUrl, route, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${route}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_) {}
  return { status: res.status, json, text, headers: res.headers };
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`=== E2E TEST SERVER-SIDE DB API (engine=${db.engine}, port=${port}) ===`);

  try {
    // 1. Health check
    const health = await req(baseUrl, '/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.ok, true);
    assert.equal(health.json.dbEngine, db.engine);
    console.log('✓ Health OK');

    // 2. Register User A with spoofed role: 'admin' -> MUST be forced to 'student'
    const regA = await req(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: { username: 'student_a', name: 'Học Sinh A', password: 'PasswordA1', role: 'admin' }
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.json.user.role, 'student', 'Register must never allow role=admin');
    assert.equal(regA.json.user.passwordHash, undefined, 'Never leak passwordHash');
    const tokenA = regA.json.token;
    const userA = regA.json.user;

    // Register User B
    const regB = await req(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: { username: 'student_b', name: 'Học Sinh B', password: 'PasswordB1' }
    });
    assert.equal(regB.status, 201);
    const tokenB = regB.json.token;
    const userB = regB.json.user;

    // Wrong password -> 401
    const badLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { username: 'student_a', password: 'WRONG' }
    });
    assert.equal(badLogin.status, 401);

    // /api/auth/me works
    const meA = await req(baseUrl, '/api/auth/me', { token: tokenA });
    assert.equal(meA.status, 200);
    assert.equal(meA.json.user.id, userA.id);
    console.log('✓ Auth register/login/me + anti-escalation OK');

    // 3. Submit results across all 4 subjects (validation check)
    for (const [examId, subject] of [
      ['toan-10-de-16', 'math'],
      ['vatli-10-de-12', 'physics'],
      ['hoahoc-10-de-13', 'chemistry'],
      ['congnghe-10-de-01', 'agriculture']
    ]) {
      const r = await req(baseUrl, '/api/results', {
        method: 'POST',
        token: tokenA,
        body: {
          examId,
          examTitle: `Đề ${examId}`,
          subject,
          points: 8.5,
          maxPoints: 10,
          correct: 20,
          total: 24,
          timeSpent: 600,
          timeSpentText: '10 phút',
          answers: { m0: 1, tl0: 'Lời giải chi tiết', tlMode0: 'ai', tlGrade0: { scorePercent: 80, verdict: 'partial' } }
        }
      });
      assert.equal(r.status, 201, `examId ${examId} must pass validation`);
      assert.equal(r.json.result.userId, userA.id);
    }

    // Invalid examId / points rejected
    const badExam = await req(baseUrl, '/api/results', {
      method: 'POST', token: tokenA,
      body: { examId: 'invalid-99', subject: 'math', points: 5, maxPoints: 10 }
    });
    assert.equal(badExam.status, 400);
    const badPts = await req(baseUrl, '/api/results', {
      method: 'POST', token: tokenA,
      body: { examId: 'toan-10-de-01', subject: 'math', points: 11, maxPoints: 10 }
    });
    assert.equal(badPts.status, 400);

    // User A sees own 4 results with full answers
    const resA = await req(baseUrl, '/api/results/me', { token: tokenA });
    assert.equal(resA.status, 200);
    assert.equal(resA.json.results.length, 4);
    assert.equal(resA.json.results[0].answers.tl0, 'Lời giải chi tiết');

    // User B does NOT see User A's results
    const resB = await req(baseUrl, '/api/results/me', { token: tokenB });
    assert.equal(resB.status, 200);
    assert.equal(resB.json.results.length, 0);

    // User B spoofing userId of A -> still saved under B
    const spoof = await req(baseUrl, '/api/results', {
      method: 'POST', token: tokenB,
      body: { userId: userA.id, examId: 'toan-10-de-01', subject: 'math', points: 7, maxPoints: 10, answers: { m0: 0 } }
    });
    assert.equal(spoof.status, 201);
    assert.equal(spoof.json.result.userId, userB.id, 'Server must force userId from session');
    console.log('✓ Results isolation, validation & anti-spoofing OK');

    // 4. Regular student blocked from all /api/admin/* -> 403
    for (const [method, route, body] of [
      ['GET', '/api/admin/stats'],
      ['GET', `/api/admin/users/${userA.id}/results`],
      ['GET', '/api/admin/export'],
      ['POST', `/api/admin/users/${userA.id}/reset-password`, { newPassword: 'hacked' }]
    ]) {
      const blocked = await req(baseUrl, route, { method, token: tokenA, body });
      assert.equal(blocked.status, 403, `${method} ${route} must return 403 for student`);
    }
    console.log('✓ Admin RBAC (403 for students) OK');

    // 5. Admin login & endpoints
    const adminLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { username: 'admin_test', password: 'StrongTestPassword!123' }
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.json.user.role, 'admin');
    const adminToken = adminLogin.json.token;

    const stats = await req(baseUrl, '/api/admin/stats', { token: adminToken });
    assert.equal(stats.status, 200);
    assert.equal(stats.json.totalStudents, 2);
    assert.equal(stats.json.totalAttempts, 5);
    assert.equal(stats.json.bySubject.agriculture.attempts, 1);

    const detailA = await req(baseUrl, `/api/admin/users/${userA.id}/results`, { token: adminToken });
    assert.equal(detailA.status, 200);
    assert.equal(detailA.json.results.length, 4);

    const csv = await req(baseUrl, '/api/admin/export', { token: adminToken });
    assert.equal(csv.status, 200);
    assert.ok(csv.text.includes('Học Sinh A'));

    // Reset password revokes old token
    const rst = await req(baseUrl, `/api/admin/users/${userB.id}/reset-password`, {
      method: 'POST', token: adminToken, body: { newPassword: 'NewPasswordB2' }
    });
    assert.equal(rst.status, 200);
    const oldMeB = await req(baseUrl, '/api/auth/me', { token: tokenB });
    assert.equal(oldMeB.status, 401, 'Old session must be revoked after password reset');
    const newLoginB = await req(baseUrl, '/api/auth/login', {
      method: 'POST', body: { username: 'student_b', password: 'NewPasswordB2' }
    });
    assert.equal(newLoginB.status, 200);
    console.log('✓ Admin stats, detail, CSV export & password reset OK');

    // 6. Presence tests
    const badHb = await req(baseUrl, '/api/presence/heartbeat', {
      method: 'POST', token: tokenA,
      body: { sessionId: 'sess-1', examId: 'hoahoc-10-de-13', subject: 'chemistry', answers: { m0: 1 } }
    });
    assert.equal(badHb.status, 400, 'Heartbeat must reject answers/points');

    const hb = await req(baseUrl, '/api/presence/heartbeat', {
      method: 'POST', token: tokenA,
      body: { sessionId: 'sess-1', examId: 'hoahoc-10-de-13', examTitle: 'Hóa 13', subject: 'chemistry', status: 'active' }
    });
    assert.equal(hb.status, 200);

    // Unauthenticated GET /api/presence -> NO activeUsers names!
    const pubPres = await req(baseUrl, '/api/presence');
    assert.equal(pubPres.status, 200);
    assert.equal(pubPres.json.count, 1);
    assert.equal(pubPres.json.byExam['hoahoc-10-de-13'], 1);
    assert.equal(pubPres.json.activeUsers, undefined, 'Unauthenticated presence must not leak student names');

    // Authenticated GET /api/presence -> includes activeUsers
    const authPres = await req(baseUrl, '/api/presence', { token: tokenA });
    assert.equal(authPres.status, 200);
    assert.equal(authPres.json.activeUsers.length, 1);
    assert.equal(authPres.json.activeUsers[0].displayName, 'Học Sinh A');

    // Stale > 90s auto-pruned
    db.upsertPresence({
      sessionId: 'sess-stale',
      userId: userA.id,
      displayName: 'Học Sinh A',
      examId: 'toan-10-de-01',
      examTitle: 'Stale',
      subject: 'math',
      status: 'active',
      startedAt: new Date(Date.now() - 200000).toISOString(),
      updatedAt: Date.now() - 120000
    });
    const afterPrune = await req(baseUrl, '/api/presence');
    assert.equal(afterPrune.json.count, 1, 'Stale presence > 90s must be pruned');

    // DELETE removes immediately
    const del = await req(baseUrl, '/api/presence/sess-1', { method: 'DELETE', token: tokenA });
    assert.equal(del.status, 200);
    const afterDel = await req(baseUrl, '/api/presence');
    assert.equal(afterDel.json.count, 0);
    console.log('✓ Presence public/auth, reject answers, stale prune & DELETE OK');

    console.log('=== ALL E2E BACKEND DB API TESTS PASSED 100%! ===');
  } finally {
    server.close();
    try { db.close(); } catch (_) {}
    for (const suf of ['', '-wal', '-shm', '.json']) {
      const f = TMP_DB + suf;
      if (fs.existsSync(f)) try { fs.unlinkSync(f); } catch (_) {}
    }
  }
})();
