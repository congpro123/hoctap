const { chromium } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    // Only the local build is accessible. Never submit answers or contact Firebase.
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://localhost' || !/^\/[\w./-]+$/.test(url.pathname)) return route.abort();
      return route.fulfill({ path: path.join(__dirname, 'dist', url.pathname) });
    });
    await page.goto('http://localhost/index.html');
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 900 });
      for (const mode of ['light', 'dark']) {
        const result = await page.evaluate(async mode => {
          themeManager.set(mode);
          let math = 0, figures = 0, reviewed = 0;
          const failures = [];
          for (const exam of exams) {
            if (!card(exam).includes('Cuối học kì I')) failures.push(exam.id + ' card');
            activeExam = exam;
            answers = {};
            deadline = Date.now() + 3600000;
            renderExam();
            await document.fonts.ready;
            const root = document.querySelector('.exam-main');
            const partCount = [exam.questions,exam.tf,exam.short,exam.essay].filter(section => section.length).length;
            if (root.querySelectorAll('h2.part-heading').length !== partCount) failures.push(exam.id + ' sections');
            if (root.scrollWidth > root.clientWidth + 1) failures.push(exam.id + ' exam overflow');
            const prompts = [
              exam.questions.map(q => q.slice(0,2)),
              exam.tf.map(q => [q.stem, q.items.map(item => item[0])]),
              exam.short.map(q => q.question),
              exam.essay.map(q => q.question)
            ];
            const expressions = value => (JSON.stringify(value).match(/\$\$|\$/g) || []).length / 2;
            const rendered = root.querySelectorAll('.katex').length;
            if (rendered !== expressions(prompts)) failures.push(exam.id + ' KaTeX ' + rendered + '/' + expressions(prompts));
            math += rendered;
            if (root.querySelector('.katex-error')) failures.push(exam.id + ' KaTeX');
            for (const svg of root.querySelectorAll('svg[viewBox][role=img]')) {
              const box = svg.getBoundingClientRect();
              if (!box.width || !box.height || box.width > innerWidth) failures.push(exam.id + ' SVG');
              figures++;
            }
            const score = scoreExam(exam, {});
            renderResult({ ...exam, answers: {}, total: score.total, correct: 0,
              points: 0, maxPoints: score.max, date: new Date().toISOString() });
            await document.fonts.ready;
            const review = document.querySelector('.result-panel');
            const expected = (JSON.stringify([exam.questions, exam.tf, exam.short.map(q => [q.question,q.explanation]), exam.essay]).match(/<svg\b/g) || []).length;
            const solutions = [exam.questions.map(q => q[3]), exam.tf.map(q => q.items.map(it => it[2])),
              exam.short.map(q => q.explanation), exam.essay.map(q => q.solution)];
            const bodies = review.querySelectorAll('#review-list-all .solution-body .katex, .review-essay-section .solution-body .katex');
            if (bodies.length !== expressions(solutions)) failures.push(exam.id + ' solutions ' + bodies.length + '/' + expressions(solutions));
            const images = review.querySelectorAll('#review-list-all svg[role=img], .review-essay-section svg[role=img]');
            if (images.length !== expected || review.querySelector('.katex-error')) failures.push(exam.id + ' review ' + images.length + '/' + expected);
            for (const image of images) {
              const box = image.getBoundingClientRect();
              for (const label of image.querySelectorAll('text')) {
                const rect = label.getBoundingClientRect();
                const offset = Math.max(box.left-rect.left,rect.right-box.right,box.top-rect.top,rect.bottom-box.bottom);
                if (offset>1) failures.push(exam.id + ' ' + image.ariaLabel.slice(0,25) + ' ' + label.textContent.slice(0,35) + ' ' + Math.ceil(offset));
              }
              if (!box.width || !box.height || box.width > innerWidth) failures.push(exam.id + ' review SVG');
            }
            reviewed += images.length;
          }
          return { reviewed, theme: themeManager.get(), count: exams.length, math, figures, failures };
        }, mode);
        console.log(width, result);
        assert.equal(result.theme, mode);
        assert.equal(result.count, 30);
        assert.ok(result.math && result.figures && result.reviewed >= result.figures);
        assert.deepEqual(result.failures, []);
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
