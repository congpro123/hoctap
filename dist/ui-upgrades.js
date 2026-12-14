// Mở rộng kho đề, trang chủ ôn tập, điều hướng môn học và xem lại lịch sử làm bài.
const uiPointText = n => Number(n || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const uiIcon = (name, cls = 'ui-icon') => `<span class="${cls} nav-icon-mask" style="--nav-icon:url('vendor/tabler/icons/${name}.svg')" aria-hidden="true"></span>`;

const SUBJECT_META = {
  0: { key: 'math', code: 'TO', label: 'Toán', full: 'Toán 10', desc: 'Mệnh đề, tập hợp và hệ thức lượng' },
  1: { key: 'physics', code: 'VL', label: 'Vật lý', full: 'Vật lý 10', desc: 'Đo lường và chuyển động' },
  2: { key: 'informatics', code: 'TH', label: 'Tin học', full: 'Tin học 10', desc: 'Đang cập nhật bộ đề' },
  3: { key: 'agriculture', code: 'CN', label: 'Công nghệ nông nghiệp', full: 'Công nghệ nông nghiệp 10', desc: 'Trồng trọt, đất và giá thể' },
  4: { key: 'english', code: 'TA', label: 'Tiếng Anh', full: 'Tiếng Anh 10', desc: 'REVIEW 1 · Ngữ pháp và kỹ năng' },
  5: { key: 'chemistry', code: 'HH', label: 'Hóa học', full: 'Hóa học 10', desc: 'Nguyên tử và bảng tuần hoàn' },
  6: { key: 'history', code: 'LS', label: 'Lịch sử', full: 'Lịch sử 10', desc: 'Sử học và các nền văn minh cổ đại' }
};

const ACTIVE_HOME_SUBJECTS = [0, 1, 5, 4, 3, 6];

function readActiveDraft() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem('hoctap-draft');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.id) return null;
    const exam = exams.find(e => e.id === parsed.id && !e.originalPdf);
    return exam ? { draft: parsed, exam } : null;
  } catch (_) {
    return null;
  }
}

function examAttemptCount(examId) {
  if (!window.auth || typeof window.auth.getAllResults !== 'function') return 0;
  return window.auth.getAllResults().reduce((count, result) => count + (result && result.id === examId ? 1 : 0), 0);
}

function card(e) {
  const labels = {
    math: 'Toán 10',
    physics: 'Vật lý 10',
    chemistry: 'Hóa học 10',
    english: 'Tiếng Anh 10',
    agriculture: 'Công nghệ nông nghiệp 10',
    history: 'Lịch sử 10',
    informatics: 'Tin học 10'
  };
  const totalAttempts = examAttemptCount(e.id);
  let status = '<span class="exam-status-badge pending">Chưa làm</span>';
  let action = `<button class="primary" data-start="${esc(e.id)}">Làm bài</button>`;
  if (e.originalPdf) {
    status = `<span class="exam-status-badge pending">Đề nguyên gốc · ${Number(e.pageCount) || 1} trang</span>`;
    action = `<button class="primary" data-start="${esc(e.id)}">Xem đề</button>`;
  } else if (window.auth && typeof window.auth.getExamStatus === 'function') {
    const st = window.auth.getExamStatus(e.id);
    if (st?.hasDone && st.bestResult) {
      const best = st.bestResult;
      status = `<span class="exam-status-badge completed">Đã làm · <b class="best-score-badge">${uiPointText(best.points)} / ${uiPointText(best.maxPoints)}</b></span>`;
      action = `<div class="card-action-group"><button class="secondary btn-card-review" data-review-exam="${esc(e.id)}">Xem lại</button><button class="primary" data-start="${esc(e.id)}">Làm lại</button></div>`;
    }
  }
  const partSpans = [
    e.questions.length ? `<span>${uiIcon('list-check')} ${e.questions.length} nhiều lựa chọn</span>` : '',
    e.tf.length ? `<span>${e.tf.length} đúng/sai</span>` : '',
    e.short.length ? `<span>${e.short.length} trả lời ngắn</span>` : '',
    e.essay?.length ? `<span>${e.essay.length} tự luận</span>` : ''
  ].filter(Boolean).join('');

  return `<article class="exam-card" data-subject="${esc(e.subject)}"><div class="exam-body"><div class="card-top"><span class="subject-pill">${labels[e.subject] || 'Lớp 10'}</span><span class="card-code">${esc(e.id)}</span></div><h3>${esc(e.title)}</h3><div class="meta"><span>${uiIcon('clock')} ${e.minutes} phút</span>${partSpans}<span class="exam-total-attempts" title="Tổng số lượt đã nộp bài của đề này">${uiIcon('users')} ${totalAttempts} lượt làm</span></div>${sourceLine(e)}</div><div class="exam-actions">${status}${action}</div></article>`;
}

