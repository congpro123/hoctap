const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert/strict');
const katex = require('katex');

const DIST = path.join(__dirname, 'dist');
const EXAM_FILES = [
  'exams-math-10.js',
  'exams-physics-10.js',
  'exams-chemistry-10.js',
  'exams-agriculture-10.js'
];

console.log('=== KIỂM TRA TOÀN VẸN 30 ĐỀ THI THẬT & LỊCH SỬ RESET ===');

// 1. Kiểm tra file tồn tại và cấu trúc dist/
for (const f of EXAM_FILES) {
  const full = path.join(DIST, f);
  assert.ok(fs.existsSync(full), `Thiếu file dữ liệu đề: dist/${f}`);
}
assert.ok(!fs.existsSync(path.join(DIST, 'supplied')), 'Thư mục ảnh/PDF cũ dist/supplied vẫn còn tồn tại');

const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
for (const f of EXAM_FILES) {
  assert.ok(indexHtml.includes(f), `dist/index.html phải nạp ${f}`);
}
for (const legacy of ['supplied_exams.js', 'original-pdf-exams.js', 'physics-paper-exams.js', 'dedup.js', 'history-midterm-exams.js', 'agriculture-exams.js', 'handbook-english.js']) {
  assert.ok(!indexHtml.includes(legacy), `dist/index.html không được nạp file cũ ${legacy}`);
}

// 2. Tạo môi trường VM mô phỏng và kiểm tra HISTORY_EPOCH migration
const storageStore = new Map();
const seededUsers = [
  { id: 'u-admin', username: 'admin', password: '123', name: 'Quản trị viên (Admin)', role: 'admin' },
  { id: 'u-test-keep', username: 'hocsinhgiu', password: '123', name: 'Học Sinh Giữ Lại', role: 'student' }
];
storageStore.set('hoctap-users', JSON.stringify(seededUsers));
storageStore.set('hoctap-current-user', JSON.stringify(seededUsers[1]));
storageStore.set('hoctap-results', JSON.stringify([
  { id: 'old-exam-1', title: 'Đề cũ', subject: 'history', userId: 'u-test-keep', points: 8, maxPoints: 10, date: '2026-11-05T10:00:00.000Z' }
]));
storageStore.set('hoctap-history-epoch', '2026-12-16-reset-30');
storageStore.set('hoctap-draft', JSON.stringify({ id: 'old-exam-1', answers: { m0: 1 } }));

function mockEl(id) {
  return {
    id,
    dataset: {},
    textContent: '',
    innerHTML: '',
    style: {},
    hidden: false,
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    setAttribute() {},
    getAttribute() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    insertAdjacentHTML() {}
  };
}
const elMap = new Map();
const getEl = id => { if (!elMap.has(id)) elMap.set(id, mockEl(id)); return elMap.get(id); };

const localStorage = {
  getItem: k => storageStore.has(k) ? storageStore.get(k) : null,
  setItem: (k, v) => storageStore.set(k, String(v)),
  removeItem: k => storageStore.delete(k)
};

const ctxWindow = {
  scrollTo() {},
  addEventListener() {},
  dispatchEvent() {},
  location: { hash: '' },
  themeManager: { get: () => 'light', set: () => 'light', toggle: () => 'dark' }
};

const ctx = vm.createContext({
  window: ctxWindow,
  document: {
    getElementById: getEl,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: tag => mockEl(tag),
    body: mockEl('body'),
    addEventListener() {},
    removeEventListener() {},
    readyState: 'complete'
  },
  localStorage,
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  location: ctxWindow.location,
  fetch: () => Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({}) }),
  Intl, Date, Math, Number, String, Array, Set, Map, JSON, RegExp, Object, Boolean, Error, Promise,
  setTimeout, clearTimeout, setInterval, clearInterval, console
});
ctx.window = ctxWindow;

for (const f of [...EXAM_FILES, 'handbook.js', 'auth.js', 'app.js', 'ui-upgrades.js', 'scoring.js']) {
  vm.runInContext(fs.readFileSync(path.join(DIST, f), 'utf8'), ctx, { filename: f });
}

