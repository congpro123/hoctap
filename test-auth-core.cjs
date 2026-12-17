const assert = require('node:assert/strict');
// Test unit logic của dist/auth.js
const fs = require('fs');
const vm = require('vm');

// Mock browser environment
const localStorageData = {};
const mockLocalStorage = {
  getItem: (k) => (k in localStorageData ? localStorageData[k] : null),
  setItem: (k, v) => { localStorageData[k] = String(v); },
  removeItem: (k) => { delete localStorageData[k]; },
  clear: () => { Object.keys(localStorageData).forEach(k => delete localStorageData[k]); }
};

const domElements = {};
function createMockEl(tag = 'div') {
  const el = {
    tagName: tag.toUpperCase(),
    innerHTML: '',
    textContent: '',
    style: {},
    classList: {
      _classes: new Set(),
      add: (c) => el.classList._classes.add(c),
      remove: (c) => el.classList._classes.delete(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (el.classList._classes.has(c)) el.classList._classes.delete(c);
          else el.classList._classes.add(c);
        } else if (force) {
          el.classList._classes.add(c);
        } else {
          el.classList._classes.delete(c);
        }
      },
      contains: (c) => el.classList._classes.has(c)
    },
    children: [],
    appendChild: (child) => { el.children.push(child); return child; },
    querySelector: (sel) => null,
    querySelectorAll: (sel) => [],
    addEventListener: () => {},
    dataset: {}
  };
  return el;
}

const mockDoc = {
  addEventListener() {},
  getElementById: (id) => {
    if (!domElements[id]) domElements[id] = createMockEl('div');
    return domElements[id];
  },
  querySelector: (sel) => {
    if (sel === '.top-right') {
      if (!domElements['.top-right']) domElements['.top-right'] = createMockEl('div');
      return domElements['.top-right'];
    }
    return createMockEl('div');
  },
  querySelectorAll: (sel) => [],
  createElement: (tag) => createMockEl(tag),
  body: createMockEl('body')
};

const sandbox = {
  window: {},
  document: mockDoc,
  location: {hash:''},
  sessionStorage: {getItem(){return null}, setItem(){}, removeItem(){}},
  fetch: async () => ({ok:false, status:401, json:async()=>({})}),
  localStorage: mockLocalStorage,
  console,
  setTimeout,
  clearTimeout,
  Intl,
  Date,
  Math,
  String,
  Number,
  Boolean,
  Array,
  Object,
  JSON
};
sandbox.window = sandbox;
sandbox.global = sandbox;

const authCode = fs.readFileSync('dist/auth.js', 'utf8');
vm.createContext(sandbox);
vm.runInContext(authCode, sandbox);

const auth = sandbox.window.auth;
console.log('Auth initialized successfully:', Boolean(auth));

const initial = auth.getUsers();
assert.equal(initial.filter(user => user.role === 'admin').length, 1);
assert.equal(initial.filter(user => user.role === 'student').length, 2);
assert.equal(auth.isLoggedIn(), false);
assert.equal(auth.getAllResults().length, 0);
const register = () => auth.register('Vũ Minh Đức', 'ducvu', '123456', '123456', false);
const student = register();
assert.ok(student.success);
assert.equal(auth.getUsers().length, initial.length + 1);
assert.equal(register().success, false);
auth.logout();
assert.equal(auth.login('ducvu','invalid').success, false);
assert.ok(auth.login('ducvu','123456').success);
assert.equal(auth.getCurrentUser().username, 'ducvu');
const examId = 'toan-10-de-01';
assert.equal(auth.getExamStatus(examId).hasDone, false);
for (const points of [6.75, 4]) {
  auth.saveExamResult({id:examId, userId:student.user.id, points, maxPoints:7,
    date:new Date(Date.now()+1000*points).toISOString()});
}
assert.equal(auth.getUserResults(student.user.id).length, 2);
assert.equal(auth.getExamStatus(examId).bestResult.points, 6.75);
auth.logout();
assert.ok(auth.register('Học Sinh Hai','student2','123456','123456',false).success);
assert.equal(auth.getExamStatus(examId).hasDone, false);
assert.equal(auth.getUserResults(auth.getCurrentUser().id).length, 0);
console.log('Auth core PASS');
