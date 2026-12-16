const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');

console.log('--- 1. Kiểm tra test-30-exams-integrity.cjs ---');
require('./test-30-exams-integrity.cjs');

console.log('--- 2. Kiểm tra môi trường mô phỏng (DOM, app.js, ui-upgrades.js, scoring.js) ---');
const elements = new Map();
function mockElement(id) {
  if (!elements.has(id)) {
    elements.set(id, {
      id,
      dataset: { view: 'home' },
      textContent: '',
      innerHTML: '',
      style: {},
      classList: {
        toggle(cls, val) { this[cls] = val; },
        add(cls) { this[cls] = true; },
        remove(cls) { this[cls] = false; }
      },
      setAttribute() {},
      querySelector(sel) {
        if (sel === '.score') return { textContent: '' };
        if (sel === '.result-icon') return { textContent: '', innerHTML: '' };
        return mockElement('sub-' + sel);
      },
      querySelectorAll(sel) {
        if (sel === ':scope > p') {
          return [
            { textContent: '' },
            {
              textContent: '',
              insertAdjacentHTML(pos, html) {
                if (elements.has('app')) elements.get('app').innerHTML += html;
              }
            }
          ];
        }
        return [mockElement('item-1'), mockElement('item-2')];
      },
      insertAdjacentHTML(pos, html) {
        if (elements.has('app')) elements.get('app').innerHTML += html;
      }
    });
  }
  return elements.get(id);
}

const document = {
  getElementById: id => mockElement(id),
  querySelector: sel => {
    if (sel === '.result-panel') {
      return {
        querySelector: subSel => {
          if (subSel === '.score') return { textContent: '' };
          if (subSel === '.result-icon') return { textContent: '', innerHTML: '' };
          if (subSel === '.score-breakdown') return null;
          return null;
        },
        querySelectorAll: subSel => {
          if (subSel === ':scope > p') {
            return [
              { textContent: '' },
              {
                textContent: '',
                insertAdjacentHTML: (pos, html) => {
                  if (elements.has('app')) {
                    elements.get('app').innerHTML = elements.get('app').innerHTML.replace(/<\/p>/, '</p>' + html);
                  }
                }
              }
            ];
          }
          return [];
        }
      };
    }
    return mockElement('query-' + sel);
  },
  querySelectorAll: () => [mockElement('q-1'), mockElement('q-2')],
  body: mockElement('body'),
  addEventListener: () => {}
};

const storageStore = new Map();
const localStorage = {
  getItem: k => storageStore.get(k) || null,
  setItem: (k, v) => storageStore.set(k, String(v)),
  removeItem: k => storageStore.delete(k)
};

const windowObj = { scrollTo: () => {}, addEventListener: () => {}, dispatchEvent: () => {} };

const context = vm.createContext({
  document,
  localStorage,
  window: windowObj,
  Intl, Date, Math, Number, String, Array, Set, Map, console
});

for (const file of [
  'exams-math-10.js',
  'exams-physics-10.js',
  'exams-chemistry-10.js',
  'app.js',
  'ui-upgrades.js',
  'scoring.js'
]) {
  vm.runInContext(fs.readFileSync(`dist/${file}`, 'utf8'), context, { filename: file });
}

const exams = vm.runInContext('exams', context);
assert.strictEqual(exams.length, 30, 'Tổng số đề thi phải đúng 30');

for (const sampleId of ['toan-10-de-01', 'vatli-10-de-01', 'hoahoc-10-de-01']) {
  const exam = exams.find(e => e.id === sampleId);
  assert.ok(exam, `Tìm thấy đề ${sampleId}`);

  // Tạo bài làm mẫu có cả đúng, sai và bỏ trống
  const answers = {};
  exam.questions.forEach((q, i) => {
    if (i === 0) answers['m' + i] = q[2];
    else if (i === 1) answers['m' + i] = (q[2] + 1) % 4;
    else if (i > 2) answers['m' + i] = q[2];
  });
  exam.tf.forEach((q, i) => {
    q.items.forEach((it, j) => {
      if (i === 0 && j === 1) answers[`t${i}-${j}`] = !it[1];
      else answers[`t${i}-${j}`] = it[1];
    });
  });
  exam.short.forEach((q, i) => {
    answers['s' + i] = i === 0 ? String(q.answer) : '999999';
  });

  const score = vm.runInContext(`scoreExam(exams.find(e => e.id === '${sampleId}'), ${JSON.stringify(answers)}, false)`, context);
  assert.ok(score.points > 0 && score.points < score.max, `${sampleId}: điểm mẫu phải nằm giữa 0 và ${score.max}, nhận ${score.points}`);

  const resultObj = {
    id: exam.id,
    title: exam.title,
    subject: exam.subject,
    total: score.total,
    correct: score.correct,
    points: score.points,
    maxPoints: score.max,
    historyEpoch: '2026-12-16-final-hk1-30',
    answers,
    date: new Date().toISOString(),
    reason: 'manual'
  };

  storageStore.set('hoctap-results', JSON.stringify([resultObj]));

  vm.runInContext(`renderResult(${JSON.stringify(resultObj)})`, context);
  const appHtml = elements.get('app').innerHTML;
  assert.ok(appHtml.includes('HƯỚNG DẪN GIẢI CHI TIẾT'), `${sampleId}: renderResult phải có lời giải chi tiết`);
  assert.ok(appHtml.includes('badge-user-ans wrong'), `${sampleId}: renderResult phải đánh dấu câu sai`);
  assert.ok(appHtml.includes('badge-correct-ans'), `${sampleId}: renderResult phải có đáp án chuẩn`);

  vm.runInContext('reviewPast(0)', context);
  const reviewHtml = elements.get('app').innerHTML;
  assert.ok(reviewHtml.includes('review-toggle-bar'), `${sampleId}: reviewPast phải có thanh lọc câu sai / tất cả`);
  assert.ok(reviewHtml.includes('id="review-list-wrong"'), `${sampleId}: reviewPast phải có review-list-wrong`);
  assert.ok(reviewHtml.includes('id="review-list-all"'), `${sampleId}: reviewPast phải có review-list-all`);
  console.log(`✓ E2E renderResult & reviewPast PASS cho ${sampleId} (${score.points}/${score.max} điểm)`);
}

console.log('✅ TẤT CẢ CÁC BƯỚC KIỂM TRA E2E REVIEW ĐỀU THÀNH CÔNG!');