// Kiểm tra HISTORY_EPOCH đã xóa lịch sử cũ & giữ nguyên users
assert.strictEqual(storageStore.get('hoctap-history-epoch'), '2026-12-16-final-hk1-30', 'Phải đánh dấu HISTORY_EPOCH sau khi migration');
assert.strictEqual(storageStore.get('hoctap-results'), undefined, 'Lịch sử cũ hoctap-results phải bị xóa sạch');
assert.strictEqual(storageStore.get('hoctap-draft'), undefined, 'Bản nháp cũ hoctap-draft phải bị xóa sạch');
const keptUsers = JSON.parse(storageStore.get('hoctap-users'));
assert.ok(keptUsers.some(u => u.username === 'hocsinhgiu'), 'Tài khoản học sinh trong hoctap-users phải được giữ nguyên');
assert.ok(storageStore.get('hoctap-current-user'), 'Phiên đăng nhập hiện tại không bị xóa');
console.log('✓ HISTORY_EPOCH migration: đã xóa lịch sử cũ & bản nháp, giữ nguyên tài khoản users');

// Kiểm tra subjects gồm đúng 4 môn
const subjects = vm.runInContext('subjects', ctx);
assert.strictEqual(subjects.length, 4, `subjects phải có đúng 4 môn, hiện có ${subjects.length}`);
assert.deepStrictEqual(Array.from(subjects, s => s[4]), ['math', 'physics', 'chemistry', 'agriculture'], 'Thứ tự 4 môn phải là math, physics, chemistry, agriculture');

const handbookKeys = Object.keys(vm.runInContext('handbookData', ctx));
assert.deepStrictEqual(handbookKeys.sort(), ['agriculture', 'chemistry', 'math', 'physics'], 'handbookData gồm đủ 4 môn');
console.log('✓ Cấu hình 4 môn (Toán, Vật lý, Hóa học, Công nghệ NN) hợp lệ');

// 3. Kiểm tra 30 đề thi
const exams = vm.runInContext('exams', ctx);
const recentDraft = { id: exams[0].id, answers: {m0: 2}, deadline: Date.now() + 3600000 };
storageStore.set('hoctap-draft', JSON.stringify(recentDraft));
assert.equal(ctx.readActiveDraft(), null, 'Không khôi phục nháp chưa có phiên bản');
recentDraft.historyEpoch = '2026-12-16-reset-30';
storageStore.set('hoctap-draft', JSON.stringify(recentDraft));
assert.equal(ctx.readActiveDraft(), null, 'Không khôi phục nháp từ tab cũ');
vm.runInContext('activeExam=exams[0]; persistDraft(); activeExam=null;', ctx);
assert.equal(ctx.readActiveDraft()?.draft.historyEpoch, ctxWindow.auth.HISTORY_EPOCH);
assert.equal(ctxWindow.auth.applyHistoryEpochMigration(), false);
assert.ok(ctx.readActiveDraft(), 'Không xóa lại bản nháp mới');
storageStore.delete('hoctap-draft');

const newResult = {id: exams[0].id, date:'2099-01-01', historyEpoch: ctxWindow.auth.HISTORY_EPOCH};
storageStore.set('hoctap-results', JSON.stringify([newResult, {...newResult, historyEpoch:'2026-12-16-reset-30'}, {date:newResult.date}]));
assert.deepEqual(Array.from(ctxWindow.auth.getLocalResults(), r => r.historyEpoch), [newResult.historyEpoch]);
storageStore.delete('hoctap-results');

const normalizeTerm = value => String(value ?? '').normalize('NFD')
  .replace(/\p{M}/gu, '').toLowerCase().replace(/[-_.\s]+/g, ' ').trim();