function tiles() {
  return `<div class="subject-grid">${subjects.map((s, i) => {
    const meta = SUBJECT_META[i] || { key: 'informatics', code: 'TH', label: s[0] };
    const count = exams.filter(e => e.subject === meta.key).length;
    return `<button class="subject-tile" data-subject="${meta.key}" data-subjectto="${i}"><span class="tile-icon">${meta.code}</span><b>${meta.label}</b><small>${count ? `${count} đề thi` : 'Sắp cập nhật đề thi'}</small></button>`;
  }).join('')}</div>`;
}

function home() {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('home')) return;

  const activeGroups = ACTIVE_HOME_SUBJECTS.map(index => ({ index, ...SUBJECT_META[index] }));
  const featured = activeGroups.map(g => exams.find(e => e.subject === g.key)).filter(Boolean);
  const activeDraft = readActiveDraft();

  const draftBannerHtml = activeDraft ? `
    <section class="draft-resume-banner" aria-label="Bài thi đang làm dở">
      <div>
        <strong>Tiếp tục bài đang làm: ${esc(activeDraft.exam.title)}</strong>
        <span>Bài làm trước đó đã được lưu tự động trên trình duyệt này.</span>
      </div>
      <div class="draft-resume-actions">
        <button class="btn btn-primary" data-start="${esc(activeDraft.exam.id)}">Tiếp tục làm bài ${uiIcon('arrow-right', 'button-icon')}</button>
      </div>
    </section>
  ` : '';

  const courseRowsHtml = activeGroups.map(g => {
    const subjectExams = exams.filter(e => e.subject === g.key);
    const totalCount = subjectExams.length;
    let doneCount = 0;
    if (typeof window !== 'undefined' && window.auth && typeof window.auth.getExamStatus === 'function') {
      doneCount = subjectExams.filter(ex => window.auth.getExamStatus(ex.id)?.hasDone).length;
    }
    const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
    return `<button class="course-row" data-subject="${g.key}" data-subjectto="${g.index}">
      <span class="course-mark">${g.code}</span>
      <span class="course-description">
        <strong>${g.label}</strong>
        <small>${g.desc}</small>
        <span class="subject-progress-bar" role="progressbar" aria-label="Tiến độ ${g.label}" aria-valuenow="${doneCount}" aria-valuemin="0" aria-valuemax="${totalCount}"><span style="width:${pct}%"></span></span>
      </span>
      <span class="course-count">${doneCount}/${totalCount} đề</span>
      ${uiIcon('arrow-right', 'row-arrow')}
    </button>`;
  }).join('');

  app.innerHTML = `<div class="content dashboard-page">
    <div class="workspace-heading">
      <div>
        <h1>Không gian ôn tập lớp 10</h1>
        <p>Chọn môn học, tra cứu kiến thức trọng tâm và luyện đề theo đúng cấu trúc kiểm tra Học kì I.</p>
      </div>
      <button class="btn btn-primary" data-viewto="subjects">Vào kho đề thi ${uiIcon('arrow-right', 'button-icon')}</button>
    </div>
    ${draftBannerHtml}
    <section class="summary-strip" aria-label="Tổng quan kho học tập">
      <div><span>Đề thi trong kho</span><strong>${exams.length}</strong></div>
      <div><span>Môn có đề luyện</span><strong>${new Set(exams.map(e => e.subject)).size}<small> / 7 môn</small></strong></div>
      <div><span>Lượt thi đã hoàn thành</span><strong>${saved().length}</strong></div>
    </section>
    <div class="overview-grid">
      <section class="card course-panel">
        <div class="card-header">
          <h2 class="card-title">Môn đang ôn tập</h2>
          <button class="text-link" data-viewto="subjects">Xem kho đề</button>
        </div>
        <div class="course-list">${courseRowsHtml}</div>
        <div class="card-footer">
          <span>Kiểm tra giữa Học kì I</span>
          <button class="text-link" data-viewto="subjects">Tất cả 7 môn ${uiIcon('arrow-right')}</button>
        </div>
      </section>
      <section class="card handbook-feature-banner">
        <div class="card-header">
          <h2 class="card-title">Sổ tay kiến thức &amp; Thi đua</h2>
          ${uiIcon('book-2')}
        </div>
        <div class="card-body">
          <p class="handbook-intro">Tra cứu nhanh công thức, ngữ pháp trọng tâm theo từng môn và theo dõi bảng xếp hạng thi đua của lớp.</p>
          <div class="handbook-shortcuts">
            ${activeGroups.map(g => `<a href="#handbook-${g.key}"><span>${g.label}</span>${uiIcon('arrow-right', 'row-arrow')}</a>`).join('')}
            <a href="#ranking"><span>${uiIcon('trophy')} Bảng xếp hạng lớp</span>${uiIcon('arrow-right', 'row-arrow')}</a>
          </div>
        </div>
        <div class="card-footer">
          <a class="text-link" href="#handbook">Mở sổ tay kiến thức ${uiIcon('arrow-right')}</a>
          <a class="text-link" href="#ranking">Xem xếp hạng ${uiIcon('arrow-right')}</a>
        </div>
      </section>
    </div>
    <section class="recent-section">
      <div class="section-head">
        <div>
          <h2>Đề luyện theo môn</h2>
          <p>Mỗi môn một đề tiêu biểu để bắt đầu nhanh. Xem toàn bộ kho đề khi cần luyện thêm.</p>
        </div>
        <button class="text-link" data-viewto="subjects">Tất cả ${exams.length} đề ${uiIcon('arrow-right')}</button>
      </div>
      <div class="cards exam-list">${featured.map(card).join('')}</div>
    </section>
  </div>`;
  setNav('home');
}

