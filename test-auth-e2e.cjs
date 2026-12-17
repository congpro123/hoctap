const assert = require('node:assert/strict');
const fs = require('fs');
const vm = require('vm');

// Mock DOM & Storage environment
const storage = {};
const mockLocalStorage = {
  getItem: k => (k in storage ? storage[k] : null),
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: k => { delete storage[k]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
};

let capturedHTML = {};
function createMockElement(tag, id = '', className = '') {
  const el = {
    tagName: tag.toUpperCase(),
    id,
    className,
    style: {},
    dataset: {},
    classList: {
      _set: new Set(className ? className.split(' ') : []),
      add(c) { this._set.add(c); el.className = Array.from(this._set).join(' '); },
      remove(c) { this._set.delete(c); el.className = Array.from(this._set).join(' '); },
      toggle(c, f) {
        if (f === undefined) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); }
        else if (f) this._set.add(c);
        else this._set.delete(c);
        el.className = Array.from(this._set).join(' ');
      },
      contains(c) { return this._set.has(c); }
    },
    children: [],
    appendChild(c) { this.children.push(c); return c; },
    scrollIntoView() {},
    focus() {},
    setSelectionRange() {},
    insertAdjacentHTML() {},
    querySelectorAll(sel) { return []; },
    querySelector(sel) {
      if (sel === '.score') return createMockElement('div');
      if (sel === '.result-icon') return createMockElement('div');
      if (sel === '.exam-heading p') return createMockElement('p');
      if (sel === '.result-panel') {
        const p = createMockElement('div');
        p.querySelectorAll = () => [createMockElement('p'), createMockElement('p')];
        return p;
      }
      return null;
    },
    closest(sel) { return null; },
    addEventListener() {}
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return capturedHTML[el.id || el.tagName] || ''; },
    set(v) { capturedHTML[el.id || el.tagName] = v; }
  });
  Object.defineProperty(el, 'textContent', {
    get() { return (capturedHTML[el.id || el.tagName] || '').replace(/<[^>]*>/g, ''); },
    set(v) { capturedHTML[el.id || el.tagName] = v; }
  });
  return el;
}

const appEl = createMockElement('div', 'app');
const crumbEl = createMockElement('strong', 'crumb');
const todayEl = createMockElement('span', 'today');
const topRightEl = createMockElement('div', '', 'top-right');
topRightEl.appendChild(todayEl);
const modalRootEl = createMockElement('div', 'modal-root');

const elementsMap = {
  app: appEl,
  crumb: crumbEl,
  today: todayEl,
  'modal-root': modalRootEl,
  '.top-right': topRightEl
};

const mockDoc = {
  getElementById: id => elementsMap[id] || createMockElement('div', id),
  querySelector: sel => {
    if (sel === '.top-right') return topRightEl;
    if (sel === '.score') return createMockElement('div');
    if (sel === '.result-icon') return createMockElement('div');
    if (sel === '.exam-heading p') return createMockElement('p');
    if (sel === '.result-panel') {
      const p = createMockElement('div');
      p.querySelectorAll = () => [createMockElement('p'), createMockElement('p')];
      return p;
    }
    if (sel.startsWith('#')) return elementsMap[sel.slice(1)] || null;
    return createMockElement('div');
  },
  querySelectorAll: sel => [],
  createElement: tag => createMockElement(tag),
  body: createMockElement('body'),
  addEventListener: () => {}
};

const mockWindow = {
  scrollTo: () => {},
  addEventListener: () => {},
  dispatchEvent: () => {},
  location: { hash: '' }
};

const context = {
  window: mockWindow,
  global: mockWindow,
  document: mockDoc,
  location: {hash:''},
  sessionStorage: {getItem(){return null}, setItem(){}, removeItem(){}},
  fetch: async () => ({ok:false, status:401, json:async()=>({})}),
  localStorage: mockLocalStorage,
  console,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  Intl,
  Date,
  Math,
  String,
  Number,
  Boolean,
  Array,
  Object,
  JSON,
  Event: function(type) { this.type = type; },
  renderMathInElement: (el, opts) => { /* mock katex auto-render */ }
};
mockWindow.window = mockWindow;

vm.createContext(context);

// Load files in production order
const files = ['exams-math-10','exams-physics-10','exams-chemistry-10','handbook','auth','app','ui-upgrades','scoring'].map(file => 'dist/' + file + '.js');

files.forEach(f => {
  const code = fs.readFileSync(f, 'utf8');
  vm.runInContext(code, context, { filename: f });
});

console.log('✅ All files loaded into context without error.');
const exams = vm.runInContext('exams', context);
console.log('Total exams loaded:', exams.length);
assert.equal(exams.length, 30);

const auth = context.window.auth;
const card = vm.runInContext('card', context);
const submitExam = vm.runInContext('submitExam', context);


async function verify() {
  assert.equal(auth.isLoggedIn(), false);
  const first = auth.register('Nguyễn Văn An','an10','123456','123456',false);
  assert.ok(first.success);
  const math = exams.find(e=>e.id==='toan-10-de-01');
  assert.match(card(math), /Chưa làm/);
  auth.saveExamResult({id:math.id,title:math.title,subject:math.subject,studentName:first.user.name,
    userId:first.user.id,date:new Date().toISOString(),points:6.75,maxPoints:7,answers:{},total:24,correct:23});
  assert.match(card(math), /Đã làm/);
  assert.match(card(math), /6,75 \/ 7/);
  assert.match(card(math), /btn-card-review/);
  assert.match(card(exams[1]), /Chưa làm/);
  auth.logout();
  const reg = auth.register('Hồ Bảo Ngọc','baongoc','123456','123456',false);
  assert.ok(reg.success);
  assert.match(card(math), /Chưa làm/);
  const chem = exams.find(e=>e.id==='hoahoc-10-de-03');
  vm.runInContext('activeExam = exams.find(e => e.id === "hoahoc-10-de-03"); answers={m0:1,m1:2,"t0-0":true,s0:"12"};',context);
  await submitExam('manual');
  const results = auth.getUserResults(reg.user.id);
  assert.equal(results.length,1);
  assert.equal(results[0].studentName,reg.user.name);
  assert.equal(results[0].id,chem.id);
  assert.equal(results[0].historyEpoch, auth.HISTORY_EPOCH);
  assert.match(card(chem), /Đã làm/);
  await auth.renderStatsView();
  assert.match(capturedHTML.app,/access-denied-card/);
  auth.logout();
  assert.ok(auth.login('admin','123').success);
  await auth.renderStatsView();
  for(const label of ['Thống kê lớp học',reg.user.name,first.user.name]) assert.ok(capturedHTML.app.includes(label), label);
  auth.renderStudentReview(results[0],reg.user);
  for(const label of ['Bài làm của: Hồ Bảo Ngọc','Phần I','Phần II','Phần III','Quay lại Bảng thống kê']) assert.ok(capturedHTML.app.includes(label),label);
  console.log('Auth E2E PASS');
}
verify().catch(error=>{console.error(error);process.exitCode=1});
