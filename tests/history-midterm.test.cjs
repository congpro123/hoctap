const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// The midterm history bank has been retired. Test what the production entry point
// actually loads instead of importing its former question generator.
const root = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = Array.from(html.matchAll(/<script\s+[^>]*src=["']([^"'?]+)/gi), m => m[1]);
assert.ok(!scripts.some(file => /history-midterm|handbook-history|supplied_exams|dedup\.js/.test(file)));
const banks = scripts.filter(file => /^exams-/.test(file));
assert.deepEqual(banks, ['exams-math-10.js','exams-physics-10.js','exams-chemistry-10.js']);
const context = vm.createContext({window: {}});
for (const file of banks) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context);
}
const entries = Object.values(context.window).flat();
assert.equal(entries.length, 30);
assert.equal(new Set(entries.map(exam => exam.id)).size, 30);
const sources = new Set();
const questions = new Set();
for (const exam of entries) {
  assert.ok(['math','physics','chemistry'].includes(exam.subject));
  const slug = decodeURIComponent(new URL(exam.source.url).pathname);
  assert.doesNotMatch(slug, /giua-|midterm|lich-su|gk1/i);
  assert.match(slug, /(?:hoc-k[iy]|cuoi-k[iy])-1-/i, exam.id);
  assert.ok(!sources.has(slug), exam.id);
  sources.add(slug);
  for (const [stem, options] of exam.questions) {
    // The diagram and options are part of the question. Keep them, ignore option order.
    const key = JSON.stringify([stem,[...options].sort()]).normalize('NFC').toLowerCase().replace(/\s+/g,'');
    assert.ok(!questions.has(key), exam.id + ' trùng câu ' + stem.slice(0,60));
    questions.add(key);
  }
}
console.log('Không nạp đề Lịch sử hoặc ngân hàng giữa kì. Kiểm tra 30 đường dẫn nguồn đạt.');