function catalog(index) {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('subjects')) return;
  const meta = index === undefined ? null : SUBJECT_META[index];
  const subjectKey = meta ? meta.key : null;
  const list = index === undefined ? exams : exams.filter(e => e.subject === subjectKey);
  const name = index === undefined ? 'Kho đề thi' : (meta ? meta.label : subjects[index][0]);
  const filterItems = [
    [0, 'Toán'],
    [1, 'Vật lý'],
    [5, 'Hóa học'],
    [4, 'Tiếng Anh'],
    [3, 'Công nghệ NN'],
    [6, 'Lịch sử']
  ];

  app.innerHTML = `<div class="content">
    <div class="page-heading">
      <div>
        <h1>${name}</h1>
        <p>${list.length ? `${list.length} bài luyện lớp 10 · Xem cấu trúc từng bài trên thẻ đề và lời giải sau khi nộp.` : 'Môn học này đang được cập nhật đề thi.'}</p>
      </div>
      ${subjectKey && subjectKey !== 'informatics' ? `<a href="#handbook-${subjectKey}" class="secondary handbook-quick-btn">${uiIcon('book-2')} Xem sổ tay kiến thức ${name} ${uiIcon('arrow-right')}</a>` : ''}
    </div>
    ${index === undefined ? `<div class="filter-row"><button class="filter active" data-viewto="subjects">Tất cả</button>${filterItems.map(([i, n]) => `<button class="filter" data-subjectto="${i}">${n} (${exams.filter(e => e.subject === SUBJECT_META[i].key).length})</button>`).join('')}</div>` : ''}
    ${list.length ? `<div class="catalog-toolbar"><label class="catalog-search">${uiIcon('search')}<input class="form-control" type="search" data-exam-search aria-label="Tìm đề thi" placeholder="Tìm tên đề, trường hoặc tỉnh…"></label><span class="catalog-count" data-catalog-count aria-live="polite">${list.length} đề thi</span></div><div class="cards exam-list">${list.map(card).join('')}</div><div class="catalog-empty notice" data-catalog-empty hidden>Không tìm thấy đề phù hợp. Hãy thử tên trường, tỉnh hoặc từ khóa khác.</div>` : `<div class="notice"><b>Đề thi đang được cập nhật</b>Môn ${name} chưa có bộ đề.<br><br><button class="primary" data-viewto="subjects">Xem kho đề ${uiIcon('arrow-right', 'button-icon')}</button></div>`}
    ${index === undefined ? `<section class="lower-section"><div class="section-head"><h2>Danh sách môn học</h2></div>${tiles()}</section>` : ''}
  </div>`;
  setNav(index === undefined ? 'subjects' : 'subject-' + index);
}

