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
      setAttribute() {},
      querySelector() { return mockElement('child'); },
      querySelectorAll() { return []; },
      addEventListener() {},
      insertAdjacentHTML() {}
    });
  }
  return elements.get(id);
}

const document = {
  getElementById: id => mockElement(id),
  querySelector: sel => mockElement('query-' + sel),
  querySelectorAll: () => [],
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

const ctx = vm.createContext({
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
  vm.runInContext(fs.readFileSync(`dist/${file}`, 'utf8'), ctx, { filename: file });
}

const exams = vm.runInContext('exams', ctx);
console.log('Total runtime exams:', exams.length);
assert.strictEqual(exams.length, 30, 'Runtime phải nạp đúng 30 đề');

const syntheticPatterns = [
  'Một xe đi đều', 'Tập A có', 'Nguyên tử trung hòa có Z=',
  'Một người đi đều với tốc độ', 'Vật xuất phát từ gốc', 'Ba lần đo độ dài'
];
const syntheticQuestions = [];
exams.forEach(e => {
  (e.questions || []).forEach((q, i) => {
    if (syntheticPatterns.some(p => String(q[0]).includes(p))) {
      syntheticQuestions.push({ id: e.id, part: 'MC', num: i + 1, q: q[0] });
    }
  });
});

console.log('Total synthetic/replaced questions:', syntheticQuestions.length);
assert.strictEqual(syntheticQuestions.length, 0, 'Không được còn câu hỏi tự sinh');
console.log('✓ test-runtime-exams.cjs PASS!');