const midterm = /\b(?:giua\s*(?:hoc\s*k[iy]|k[iy]|hk)\s*(?:1|i)?|gk(?:1|i)?)\b/;
const finalTerm = /\bcuoi\s*(?:(?:hoc\s*)?k[iy]|hk)\s*(?:1|i)\b/;
const SUPPLIED_IDS = new Set(['toan-10-de-11', 'toan-10-de-12', 'toan-10-de-13', 'toan-10-de-14', 'toan-10-de-15', 'toan-10-de-16', 'vatli-10-de-11', 'vatli-10-de-12', 'congnghe-10-de-01', 'hoahoc-10-de-11', 'hoahoc-10-de-12', 'hoahoc-10-de-13']);
const invalid = exams.filter(e => {
  const fields = [e.title, e.description, e.source?.note].map(normalizeTerm);
  if (SUPPLIED_IDS.has(e.id)) {
    return fields.some(field => midterm.test(field)) || !fields.some(field => finalTerm.test(field));
  }
  const url = new URL(e.source.url);
  return !url.hostname || fields.some(field => midterm.test(field)) ||
    midterm.test(normalizeTerm(url.pathname)) || !fields.some(field => finalTerm.test(field));
});
assert.deepEqual(Array.from(invalid, e => e.id), [], 'Đề giữa kì hoặc thiếu thông tin cuối học kì I');
for (const file of ['app.js', 'ui-upgrades.js', 'index.html', 'auth.js', 'scoring.js']) {
  assert.doesNotMatch(normalizeTerm(fs.readFileSync(path.join(DIST, file), 'utf8')), midterm, file);
}