function history() {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('history')) return;
  const allItems = saved();
  const currentUser = (typeof window !== 'undefined' && window.auth && typeof window.auth.getCurrentUser === 'function') ? window.auth.getCurrentUser() : null;
  const items = currentUser ? allItems.filter(x => x.userId === currentUser.id || (!x.userId && currentUser.id === 'u-an')) : allItems;
  const isAdmin = Boolean(typeof window !== 'undefined' && window.auth && currentUser && window.auth.isAdmin(currentUser));

  app.innerHTML = `<div class="content">
    <div class="page-heading">
      <div>
        <h1>Lịch sử làm bài</h1>
        <p>Kết quả và đáp án đã chọn được lưu trên trình duyệt của thiết bị này. Bấm “Xem câu sai” để ôn lại bài đã làm.</p>
      </div>
    </div>
    ${currentUser ? `
      <div class="history-user-info-banner">
        <span>${isAdmin ? 'Quản trị viên' : 'Học sinh'}: <b>${esc(currentUser.name)}</b> (@${esc(currentUser.username)})</span>
        <div class="history-actions">
          <button class="secondary btn-sm" id="btn-hist-switch">Đổi tài khoản</button>
          ${isAdmin ? `<a href="#stats" class="primary btn-sm">${uiIcon('chart-bar', 'button-icon')} Thống kê cả lớp ${uiIcon('arrow-right', 'button-icon')}</a>` : ''}
        </div>
      </div>
    ` : ''}
    ${items.length ? `<div class="history-list">${items.map(x => {
      const realIdx = allItems.indexOf(x);
      const timeHtml = x.timeSpentText
        ? ` · ${uiIcon('clock')} Làm trong: <b>${esc(x.timeSpentText)}</b>`
        : (x.timeSpent ? ` · ${uiIcon('clock')} Làm trong: <b>${Math.ceil(x.timeSpent / 60)} phút</b>` : '');
      return `<div class="history-item"><div><strong>${esc(x.title)}</strong><small>${formatDate(x.date)}${timeHtml} · ${x.reason === 'time' ? 'Hết giờ' : 'Đã nộp bài'} · ${Math.max(0, x.total - x.correct)} ý sai hoặc bỏ trống · Thí sinh: ${esc(x.studentName || (currentUser ? currentUser.name : 'Học sinh'))}</small></div><div class="history-actions"><span class="history-score">${x.correct}/${x.total}</span><button class="secondary" data-review="${realIdx}">Xem câu sai ${uiIcon('arrow-right')}</button></div></div>`;
    }).join('')}</div>` : `<div class="notice"><b>Chưa có bài thi nào cho tài khoản ${currentUser ? esc(currentUser.name) : ''}</b>Hãy thử một bộ đề để bắt đầu theo dõi kết quả.<br><br><button class="primary" data-viewto="subjects">Khám phá đề thi ${uiIcon('arrow-right', 'button-icon')}</button></div>`}
  </div>`;
  setNav('history');
  const swBtn = document.getElementById('btn-hist-switch');
  if (swBtn && window.auth) swBtn.onclick = () => window.auth.openModal('login');
}

