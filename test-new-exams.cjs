const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');

const elements = new Map();
function mockElement(id) {
  if (!elements.has(id)) {
    elements.set(id, {
      id,
      dataset: { view: 'home' },
      textContent: '',
      innerHTML: '',
      style: {},
      classList: { toggle() {}, add() {}, remove() {} },
      querySelector(sel) {
        if (sel === '.score') return { textContent: '' };
        if (sel === '.result-icon') return { textContent: '' };
        return mockElement('sub-' + sel);
      },
      querySelectorAll(sel) {
        if (sel === ':scope > p') {
          return [{ textContent: '' }, { textContent: '', insertAdjacentHTML() {} }];
        }
        return [mockElement('item-1'), mockElement('item-2')];
      },
      insertAdjacentHTML() {}
    });
  }
  return elements.get(id);
}

const document = {
  getElementById: id => mockElement(id),
  querySelector: sel => mockElement('query-' + sel),
  querySelectorAll: () => [mockElement('q-1'), mockElement('q-2')],
  addEventListener: () => {}
};

const storageStore = new Map();
const localStorage = {
  getItem: k => storageStore.get(k) || null,
  setItem: (k, v) => storageStore.set(k, String(v)),
  removeItem: k => storageStore.delete(k)
};

const window = { scrollTo: () => {}, addEventListener: () => {} };

const context = vm.createContext({
  document,
  localStorage,
  window,
  Intl,
  Date,
  Math,
  Number,
  String,
  Array,
  Set,
  Map,
  console
});

for (const file of ['exams-math-10.js', 'exams-physics-10.js', 'exams-chemistry-10.js',
  'app.js', 'ui-upgrades.js', 'scoring.js']) {
  vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), context, {filename: file});
}

// Keep the reference keys separate from the bank used by scoreExam.
const keys = require('./tests/final-hk1-keys.json');
const exams = vm.runInContext('exams', context);
assert.equal(exams.length, 30);
assert.deepEqual(Array.from(exams, e => e.id).sort(), Object.keys(keys).sort());
for (const e of exams) {
  const {mc, tf, short} = keys[e.id];
  assert.equal(e.questions.length, mc.length, e.id);
  assert.equal(e.tf.length * 4, tf.length, e.id);
  assert.equal(e.short.length, short.length, e.id);
  const answers = {};
  Array.from(mc).forEach((letter, i) => {
    const option = 'ABCD'.indexOf(letter);
    assert.equal(e.questions[i][2], option, e.id + ' MC ' + (i + 1));
    answers['m' + i] = option;
  });
  Array.from(tf).forEach((letter, i) => {
    const group = Math.floor(i / 4);
    assert.match(letter, /^[ĐS]$/);
    assert.equal(e.tf[group].items[i % 4][1], letter === 'Đ', e.id + ' ĐS ' + (i + 1));
    answers['t' + group + '-' + i % 4] = letter === 'Đ';
  });
  short.forEach((value, i) => {
    assert.equal(Number(String(e.short[i].answer).replace(',', '.')), value, e.id + ' TLN ' + (i + 1));
    answers['s' + i] = String(value).replace('.', ',');
  });
  const score = context.scoreExam(e, answers);
  assert.equal(score.points, 10 - e.essayPoints, e.id);
  assert.equal(score.points, score.max, e.id);
  assert.equal(score.correct, mc.length + tf.length + short.length, e.id);
  assert.equal(score.correct, score.total, e.id);
}
console.log('Đã đối chiếu đáp án khách quan và điểm của cả 30 đề.');