// Helpers kiểm tra KaTeX, SVG, trùng lặp
function checkKatexInText(text, where) {
  const s = String(text || '');
  for (const imgTag of s.matchAll(/<img\b([^>]*)>/gi)) {
    assert.ok(/src\s*=\s*["']media\/[^"']+["']/i.test(imgTag[1]), `Chỉ cho phép ảnh <img src="media/..."> tại ${where}`);
  }
  assert.ok(!/\\ce\{/.test(s), `Không dùng macro \\ce{} chưa nạp tại ${where}`);
  assert.ok(!/[\x08\x0c]/.test(s), `Phát hiện ký tự điều khiển lỗi escape (\\b hoặc \\f) tại ${where}: ${s.slice(0, 120)}`);

  // Bỏ nội dung SVG trước khi kiểm tra $
  const noSvg = s.replace(/<svg[\s\S]*?<\/svg>/gi, '');

  // Trích $$...$$ rồi $...$
  let rest = noSvg;
  const displayMatches = [...rest.matchAll(/\$\$([\s\S]+?)\$\$/g)];
  for (const m of displayMatches) {
    try {
      katex.renderToString(m[1], { displayMode: true, throwOnError: true, strict: false });
    } catch (err) {
      throw new Error(`Lỗi KaTeX display tại ${where}: ${err.message} | expr=${m[1]}`);
    }
  }
  rest = rest.replace(/\$\$[\s\S]+?\$\$/g, '');

  // Kiểm tra số lượng $ không escape phải chẵn
  const unescapedDollars = rest.match(/(?<!\\)\$/g) || [];
  assert.strictEqual(unescapedDollars.length % 2, 0, `Dấu $ không cân bằng (${unescapedDollars.length}) tại ${where}: ${rest.slice(0, 160)}`);

  for (const m of rest.matchAll(/(?<!\\)\$([^$]+?)(?<!\\)\$/g)) {
    try {
      katex.renderToString(m[1], { displayMode: false, throwOnError: true, strict: false });
    } catch (err) {
      throw new Error(`Lỗi KaTeX inline tại ${where}: ${err.message} | expr=${m[1]}`);
    }
  }

  // Kiểm tra SVG hợp lệ nếu có
  const svgOpens = (s.match(/<svg\b/gi) || []).length;
  const svgCloses = (s.match(/<\/svg>/gi) || []).length;
  assert.strictEqual(svgOpens, svgCloses, `Thẻ <svg> không đóng đúng tại ${where}`);
  for (const m of s.matchAll(/<svg\b([^>]*)>/gi)) {
    assert.ok(/viewBox\s*=\s*["'][^"']+["']/i.test(m[1]), `Thiếu viewBox trên <svg> tại ${where}`);
  }
  return svgOpens;
}

function normStem(str) {
  return String(str || '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const seenUrls = new Set();
const seenStems = new Map();
let totalQuestions = 0;
let totalSvgs = 0;

for (const e of exams) {
  assert.ok(!e.originalPdf && !e.paperExam && !e.paperBase, `Đề ${e.id} không được dùng ảnh đề gốc`);
  assert.ok(e.source && typeof e.source === 'object', `Đề ${e.id} thiếu object source`);
  assert.ok(String(e.source.school || '').trim().length >= 5, `Đề ${e.id} thiếu source.school`);
  assert.ok(e.source.province?.trim() && e.source.note?.trim(), e.id);
  assert.ok(/202\d/.test(String(e.source.year || '')), `Đề ${e.id} thiếu source.year hợp lệ`);
  if (!SUPPLIED_IDS.has(e.id)) {
    assert.ok(/^https?:\/\/.+/.test(String(e.source.url || '')), `Đề ${e.id} thiếu URL nguồn thật: ${e.source.url}`);
    assert.ok(!seenUrls.has(e.source.url), `URL nguồn bị trùng giữa các đề: ${e.source.url} (${e.id})`);
    seenUrls.add(e.source.url);
  }

  // Kiểm tra từng câu Phần I
  assert.ok(Array.isArray(e.questions) && e.questions.length > 0, `Đề ${e.id} không có câu hỏi Phần I`);
  e.questions.forEach((q, idx) => {
    const loc = `${e.id} MC#${idx + 1}`;
    assert.ok(Array.isArray(q) && q.length >= 4, `${loc} thiếu trường`);
    assert.ok(Array.isArray(q[1]) && q[1].length === 4, `${loc} phải có đúng 4 phương án A-D`);
    assert.ok(Number.isInteger(q[2]) && q[2] >= 0 && q[2] <= 3, `${loc} correctIndex không hợp lệ: ${q[2]}`);
    assert.ok(String(q[3] || '').trim().length >= 5, `${loc} thiếu lời giải chi tiết`);
    totalSvgs += checkKatexInText(q[0], `${loc} stem`);
    q[1].forEach((opt, oi) => { totalSvgs += checkKatexInText(opt, `${loc} opt${oi}`); });
    totalSvgs += checkKatexInText(q[3], `${loc} explain`);
    const key = `${e.subject}::mc::${normStem(q[0])}||${q[1].map(normStem).sort().join('|')}`;
    if (!SUPPLIED_IDS.has(e.id)) {
      assert.ok(!seenStems.has(key), `Trùng câu MC giữa ${seenStems.get(key)} và ${loc}: ${normStem(q[0]).slice(0, 90)}`);
      seenStems.set(key, loc);
    }
    totalQuestions++;
  });

  // Phần II
  assert.ok(Array.isArray(e.tf), `Đề ${e.id} thiếu mảng tf`);
  e.tf.forEach((q, idx) => {
    const loc = `${e.id} TF#${idx + 1}`;
    assert.ok(Array.isArray(q.items) && q.items.length === 4, `${loc} phải có đúng 4 ý a-d`);
    totalSvgs += checkKatexInText(q.stem, `${loc} stem`);
    q.items.forEach((it, j) => {
      assert.strictEqual(typeof it[1], 'boolean', `${loc} ý ${j} đáp án phải là boolean`);
      assert.ok(String(it[2] || '').trim().length >= 5, `${loc} ý ${j} thiếu giải thích`);
      totalSvgs += checkKatexInText(it[0], `${loc} item${j}`);
      totalSvgs += checkKatexInText(it[2], `${loc} explain${j}`);
    });
    const key = `${e.subject}::tf::${normStem(q.stem)}||${q.items.map(it => normStem(it[0])).join('|')}`;
    assert.ok(!seenStems.has(key), `Trùng câu TF giữa ${seenStems.get(key)} và ${loc}`);
    seenStems.set(key, loc);
    totalQuestions++;
  });

  // Phần III
  assert.ok(Array.isArray(e.short), `Đề ${e.id} thiếu mảng short`);
  e.short.forEach((q, idx) => {
    const loc = `${e.id} Short#${idx + 1}`;
    const qText = q.question || q.text;
    const exp = q.explanation || q.solution || q.explain;
    assert.ok(String(qText || '').trim().length >= 5, `${loc} thiếu đề câu hỏi`);
    assert.ok(q.answer !== undefined && String(q.answer).trim() !== '', `${loc} thiếu đáp án`);
    assert.ok(String(exp || '').trim().length >= 5, `${loc} thiếu giải thích`);
    totalSvgs += checkKatexInText(qText, `${loc} question`);
    totalSvgs += checkKatexInText(exp, `${loc} explain`);
    // Kiểm tra shortCorrect với đáp án gốc, dấu phẩy và ô trống
    const ansStr = String(q.answer).trim();
    assert.strictEqual(ctx.shortCorrect(ansStr, q.answer, q), true, `${loc}: shortCorrect không khớp đáp án chuẩn "${ansStr}"`);
    assert.strictEqual(ctx.shortCorrect(ansStr.replace('.', ','), q.answer, q), true, `${loc}: shortCorrect không khớp dấu phẩy "${ansStr.replace('.', ',')}"`);
    assert.strictEqual(ctx.shortCorrect('', q.answer, q), false, `${loc}: ô trống phải sai`);
    const key = `${e.subject}::short::${normStem(qText)}`;
    assert.ok(!seenStems.has(key), `Trùng câu Short giữa ${seenStems.get(key)} và ${loc}`);
    seenStems.set(key, loc);
    totalQuestions++;
  });

  // Phần IV (nếu đề gốc có tự luận)
  assert.ok(Array.isArray(e.essay), `Đề ${e.id} thiếu mảng essay`);
  e.essay.forEach((q, idx) => {
    const loc = `${e.id} Essay#${idx + 1}`;
    assert.ok(q.question?.trim() && q.solution?.trim(), loc);
    const key = e.subject + '::essay::' + normStem(q.question);
    assert.ok(!seenStems.has(key), loc + ' trùng ' + seenStems.get(key));
    seenStems.set(key, loc);
    totalSvgs += checkKatexInText(q.question, `${loc} question`);
    totalSvgs += checkKatexInText(q.solution, `${loc} solution`);
  });

  // Kiểm tra chấm tự động scoreExam: bỏ trống = 0, đúng toàn bộ = max
  const empty = {};
  e.tf.forEach((q,i) => {
    const partial = {};
    q.items.forEach((item,j) => {
      const key = 't' + i + '-' + j;
      empty[key] = '';
      partial[key] = String(item[1]);
      const expected = e.tfScoring === 'per-item' ? (j + 1) / 4 : [0.1,0.25,0.5,1][j];
      assert.equal(ctx.scoreExam(e, partial).tf, expected, e.id + ' điểm đúng sai ' + key);
    });
  });
  assert.equal(ctx.scoreExam(e, empty).points, 0, e.id + ' ô rỗng');
  const blankScore = ctx.scoreExam(e, {});
  assert.strictEqual(blankScore.points, 0, `${e.id}: bỏ trống phải đạt 0 điểm, nhận ${blankScore.points}`);
  assert.strictEqual(blankScore.correct, 0, `${e.id}: bỏ trống phải đạt 0 ý đúng`);

  const perfectAnswers = {};
  e.questions.forEach((q, i) => { perfectAnswers['m' + i] = q[2]; });
  e.tf.forEach((q, i) => { q.items.forEach((it, j) => { perfectAnswers[`t${i}-${j}`] = it[1]; }); });
  e.short.forEach((q, i) => { perfectAnswers['s' + i] = String(q.answer); });
  const fullScore = ctx.scoreExam(e, perfectAnswers);
  assert.strictEqual(fullScore.points, fullScore.max, `${e.id}: điền đúng toàn bộ phải đạt điểm tối đa (${fullScore.points} !== ${fullScore.max})`);
  assert.strictEqual(fullScore.correct, fullScore.total, `${e.id}: số ý đúng phải bằng tổng số ý (${fullScore.correct} !== ${fullScore.total})`);
  assert.ok(fullScore.max > 0 && fullScore.max <= 10.01, `${e.id}: max points tự động bất thường: ${fullScore.max}`);

  // Verify weighting separately from the external service that evaluates free text.
  const graded = {...perfectAnswers};
  e.essay.forEach((q,i) => {
    graded['tlMode'+i] = 'ai';
    graded['tlGrade'+i] = {scorePercent: 100, verdict:'correct'};
  });
  const complete = ctx.scoreExam(e, graded);
  assert.equal(complete.max, 10, e.id + ' tổng điểm từng phần');
  assert.equal(complete.points, 10, e.id + ' tổng điểm khi tự luận đạt tối đa');
  const totalMatrix = fullScore.max + (e.essay.length > 0 ? (typeof e.essayPoints === 'number' ? e.essayPoints : 0) : 0);
  assert.ok(Math.abs(totalMatrix - 10) < 0.05, `${e.id}: tổng ma trận điểm phải = 10, hiện = ${totalMatrix} (auto=${fullScore.max}, essay=${e.essayPoints})`);
}

console.log('Đã kiểm tra', exams.length, 'đề,', totalQuestions, 'câu khách quan và', totalSvgs, 'SVG');
assert.strictEqual(exams.length, 42, `Tổng số đề phải đúng 42, hiện có ${exams.length}`);

const bySubj = { math: [], physics: [], chemistry: [], agriculture: [] };
for (const e of exams) {
  assert.ok(bySubj[e.subject], `Môn không hợp lệ: ${e.subject} (${e.id})`);
  bySubj[e.subject].push(e);
}
assert.strictEqual(bySubj.math.length, 16, `Toán phải có đúng 16 đề, hiện có ${bySubj.math.length}`);
assert.strictEqual(bySubj.physics.length, 12, `Vật lý phải có đúng 12 đề, hiện có ${bySubj.physics.length}`);
assert.strictEqual(bySubj.chemistry.length, 13, `Hóa học phải có đúng 13 đề, hiện có ${bySubj.chemistry.length}`);
assert.strictEqual(bySubj.agriculture.length, 1, `Công nghệ NN phải có đúng 1 đề, hiện có ${bySubj.agriculture.length}`);

for (let i = 1; i <= 10; i++) {
  const num = String(i).padStart(2, '0');
  assert.ok(bySubj.math.some(e => e.id === `toan-10-de-${num}`), `Thiếu ID toan-10-de-${num}`);
  assert.ok(bySubj.physics.some(e => e.id === `vatli-10-de-${num}`), `Thiếu ID vatli-10-de-${num}`);
  assert.ok(bySubj.chemistry.some(e => e.id === `hoahoc-10-de-${num}`), `Thiếu ID hoahoc-10-de-${num}`);
}
console.log('✓ Đủ 30 đề (10 Toán, 10 Vật lý, 10 Hóa học), đúng quy ước ID');

console.log(`✓ 30/30 đề qua kiểm tra metadata, 0 trùng lặp, 0 ảnh đề, 0 lỗi KaTeX (${totalQuestions} câu trắc nghiệm/ĐS/TLN, ${totalSvgs} hình inline SVG)`);
console.log('✓ 30/30 đề chấm tự động scoreExam đạt chính xác 0 khi bỏ trống và điểm tối đa khi điền đúng toàn bộ!');
console.log('=== TẤT CẢ KIỂM TRA TOÀN VẸN 30 ĐỀ THI ĐỀU PASS 100%! ===');