function reviewPast(index) {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('history')) return;
  const r = saved()[index];
  if (!r) return history();
  const e = typeof historicalExamForResult === 'function' ? historicalExamForResult(r) : exams.find(x => x.id === r.id);
  if (!e) {
    app.innerHTML = `<div class="content"><div class="notice"><b>Không tìm thấy bộ đề gốc</b>Điểm của bài vẫn được lưu: ${r.correct}/${r.total}.<br><br><button class="primary" data-viewto="history">Về lịch sử</button></div></div>`;
    return setNav('history');
  }
  const a = r.answers || {};
  const legacy = r.total === e.questions.length;
  const wrong = [];
  const all = [];

  (e.questions || []).forEach((q, i) => {
    const chosen = a['m' + i] ?? a[i];
    const ok = chosen !== undefined && chosen === q[2];
    const optionsHtml = Array.isArray(q[1]) && q[1].length ? `<div class="review-options-list">${q[1].map((opt, idx) => {
      const isKey = idx === q[2];
      const isChosen = idx === chosen;
      const cls = isKey ? 'review-option-row key-correct' : (isChosen && !ok ? 'review-option-row user-wrong' : 'review-option-row');
      const mark = isKey ? uiIcon('check') : (isChosen && !ok ? uiIcon('x') : '');
      return `<div class="${cls}"><b>${'ABCD'[idx]}.</b> <span>${esc(cleanOptionText(opt))}</span> <span style="margin-left:auto;">${mark}</span></div>`;
    }).join('')}</div>` : '';
    const statusHtml = `<div class="review-status-row">
      ${ok ? `<span class="badge-user-ans correct">${uiIcon('check')} Bạn đã chọn đúng (${'ABCD'[chosen]})</span>` : chosen === undefined ? `<span class="badge-user-ans unanswered">${uiIcon('alert-circle')} Bạn chưa chọn câu này (Bỏ trống · 0 điểm)</span>` : `<span class="badge-user-ans wrong">${uiIcon('x')} Bạn đã chọn: ${'ABCD'[chosen]}. ${esc(cleanOptionText(q[1][chosen]))}</span>`}
      <span class="badge-correct-ans">${uiIcon('check')} Đáp án chuẩn: ${'ABCD'[q[2]]}. ${esc(cleanOptionText(q[1][q[2]]))}</span>
    </div>`;
    const explainText = q[3] || 'Áp dụng định nghĩa và kiến thức chuẩn trong chương trình SGK Lớp 10 để giải ra đáp án đúng.';
    const solutionHtml = `<div class="solution-box theme-study">
      <div class="solution-header">💡 HƯỚNG DẪN GIẢI CHI TIẾT (KIẾN THỨC LỚP 10):</div>
      <div class="solution-body">${explainText}</div>
    </div>`;
    const cardHtml = `<div class="review-item">
      <div class="review-item-header">
        <span class="review-part-tag">Phần I · Trắc nghiệm</span>
        <span class="review-item-number">Câu ${i + 1}</span>
      </div>
      <div class="review-q-text"><b>Câu ${i + 1}.</b> ${q[0]}</div>
      ${optionsHtml}
      ${statusHtml}
      ${solutionHtml}
    </div>`;
    all.push(cardHtml);
    if (!ok) wrong.push(cardHtml);
  });

  if (!legacy) {
    const isTrue = v => (v === true || v === 'true' || v === 'Đúng' || v === 'đúng');
    const isMatch = (u, exp) => u !== undefined && u !== null && isTrue(u) === isTrue(exp);
    (e.tf || []).forEach((q, i) => {
      (q.items || []).forEach((item, j) => {
        const chosen = a['t' + i + '-' + j];
        const ok = isMatch(chosen, item[1]);
        const expTrue = isTrue(item[1]);
        const statusHtml = `<div class="review-status-row">
          ${ok ? `<span class="badge-user-ans correct">${uiIcon('check')} Bạn chọn: ${chosen ? 'ĐÚNG' : 'SAI'} (Chính xác)</span>` : chosen === undefined ? `<span class="badge-user-ans unanswered">${uiIcon('alert-circle')} Chưa chọn ý này (Bỏ trống · 0 điểm)</span>` : `<span class="badge-user-ans wrong">${uiIcon('x')} Bạn chọn: ${chosen ? 'ĐÚNG' : 'SAI'}</span>`}
          <span class="badge-correct-ans">${uiIcon('check')} Khẳng định này là: <b>${expTrue ? 'ĐÚNG' : 'SAI'}</b></span>
        </div>`;
        const explainText = item[2] || (expTrue ? 'Khẳng định này là ĐÚNG theo kiến thức lý thuyết và định lý trong SGK Lớp 10.' : 'Khẳng định này là SAI theo kiến thức lý thuyết và định lý trong SGK Lớp 10.');
        const solutionHtml = `<div class="solution-box theme-study">
          <div class="solution-header">💡 HƯỚNG DẪN GIẢI CHI TIẾT (KIẾN THỨC LỚP 10):</div>
          <div class="solution-body">${explainText}</div>
        </div>`;
        const cardHtml = `<div class="review-item">
          <div class="review-item-header">
            <span class="review-part-tag">Phần II · Đúng / Sai</span>
            <span class="review-item-number">Câu ${i + 1} – Ý ${'abcd'[j]})</span>
          </div>
          <div class="review-stem-box">
            <div class="review-stem-title">📖 Đề bài chung (Câu ${i + 1}):</div>
            <div class="review-stem-content">${q.stem}</div>
          </div>
          <div class="review-q-text"><b>Ý ${'abcd'[j]}):</b> ${cleanItemText(item[0])}</div>
          ${statusHtml}
          ${solutionHtml}
        </div>`;
        all.push(cardHtml);
        if (!ok) wrong.push(cardHtml);
      });
    });

    (e.short || []).forEach((q, i) => {
      const chosen = a['s' + i];
      const ok = shortCorrect(chosen, q.answer);
      const statusHtml = `<div class="review-status-row">
        ${ok ? `<span class="badge-user-ans correct">${uiIcon('check')} Bạn điền: ${esc(chosen)} (Chính xác)</span>` : chosen === undefined || String(chosen).trim() === '' ? `<span class="badge-user-ans unanswered">${uiIcon('alert-circle')} Chưa điền đáp án (Bỏ trống · 0 điểm)</span>` : `<span class="badge-user-ans wrong">${uiIcon('x')} Bạn đã điền: ${esc(chosen)}</span>`}
        <span class="badge-correct-ans">${uiIcon('check')} Đáp án chuẩn: <b>${esc(q.answer)}${q.unit ? ' ' + esc(q.unit) : ''}</b></span>
      </div>`;
      const explainText = q.explain || q.explanation || 'Áp dụng các định luật và công thức tính toán theo chuẩn kiến thức Lớp 10 để giải ra kết quả trên.';
      const solutionHtml = `<div class="solution-box theme-study">
        <div class="solution-header">💡 HƯỚNG DẪN GIẢI CHI TIẾT (KIẾN THỨC LỚP 10):</div>
        <div class="solution-body">${explainText}</div>
      </div>`;
      const cardHtml = `<div class="review-item">
        <div class="review-item-header">
          <span class="review-part-tag">Phần III · Trả lời ngắn</span>
          <span class="review-item-number">Câu ${i + 1}</span>
        </div>
        <div class="review-q-text"><b>Câu ${i + 1}.</b> ${q.text || q.question}</div>
        ${statusHtml}
        ${solutionHtml}
      </div>`;
      all.push(cardHtml);
      if (!ok) wrong.push(cardHtml);
    });
  }

  const essayCards = [];
  if (Array.isArray(e.essay) && e.essay.length > 0) {
    e.essay.forEach((essay, i) => {
      const userWork = a['tl' + i];
      const hasWork = userWork !== undefined && String(userWork).trim() !== '';
      const mode = a['tlMode' + i] === 'draft' ? 'draft' : 'ai';
      essayCards.push(`
        <div class="review-item" id="review-essay-${i}">
          <div class="review-item-header">
            <span class="review-part-tag">Phần IV · Tự luận</span>
            <span class="review-item-number">${esc(essay.title || `Câu ${i + 1}`)}</span>
          </div>
          <div class="review-q-text"><b>${esc(essay.title || `Câu ${i + 1}.`)}</b> ${essay.question}</div>
          <div class="student-essay-box">
            <div style="font-size:var(--text-xs);font-weight:700;color:var(--ink-secondary);margin-bottom:6px;">${mode === 'draft' ? 'Làm ra giấy nháp — không chấm AI' : 'Bài làm đã nhập trên web:'}</div>
            <div style="white-space:pre-wrap;color:var(--ink-primary);">${mode === 'draft' ? '<span style="color:var(--ink-muted);font-style:italic;">Không gửi bài làm tới Gemini; tự đối chiếu lời giải bên dưới.</span>' : (hasWork ? esc(userWork) : '<span style="color:var(--ink-muted);font-style:italic;">Bỏ qua ô nhập / làm ra giấy nháp</span>')}</div>
          </div>
          ${mode === 'ai' && typeof essayGradeResultHtml === 'function' ? essayGradeResultHtml(i, a) : ''}
          <div class="solution-box theme-study">
            <div class="solution-header">${e.subject === 'english' ? 'LỜI GIẢI VÀ ĐÁP ÁN:' : 'HƯỚNG DẪN GIẢI CHI TIẾT & BAREM ĐIỂM CHẤM:'}</div>
            <div class="solution-body">${essay.solution || 'Áp dụng định lý và kiến thức SGK để trình bày lời giải.'}</div>
          </div>
        </div>
      `);
    });
  }

  const essaySectionHtml = essayCards.length > 0 ? `
    <div class="review-essay-section">
      <div class="section-head">
        <div>
          <h2>Phần IV · Tự luận (${essayCards.length} câu)</h2>
          <p>Xem nhận xét của Gemini cho các câu đã chọn chấm AI, hoặc tự đối chiếu barem với những câu làm ra giấy.</p>
        </div>
      </div>
      <div class="review-essay-list">${essayCards.join('')}</div>
    </div>
  ` : '';

  const filterBarHtml = wrong.length > 0 ? `<div class="review-toggle-bar">
    <button type="button" class="tab-btn active" data-review-filter="wrong">Chỉ câu sai &amp; cần ôn lại (${wrong.length})</button>
    <button type="button" class="tab-btn" data-review-filter="all">Xem tất cả câu &amp; lời giải (${all.length})</button>
  </div>` : '';

  const listContainerHtml = wrong.length > 0 ? `
    <div id="review-list-wrong">${wrong.join('')}</div>
    <div id="review-list-all" style="display:none;">${all.join('')}</div>
  ` : `
    <div class="notice" style="background:var(--state-success-bg);border-color:var(--state-success-border);color:var(--state-success);margin:20px 0;">
      <b>${uiIcon('check')} Chúc mừng! Bạn không có câu sai nào!</b>
      <p style="margin:6px 0 0;color:var(--state-success);">Bạn đã trả lời đúng toàn bộ các câu hỏi trong đề này.</p>
    </div>
    <div class="section-head" style="margin-top:24px;"><h2>Toàn bộ lời giải chi tiết (Lớp 10)</h2></div>
    <div id="review-list-all">${all.join('')}</div>
  `;

  const timeDetail = r.timeSpentText
    ? ` · ${uiIcon('clock')} Thời gian làm bài: <b>${esc(r.timeSpentText)}</b>`
    : (r.timeSpent ? ` · ${uiIcon('clock')} Thời gian làm bài: <b>${Math.ceil(r.timeSpent / 60)} phút</b>` : '');

  app.innerHTML = `<div class="content"><div class="result-panel"><div class="result-icon">${uiIcon('book-2')}</div><h1>Xem lại bài đã làm</h1><p>${esc(r.title)} · ${formatDate(r.date)}${timeDetail}</p><div class="score">${r.correct}/${r.total}</div><p>${wrong.length} ý sai hoặc bỏ trống${legacy ? ' · Bài cũ chỉ có phần nhiều lựa chọn' : ''}</p>${sourceLine(e)}<div class="review-actions"><button class="secondary" data-viewto="history">Về lịch sử làm bài</button><button class="primary" data-start="${esc(e.id)}">${uiIcon('refresh', 'button-icon')} Làm lại đề này</button></div>${filterBarHtml}<div class="review">${listContainerHtml}${essaySectionHtml}</div></div></div>`;
  setNav('result');
  window.scrollTo(0, 0);
  if (typeof tryRenderKatex === 'function') {
    tryRenderKatex(app);
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-review]');
  if (button) reviewPast(Number(button.dataset.review));
  const revExamBtn = event.target.closest('[data-review-exam]');
  if (revExamBtn) {
    const examId = revExamBtn.dataset.reviewExam;
    const all = saved();
    const currentUser = (typeof window !== 'undefined' && window.auth && typeof window.auth.getCurrentUser === 'function') ? window.auth.getCurrentUser() : null;
    let idx = all.findIndex(r => r.id === examId && (!currentUser || r.userId === currentUser.id || (!r.userId && currentUser.id === 'u-an')));
    if (idx === -1) idx = all.findIndex(r => r.id === examId);
    if (idx !== -1) reviewPast(idx);
    else if (window.auth) window.auth.openModal('login');
    return;
  }
  const filterBtn = event.target.closest('[data-review-filter]');
  if (filterBtn) {
    const filter = filterBtn.dataset.reviewFilter;
    document.querySelectorAll('[data-review-filter]').forEach(b => {
      b.classList.toggle('active', b === filterBtn);
    });
    const wList = document.getElementById('review-list-wrong');
    const aList = document.getElementById('review-list-all');
    if (wList && aList) {
      if (filter === 'all') { wList.style.display = 'none'; aList.style.display = 'block'; }
      else { wList.style.display = 'block'; aList.style.display = 'none'; }
    }
  }
});

