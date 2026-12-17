const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const katex = require('katex');
const source = fs.readFileSync(path.join(__dirname, 'dist/exams-chemistry-10.js'), 'utf8');
const context = vm.createContext({window:{}});
vm.runInContext(source, context);
const exam = context.window.examsChemistry10.find(e => e.id === 'hoahoc-10-de-02');
assert.equal(exam.subject, 'chemistry');
assert.match(exam.source.school, /Bình Chiểu/);
assert.match(exam.source.year, /2024.2025/);
assert.match(exam.source.note, /104/);
assert.equal(exam.questions.length, 12);
assert.equal(exam.tfScoring, 'per-item');
assert.equal(exam.tf.length, 2);
assert.equal(exam.short.length, 0);
assert.deepEqual(Array.from(exam.essay, q => q.points), [1, 1.5, 2, 0.5]);
assert.equal(Array.from(exam.questions, q => 'ABCD'[q[2]]).join(''), 'BCDDCBADABDA');
assert.equal(Array.from(exam.tf, group => Array.from(group.items, it => it[1] ? 'Đ' : 'S').join('')).join(' '), 'SĐSĐ SSĐĐ');
for (const [index, q] of exam.questions.entries()) {
  assert.equal(q.length, 4);
  assert.equal(q[1].length, 4);
  assert.ok(q[0].length > 35, 'MC ' + (index+1));
  assert.ok(q[1].every(opt => opt.length > 1));
}
for (const i of [9,10]) assert.match(exam.questions[i][0], /<svg\b[^>]*viewBox=/);
JSON.stringify(exam, (key,value) => {
  if (typeof value === 'string') {
    assert.equal((value.match(/\$/g) || []).length % 2, 0, key);
    for (const [,math] of value.matchAll(/\$([^$]+)\$/g)) katex.renderToString(math, {throwOnError:true,strict:false});
  }
  return value;
});
console.log('Hóa 02, mã đề 104, câu hỏi, đáp án, thang điểm và hình vẽ đạt.');