if (typeof location !== 'undefined' && location.hash) {
  const h = location.hash;
  if (h === '#history') history();
  else if (h === '#ranking' && typeof window !== 'undefined' && typeof window.renderLeaderboardView === 'function') window.renderLeaderboardView();
  else if (h === '#stats') { if (window.auth) window.auth.renderStatsView(); }
  else if (h.startsWith('#subject-')) catalog(Number(h.split('-')[1]));
  else if (h === '#subjects') catalog();
  else if (h === '#handbook' || h.startsWith('#handbook-')) {
    const part = h.replace('#handbook', '').replace(/^-/, '');
    if (typeof renderHandbook === 'function') renderHandbook(part || 'all');
  }
  else home();
} else {
  home();
}

// Filter the current catalog without changing exam data or answers.
document.addEventListener('input', event => {
  if (!event.target.matches?.('[data-exam-search]')) return;
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const query = normalize(event.target.value.trim());
  let count = 0;
  document.querySelectorAll('#app .exam-list .exam-card').forEach(row => {
    row.hidden = !normalize(row.textContent).includes(query);
    if (!row.hidden) count++;
  });
  const label = document.querySelector('[data-catalog-count]');
  if (label) label.textContent = count + ' đề thi';
  const empty = document.querySelector('[data-catalog-empty]');
  if (empty) empty.hidden = count !== 0;
});
