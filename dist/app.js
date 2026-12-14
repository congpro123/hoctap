const subjects = [
  ['Toán', 'TO', 'var(--subject-math-tint)', 'var(--subject-math-ink)', 'math'],
  ['Vật lý', 'VL', 'var(--subject-physics-tint)', 'var(--subject-physics-ink)', 'physics'],
  ['Tin học', 'TH', 'var(--subject-informatics-tint)', 'var(--subject-informatics-ink)', 'informatics'],
  ['Công nghệ nông nghiệp', 'CN', 'var(--subject-agriculture-tint)', 'var(--subject-agriculture-ink)', 'agriculture'],
  ['Tiếng Anh', 'TA', 'var(--subject-english-tint)', 'var(--subject-english-ink)', 'english'],
  ['Hóa học', 'HH', 'var(--subject-chemistry-tint)', 'var(--subject-chemistry-ink)', 'chemistry'],
  ['Lịch sử', 'LS', 'var(--subject-history-tint)', 'var(--subject-history-ink)', 'history']
];

function examUiIcon(name, size = 16) {
  return `<span class="ui-icon-mask" style="display:inline-block;width:${size}px;height:${size}px;flex:none;background-color:currentColor;mask:url('vendor/tabler/icons/${name}.svg') center/contain no-repeat;-webkit-mask:url('vendor/tabler/icons/${name}.svg') center/contain no-repeat;vertical-align:middle;" aria-hidden="true"></span>`;
}

// Hàm lọc bỏ tiền tố trùng lặp 'A.', 'B.', 'C.', 'D.' hoặc 'a)', 'b)', 'c)', 'd)'
function cleanOptionText(text) {
  if (!text) return '';
  const value = String(text).trim();
  // "a." có thể là chính nội dung đáp án, không phải nhãn cần loại bỏ.
  return value.replace(/^[A-Da-d][\)\.\:\-]\s*(?=\S)/, '').trim();

}

function cleanItemText(text) {
  if (!text) return '';
  return String(text).replace(/^[a-dA-D][\)\.\:\-]\s*/, '').trim();
}

const isTfTrue = v => (v === true || v === 'true' || v === 'Đúng' || v === 'đúng');
const isTfMatch = (user, expected) => user !== undefined && user !== null && isTfTrue(user) === isTfTrue(expected);

// Hàm chuẩn hóa dữ liệu đề thi tự động tương thích
function normalizeExam(e) {
  if (!e.source) {
    e.source = {
      school: e.school || 'Đề thi chuẩn',
      province: e.province || '',
      year: e.year || '',
      url: e.sourceUrl || '#',
      note: 'Chuẩn ma trận Bộ GD&ĐT 2026–2027'
    };
  }
  if (!e.minutes && e.duration) e.minutes = e.duration;
  if (!e.minutes) e.minutes = e.subject === 'math' ? 90 : 45;
  if (!e.description) {
    e.description = `Bộ đề kiểm tra giữa Học kì I môn ${e.subject === 'math' ? 'Toán 10' : e.subject === 'chemistry' ? 'Hóa học 10' : e.subject === 'english' ? 'Tiếng Anh 10' : e.subject === 'history' ? 'Lịch sử 10' : e.subject === 'agriculture' ? 'Công nghệ nông nghiệp 10' : 'Vật lý 10'}.`;
  }
  
  const letterMap = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
  if (Array.isArray(e.questions)) {
    e.questions.forEach(q => {
      if (typeof q[2] === 'string' && letterMap[q[2].toUpperCase()] !== undefined) {
        q[2] = letterMap[q[2].toUpperCase()];
      }
      if (Array.isArray(q[1])) {
        q[1] = q[1].map(cleanOptionText);
      }
    });
  } else {
    e.questions = [];
  }

  if (Array.isArray(e.tf)) {
    e.tf.forEach(tfItem => {
      if (Array.isArray(tfItem.items)) {
        tfItem.items.forEach(it => {
          if (it && it[0]) it[0] = cleanItemText(it[0]);
          if (it && it[1] !== undefined) {
            it[1] = isTfTrue(it[1]);
          }
        });
      }
    });
  } else {
    e.tf = [];
  }

  if (Array.isArray(e.short)) {
    e.short.forEach(s => {
      if (!s.text && s.question) s.text = s.question;
      if (!s.question && s.text) s.question = s.text;
      if (s.explain && !s.explanation) s.explanation = s.explain;
      if (s.explanation && !s.explain) s.explain = s.explanation;
    });
  } else {
    e.short = [];
  }
  return e;
}

// Khởi tạo danh sách đề thi (dùng let để an toàn không lỗi const)
let exams = [];
const rawData = (typeof suppliedExams !== 'undefined' && Array.isArray(suppliedExams) && suppliedExams.length > 0)
  ? [...(typeof newMathExams !== 'undefined' ? newMathExams : []), ...suppliedExams, ...(typeof window !== 'undefined' && Array.isArray(window.historyMidtermExams) ? window.historyMidtermExams : []), ...(typeof window !== 'undefined' && Array.isArray(window.chemistryIllustrative02) ? window.chemistryIllustrative02 : []), ...(typeof agricultureExams !== 'undefined' ? agricultureExams : []), ...(typeof mathDakLak1001 !== 'undefined' ? mathDakLak1001 : []), ...(typeof mathLeLoi102 !== 'undefined' ? mathLeLoi102 : []), ...(typeof physicsDongHa1004 !== 'undefined' ? physicsDongHa1004 : []), ...(typeof window !== 'undefined' && Array.isArray(window.physicsPaperExams) ? window.physicsPaperExams : []), ...(typeof originalPdfExams !== 'undefined' ? originalPdfExams.filter(e => !String(e.id || '').startsWith('vatli-10-tailieu')) : [])]
  : (typeof window !== 'undefined' && Array.isArray(window.suppliedExams) && window.suppliedExams.length > 0)
    ? window.suppliedExams
    : (typeof mathExams !== 'undefined' && typeof extraExams !== 'undefined')
      ? [...mathExams, ...extraExams]
      : [];

// Thời điểm đề được đưa vào kho (theo lịch sử Git), không phải năm học ghi trên đề.
// Các đề cùng một đợt được giữ nguyên thứ tự có sẵn nhờ phép sort ổn định.
function examAddedAt(exam) {
  if (exam.addedAt) {
    const timestamp = Date.parse(exam.addedAt);
    if (Number.isFinite(timestamp)) return timestamp;
  }
  const id = exam.id;
  const added = {
    'toan-10-le-loi-102': '2026-11-08T17:02:37+07:00',
    'toan-10-dak-lak-1001': '2026-11-08T15:56:05+07:00',
    'toan-10-de-04': '2026-11-08T15:56:05+07:00', // Đề Lê Lợi mã 146 được thay vào vị trí đề 04.
    'vatli-10-dong-ha-1004': '2026-11-06T22:40:12+07:00',
    'TOAN10-ON-TAP-GKI-MA101': '2026-11-04T17:18:36+07:00',
    'toan-10-de-13': '2026-11-02T16:39:01+07:00',
    'hoahoc-10-de-17': '2026-11-02T23:12:50+07:00'
  };
  if (added[id]) return Date.parse(added[id]);
  if (/^toan-10-pho-thong-\d+$/.test(id)) return Date.parse('2026-11-04T17:30:17+07:00');
  if (/^tienganh-10-de-\d+$/.test(id)) return Date.parse('2026-11-03T23:22:25+07:00');
  if (/^hoahoc-10-de-1[3-6]$/.test(id)) return Date.parse('2026-11-01T22:05:16+07:00');
  if (/^hoahoc-10-de-1[12]$/.test(id)) return Date.parse('2026-11-01T21:52:37+07:00');
  if (/^toan-10-de-1[12]$/.test(id)) return Date.parse('2026-11-01T18:16:18+07:00');
  return Date.parse('2026-10-31T22:21:26+07:00');
}

if (rawData.length > 0) {
  exams = rawData.map(normalizeExam);
  exams.filter(e => e.subject === 'english').forEach(e => {
    e.source = {
      school: 'REVIEW 1.docx do người dùng cung cấp',
      province: '',
      year: '',
      url: 'supplied/REVIEW-1.docx',
      note: 'Nội dung bài tập lấy từ tài liệu Word; đáp án và giải thích do hệ thống biên soạn.'
    };
  });
} else {
  exams = [
    {
      id: 'TOAN10-GKI-01',
      title: 'Toán 10 · Giữa kì I – Đề 01',
      description: 'Mệnh đề, tập hợp và bất phương trình bậc nhất hai ẩn.',
      subject: 'math',
      minutes: 90,
      source: { school: 'THPT Hướng Hóa', province: 'Quảng Trị', year: '2026–2027', url: '#', note: 'Đề minh họa' },
      questions: [['Câu nào là mệnh đề toán học?', ['Trời đẹp quá!', '17 là số nguyên tố.', 'Bạn khỏe không?', 'Cố lên!'], 1, '17 là số nguyên tố là mệnh đề đúng.']],
      tf: [{ stem: 'Cho tập hợp A = {1, 2, 3}.', items: [['1 thuộc A', true, 'Đúng'], ['4 thuộc A', false, 'Sai']] }],
      short: [{ text: 'Số phần tử của tập A = {1, 2, 3} là bao nhiêu?', answer: 3, unit: '', explain: 'Tập A có 3 phần tử.' }]
    }
  ];
}

const app = document.getElementById('app');
let currentView = 'home', activeExam = null, answers = {}, deadline = 0, ticker = null;
let selectedBankWord = null;
let isSubmittingExam = false;
let flaggedQuestions = new Set();
let pendingLeaveAction = null;

function wordBankFor(e, index) {
  const bank = e && e.wordBank;
  return bank && index >= bank.start && index < bank.start + bank.answers.length ? bank : null;
}

function wordBankValue(e, index, value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') return cleanOptionText(e.questions[index][1][value] || '');
  return String(value).trim();
}

function mcAnswerMatches(e, index, value, question = e.questions[index]) {
  const bank = wordBankFor(e, index);
  return bank
    ? wordBankValue(e, index, value).toLowerCase() === bank.answers[index - bank.start].toLowerCase()
    : value === question[2];
}

function renderWordBankQuestion(e) {
  const bank = e.wordBank;
  const used = new Set(bank.answers.map((_, j) => wordBankValue(e, bank.start + j, answers['m' + (bank.start + j)])).filter(Boolean));
  const passage = e.questions[bank.start][0].replace(/\((26|27|28|29|30)\) _+/g, (_, number) => {
    const index = bank.start + Number(number) - 26;
    const word = wordBankValue(e, index, answers['m' + index]);
    return `(${number}) <button type="button" id="q-${index}" class="word-bank-blank ${word ? 'filled' : ''}" data-bank-blank="${index}" aria-label="Chỗ trống ${number}${word ? ': ' + esc(word) : ', chưa điền'}">${word ? esc(word) : 'Kéo hoặc chạm để điền'}</button>`;
  });
  return `<div class="question word-bank-question" id="word-bank-card">
    <div class="word-bank-heading">Câu ${bank.start + 1}–${bank.start + bank.answers.length} · Điền từ vào đoạn văn</div>
    <p class="word-bank-help">Kéo một từ vào ô trống. Trên điện thoại, chạm vào từ rồi chạm vào ô. Chạm ô đã điền để bỏ từ.</p>
    <div class="word-bank-words" aria-label="Ngân hàng từ">${bank.words.map(word => `<button type="button" class="word-bank-word ${used.has(word) ? 'used' : ''} ${selectedBankWord === word ? 'selected' : ''}" data-bank-word="${esc(word)}" draggable="true" aria-pressed="${selectedBankWord === word}">${esc(word)}</button>`).join('')}</div>
    <div class="word-bank-passage">${passage}</div>
  </div>`;
}
let isExamPaused = false, remainingMs = 0;
function classifyExamMedia(root) {
  if (!root?.querySelectorAll) return;
  root.querySelectorAll('img.exam-inline-media').forEach(img => {
    const applyClass = () => {
      const width = img.naturalWidth || 0;
      const height = img.naturalHeight || 0;
      const isFigure = width >= 180 || height >= 100;
      img.classList.toggle('exam-figure-media', isFigure);
      img.classList.toggle('exam-formula-media', !isFigure);
    };
    if (img.complete) applyClass();
    else if (!img.dataset.mediaClassifyBound && typeof img.addEventListener === 'function') {
      img.dataset.mediaClassifyBound = '1';
      img.addEventListener('load', applyClass, { once: true });
    }
  });
}

function tryRenderKatex(root) {
  classifyExamMedia(root);
  try {
    if (typeof renderMathInElement === 'function' && root) {
      renderMathInElement(root, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  } catch (err) {
    console.warn('KaTeX render warning:', err);
  }
}

const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const questionText = value => String(value || '').replace(/^((?:\s*<img\b[^>]*>\s*)*)Câu\s+\d+\s*[.:)]\s*/i, '$1');
const saved = () => { try { return window.auth?.getLocalResults?.() || JSON.parse(localStorage.getItem('hoctap-results') || '[]'); } catch { return []; } };
const formatDate = d => {
  try {
    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(d));
  } catch {
    return String(d);
  }
};

const todayEl = document.getElementById('today');
if (todayEl) {
  todayEl.textContent = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}

function renderSubjectNav() {
  const subjectNavEl = document.getElementById('subject-nav');
  if (!subjectNavEl) return;
  subjectNavEl.innerHTML = subjects.map((s, i) =>
    `<a href="#subject-${i}" class="subject-link" data-subjectto="${i}" data-subject="${s[4]}"><span class="subject-icon" aria-hidden="true">${s[1]}</span><span>${s[0]}</span></a>`
  ).join('');
}
renderSubjectNav();

function setMobileSidebarOpen(open) {
  const isOpen = Boolean(open);
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.toggle('sidebar-open', isOpen);
  }
  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList) sidebar.classList.toggle('mobile-open', isOpen);
  const backdrop = document.getElementById('sidebar-backdrop');
  if (backdrop) backdrop.hidden = !isOpen;
  const menuBtn = document.getElementById('mobile-menu-btn');
  if (menuBtn && typeof menuBtn.setAttribute === 'function') {
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  }
}

function syncThemeToggleButton() {
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn || typeof btn.setAttribute !== 'function') return;
  const isDark = typeof window !== 'undefined' && window.themeManager && typeof window.themeManager.get === 'function' && window.themeManager.get() === 'dark';
  btn.setAttribute('aria-pressed', String(isDark));
  const label = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
}
syncThemeToggleButton();

function getSubjectMeta(subj) {
  if (subj === 'math') return { key: 'math', icon: 'TO', name: 'TOÁN 10', color: 'var(--subject-math-ink)', bg: 'var(--subject-math-tint)', id: 0 };
  if (subj === 'physics') return { key: 'physics', icon: 'VL', name: 'VẬT LÝ 10', color: 'var(--subject-physics-ink)', bg: 'var(--subject-physics-tint)', id: 1 };
  if (subj === 'informatics') return { key: 'informatics', icon: 'TH', name: 'TIN HỌC 10', color: 'var(--subject-informatics-ink)', bg: 'var(--subject-informatics-tint)', id: 2 };
  if (subj === 'agriculture') return { key: 'agriculture', icon: 'CN', name: 'CÔNG NGHỆ NÔNG NGHIỆP 10', color: 'var(--subject-agriculture-ink)', bg: 'var(--subject-agriculture-tint)', id: 3 };
  if (subj === 'english') return { key: 'english', icon: 'TA', name: 'TIẾNG ANH 10', color: 'var(--subject-english-ink)', bg: 'var(--subject-english-tint)', id: 4 };
  if (subj === 'chemistry') return { key: 'chemistry', icon: 'HH', name: 'HÓA HỌC 10', color: 'var(--subject-chemistry-ink)', bg: 'var(--subject-chemistry-tint)', id: 5 };
  if (subj === 'history') return { key: 'history', icon: 'LS', name: 'LỊCH SỬ 10', color: 'var(--subject-history-ink)', bg: 'var(--subject-history-tint)', id: 6 };
  return { key: 'physics', icon: 'VL', name: 'VẬT LÝ 10', color: 'var(--subject-physics-ink)', bg: 'var(--subject-physics-tint)', id: 1 };
}

function setNav(view) {
  currentView = view;
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.toggle('exam-focus-mode', view === 'exam');
  }
  setMobileSidebarOpen(false);
  if (view !== 'exam') {
    hidePauseModal();
    hideStopModal();
    hideSubmitModal();
    hideLeaveModal();
  }
  document.querySelectorAll('.nav-link').forEach(x => x.classList.toggle('active', x.dataset.view == view));
  document.querySelectorAll('.subject-link').forEach(x => x.classList.toggle('active', view == 'subject-' + x.dataset.subjectto));
  const crumbEl = document.getElementById('crumb');
  if (crumbEl) {
    crumbEl.textContent = ({ home: 'TỔNG QUAN', subjects: 'KHO ĐỀ THI', handbook: 'SỔ TAY KIẾN THỨC', history: 'LỊCH SỬ LÀM BÀI', ranking: 'BẢNG XẾP HẠNG', stats: 'THỐNG KÊ LỚP HỌC', exam: 'PHÒNG THI', result: 'KẾT QUẢ' })[view] || 'MÔN HỌC';
  }
  if (typeof window !== 'undefined' && window.auth && typeof window.auth.renderTopBarUser === 'function') {
    window.auth.renderTopBarUser();
  }
}

function sourceLine(e) {
  const src = e.source || {};
  const url = src.url || e.sourceUrl || '#';
  const school = src.school || e.school || 'Tài liệu chuẩn cấu trúc Bộ GD&ĐT';
  const prov = src.province || e.province || '';
  const yr = src.year || e.year || '';
  const note = src.note || '';
  const label = `${esc(school)}${prov ? ' · ' + esc(prov) : ''}${yr ? ' · ' + esc(yr) : ''}`;
  return `<div class="source-line">${e.id === 'toan-10-de-13' || e.id === 'vatli-10-dong-ha-1004' ? 'Nguồn đề' : 'Nguồn tham khảo'}: ${url && url !== '#' ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : `<span>${label}</span>`}${note ? `<small>${esc(note)}</small>` : ''}</div>`;
}

function totalItems(e) {
  const qLen = e.questions ? e.questions.length : 0;
  const tfLen = e.tf ? e.tf.reduce((n, q) => n + (q.items ? q.items.length : 0), 0) : 0;
  const shortLen = e.short ? e.short.length : 0;
  return qLen + tfLen + shortLen;
}

function card(e) {
  const sm = getSubjectMeta(e.subject);
  const qCount = e.questions ? e.questions.length : 0;
  const tfCount = e.tf ? e.tf.length : 0;
  const shortCount = e.short ? e.short.length : 0;
  const minutes = e.minutes || e.duration || 45;
  return `<article class="exam-card">
    <div class="card-top">
      <span class="subject-pill" style="background:${sm.bg};color:${sm.color}">${sm.icon}&nbsp; ${sm.name}</span>
      <span class="card-code">${esc(e.id)}</span>
    </div>
    <h3>${esc(e.title)}</h3>
    <p>${esc(e.description || 'Đề kiểm tra giữa học kì I theo cấu trúc mới Bộ GD&ĐT.')}</p>
    <div class="meta">
      <span>${examUiIcon('clock', 14)} ${minutes} phút</span>
      ${qCount ? `<span>${qCount} trắc nghiệm</span>` : ''}
      ${tfCount ? `<span>${tfCount} đúng/sai</span>` : ''}
      ${shortCount ? `<span>${shortCount} trả lời ngắn</span>` : ''}
      ${(e.essay && e.essay.length > 0) ? `<span>${e.essay.length} tự luận</span>` : ''}
    </div>
    ${sourceLine(e)}
    <div class="card-bottom">
      <span>Giữa Học kì I</span>
      ${e.originalPdf ? `<a class="primary" href="${esc(e.source.url)}" target="_blank" rel="noopener noreferrer">Xem đề gốc PDF ↗</a>` : `<button type="button" class="primary" data-start="${esc(e.id)}">Bắt đầu làm bài</button>`}
    </div>
  </article>`;
}

function tiles() {
  return `<div class="subject-grid">${subjects.map((s, i) => {
    let cnt = 0;
    if (i === 0) cnt = exams.filter(e => e.subject === 'math').length;
    else if (i === 1) cnt = exams.filter(e => e.subject === 'physics').length;
    else if (i === 5) cnt = exams.filter(e => e.subject === 'chemistry').length;
    else if (i === 6) cnt = exams.filter(e => e.subject === 'history').length;
    const label = cnt > 0 ? `${cnt} đề thi sẵn sàng` : 'Sắp cập nhật đề thi';
    return `<button class="subject-tile" data-subjectto="${i}">
      <span class="tile-icon" style="background:${s[2]};color:${s[3]}">${s[1]}</span>
      <b>${s[0]}</b>
      <small>${label}</small>
    </button>`;
  }).join('')}</div>`;
}

function home() {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('home')) return;
  const n = saved().length;
  app.innerHTML = `<div class="content">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">🚀&nbsp; PHÒNG LUYỆN THI TRỰC TUYẾN 2026–2027</span>
        <h1>Học tập hôm nay,<br>tự tin ngày mai.</h1>
        <p>Hệ thống ôn luyện trực tuyến với ${exams.length} đề thuộc nhiều môn lớp 10, trong đó có đề luyện Lịch sử theo ma trận chuyên Sử; nộp bài, xem điểm và hướng dẫn giải.</p>
      </div>
      <div class="hero-art">
        <div class="orbit"></div>
        <div class="planet one">∑</div>
        <div class="planet two">⚛️</div>
        <div class="planet three">🧪</div>
      </div>
    </section>
    <section class="stats">
      <div class="stat"><span class="stat-icon purple">▦</span><div><b>07</b><small>Môn học</small></div></div>
      <div class="stat"><span class="stat-icon orange">📋</span><div><b>${String(exams.length).padStart(2, '0')}</b><small>Đề thi sẵn sàng</small></div></div>
      <div class="stat"><span class="stat-icon green">🎯</span><div><b>${String(n).padStart(2, '0')}</b><small>Lượt thi đã hoàn thành</small></div></div>
    </section>
    
    <section class="section-head">
      <div>
        <h2>Đề thi nổi bật giữa kì I</h2>
        <p>Kho ${exams.length} đề chọn lọc chuẩn cấu trúc mới kèm đáp án và hướng dẫn giải chi tiết</p>
      </div>
      <button class="text-link" data-viewto="subjects">Xem toàn bộ kho đề ➔</button>
    </section>
    
    <div class="cards">
      ${exams.slice(0, 6).map(card).join('')}
    </div>

    <section class="lower-section">
      <div class="section-head">
        <div>
          <h2>Khám phá các môn học</h2>
          <p>Lựa chọn môn học để xem toàn bộ danh sách các đề thi từng môn</p>
        </div>
      </div>
      ${tiles()}
    </section>
  </div>`;
  setNav('home');
}

function catalog(index) {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('subjects')) return;
  let filtered = exams;
  let title = 'Kho đề thi';
  let subtitle = 'Chọn môn học và bộ đề để bắt đầu một lượt thi thử.';
  
  if (index === 0) {
    filtered = exams.filter(e => e.subject === 'math');
    title = 'Toán 10 · Kho đề thi giữa kì I';
    subtitle = `Trọn bộ ${filtered.length} đề thi Toán 10 (thời gian làm bài 90 phút), cấu trúc chuẩn 3 phần có lời giải chi tiết.`;
  } else if (index === 1) {
    filtered = exams.filter(e => e.subject === 'physics');
    title = 'Vật lý 10 · Kho đề thi giữa kì I';
    subtitle = `Trọn bộ ${filtered.length} đề thi Vật lý 10 (thời gian làm bài 45 phút), cấu trúc chuẩn 3 phần có lời giải chi tiết.`;
  } else if (index === 5) {
    filtered = exams.filter(e => e.subject === 'chemistry');
    title = 'Hóa học 10 · Kho đề thi giữa kì I';
    subtitle = `Trọn bộ ${filtered.length} đề thi Hóa học 10 (thời gian làm bài 45 phút), cấu trúc chuẩn 3 phần có lời giải chi tiết.`;
  } else if (index === 6) {
    filtered = exams.filter(e => e.subject === 'history');
    title = 'Lịch sử 10 · Đề luyện giữa kì I';
    subtitle = `${filtered.length} đề luyện tập 90 phút, mỗi đề gồm 12 câu nhiều lựa chọn, 4 nhóm đúng/sai và 2 câu tự luận theo ma trận chuyên Sử.`;
  } else if (index !== undefined) {
    filtered = [];
    title = subjects[index][0];
    subtitle = 'Bộ đề ôn luyện cho môn học này đang được chuẩn bị và sẽ sớm ra mắt.';
  }

  app.innerHTML = `<div class="content">
    <div class="page-heading">
      <h1>${esc(title)}</h1>
      <p>${esc(subtitle)}</p>
    </div>
    <div class="filter-row">
      <button class="filter ${index === undefined ? 'active' : ''}" data-viewto="subjects">Tất cả (${exams.length})</button>
      <button class="filter ${index === 0 ? 'active' : ''}" data-subjectto="0">Toán 10 (${exams.filter(e => e.subject === 'math').length})</button>
      <button class="filter ${index === 1 ? 'active' : ''}" data-subjectto="1">Vật lý 10 (${exams.filter(e => e.subject === 'physics').length})</button>
      <button class="filter ${index === 5 ? 'active' : ''}" data-subjectto="5">Hóa học 10 (${exams.filter(e => e.subject === 'chemistry').length})</button>
      <button class="filter ${index === 6 ? 'active' : ''}" data-subjectto="6">Lịch sử 10 (${exams.filter(e => e.subject === 'history').length})</button>
    </div>
    ${filtered.length ? `<div class="cards">${filtered.map(card).join('')}</div>` : `<div class="notice"><b>Bộ đề ${esc(title)} sẽ xuất hiện tại đây.</b><br>Hiện tại, bạn có thể luyện tập với trọn bộ ${exams.length} đề Toán 10, Vật lý 10 và Hóa học 10.<br><br><button class="primary" data-viewto="subjects">Xem tất cả đề thi ➔</button></div>`}
    ${index === undefined ? `<section class="lower-section"><div class="section-head"><h2>Danh mục môn học</h2></div>${tiles()}</section>` : ''}
  </div>`;
  setNav(index === undefined ? 'subjects' : `subject-${index}`);
}

function history() {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('history')) return;
  const items = saved();
  app.innerHTML = `<div class="content">
    <div class="page-heading">
      <h1>Lịch sử làm bài</h1>
      <p>Kết quả làm bài thi được lưu tự động trên trình duyệt thiết bị này.</p>
    </div>
    ${items.length ? `<div class="history-list">${items.map(x => `<div class="history-item">
      <div>
        <strong>${esc(x.title)}</strong>
        <small>${formatDate(x.date)}${x.timeSpentText ? ` · Làm trong: ${esc(x.timeSpentText)}` : (x.timeSpent ? ` · Làm trong: ${Math.ceil(x.timeSpent / 60)} phút` : '')} · ${x.reason === 'time' ? 'Hết giờ' : 'Đã nộp bài'}</small>
      </div>
      <div class="history-score">${x.correct}/${x.total} (${(x.correct / x.total * 10).toFixed(1).replace('.', ',')} đ)</div>
    </div>`).join('')}</div>` : `<div class="notice">
      <b>Chưa có bài thi nào được hoàn thành</b><br>Hãy thử sức với một đề thi để bắt đầu theo dõi tiến bộ của bạn.<br><br>
      <button class="primary" data-viewto="subjects">Khám phá kho đề thi ➔</button>
    </div>`}
  </div>`;
  setNav('history');
}

function formatTimeRemaining(ms) {
  const left = Math.max(0, ms);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function pauseExam() {
  if (!activeExam || isExamPaused) return;
  isExamPaused = true;
  remainingMs = Math.max(0, deadline - Date.now());
  clearInterval(ticker);
  persistDraft();
  window.examPresence?.setPaused(true);
  showPauseModal();
}

function resumeExam() {
  if (!activeExam) return;
  isExamPaused = false;
  deadline = Date.now() + remainingMs;
  persistDraft();
  window.examPresence?.setPaused(false);
  hidePauseModal();
  clearInterval(ticker);
  ticker = setInterval(tick, 1000);
  tick();
}

function showPauseModal() {
  let modal = document.getElementById('exam-pause-modal');
  if (!modal && typeof document !== 'undefined' && document.body) {
    modal = document.createElement('div');
    modal.id = 'exam-pause-modal';
    modal.className = 'exam-modal-overlay';
    document.body.appendChild(modal);
  }
  if (!modal) return;
  const timeStr = formatTimeRemaining(remainingMs);
  modal.innerHTML = `
    <div class="exam-modal-card pause-card" role="dialog" aria-modal="true" aria-labelledby="exam-pause-title">
      <div class="exam-modal-icon">${examUiIcon('player-pause', 24)}</div>
      <h2 id="exam-pause-title">Bài thi đang tạm dừng</h2>
      <div class="pause-time-badge">${examUiIcon('clock', 16)} Thời gian còn lại: <b>${timeStr}</b></div>
      <p class="pause-desc">Đồng hồ đếm ngược đã dừng. Tất cả các câu bạn đã chọn đều được lưu an toàn. Bấm Tiếp tục làm bài bất cứ khi nào sẵn sàng.</p>
      <div class="exam-modal-actions">
        <button type="button" class="primary" data-exam-resume="1">Tiếp tục làm bài</button>
        <button type="button" class="aux-btn stop" data-exam-stop="1">${examUiIcon('player-stop', 16)} Dừng thi</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
  const examLayout = document.querySelector('.exam-layout');
  if (examLayout) examLayout.classList.add('blurred');
}

function hidePauseModal() {
  const modal = document.getElementById('exam-pause-modal');
  if (modal) modal.style.display = 'none';
  const examLayout = document.querySelector('.exam-layout');
  if (examLayout) examLayout.classList.remove('blurred');
}

function confirmStopExam() {
  if (!activeExam) return;
  if (!isExamPaused) {
    remainingMs = Math.max(0, deadline - Date.now());
    clearInterval(ticker);
  }
  hidePauseModal();
  let modal = document.getElementById('exam-stop-modal');
  if (!modal && typeof document !== 'undefined' && document.body) {
    modal = document.createElement('div');
    modal.id = 'exam-stop-modal';
    modal.className = 'exam-modal-overlay';
    document.body.appendChild(modal);
  }
  if (!modal) return;
  modal.innerHTML = `
    <div class="exam-modal-card stop-card" role="dialog" aria-modal="true" aria-labelledby="exam-stop-title">
      <div class="exam-modal-icon stop-icon">${examUiIcon('player-stop', 24)}</div>
      <h2 id="exam-stop-title">Xác nhận dừng thi?</h2>
      <p class="stop-warning">Bạn đang làm bài: <b>${esc(activeExam.title)}</b></p>
      <div class="stop-info-box">
        <p>• <b>Dừng thi &amp; Thoát:</b> Hủy phiên làm bài này, xóa bản nháp và quay lại kho đề thi (không ghi nhận điểm).</p>
        <p>• <b>Nộp bài ngay:</b> Chấm điểm và lưu kết quả các câu bạn đã hoàn thành.</p>
      </div>
      <div class="exam-modal-actions vertical">
        <button type="button" class="danger-btn" data-exam-stop-confirm="1">${examUiIcon('player-stop', 16)} Dừng thi (Hủy phiên làm bài)</button>
        <button type="button" class="primary" data-exam-stop-submit="1">${examUiIcon('check', 16)} Nộp bài &amp; Chấm điểm ngay</button>
        <button type="button" class="secondary" data-exam-stop-cancel="1">Tiếp tục làm bài</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
}

function hideStopModal() {
  const modal = document.getElementById('exam-stop-modal');
  if (modal) modal.style.display = 'none';
}

function collectUnansweredItems(e) {
  const unans = [];
  if (!e) return unans;
  const qLen = e.questions ? e.questions.length : 0;
  for (let i = 0; i < qLen; i++) {
    if (answers['m' + i] === undefined) unans.push(`Câu ${i + 1} (Phần I)`);
  }
  (e.tf || []).forEach((q, i) => {
    (q.items || []).forEach((_, j) => {
      if (answers['t' + i + '-' + j] === undefined) unans.push(`Câu ${i + 1}${['a', 'b', 'c', 'd'][j]} (Phần II)`);
    });
  });
  (e.short || []).forEach((q, i) => {
    if (answers['s' + i] === undefined || String(answers['s' + i]).trim() === '') {
      unans.push(`Câu ${i + 1} (Phần III)`);
    }
  });
  (e.essay || []).forEach((q, i) => {
    if (essayMode(i) === 'ai' && (answers['tl' + i] === undefined || String(answers['tl' + i]).trim() === '')) {
      unans.push(`Câu ${i + 1} (Tự luận · AI chấm)`);
    }
  });
  return unans;
}

function showSubmitModal() {
  if (!activeExam) return;
  let modal = document.getElementById('exam-submit-modal');
  if (!modal && typeof document !== 'undefined' && document.body) {
    modal = document.createElement('div');
    modal.id = 'exam-submit-modal';
    modal.className = 'exam-modal-overlay';
    document.body.appendChild(modal);
  }
  if (!modal) {
    submitExam('manual');
    return;
  }
  const unans = collectUnansweredItems(activeExam);
  const flaggedCount = flaggedQuestions.size;
  const previewList = unans.length > 0
    ? `<div class="stop-info-box">
        <p><b>Còn ${unans.length} câu/ý chưa hoàn thành:</b></p>
        <p>${unans.slice(0, 5).map(esc).join(' · ')}${unans.length > 5 ? ` · và ${unans.length - 5} câu/ý khác` : ''}</p>
        ${flaggedCount > 0 ? `<p>Bạn đang đánh dấu xem lại <b>${flaggedCount}</b> câu.</p>` : ''}
      </div>`
    : `<div class="stop-info-box">
        <p>Bạn đã hoàn thành tất cả các câu hỏi trong bài thi.</p>
        ${flaggedCount > 0 ? `<p>Bạn vẫn đang đánh dấu xem lại <b>${flaggedCount}</b> câu.</p>` : ''}
      </div>`;
  modal.innerHTML = `
    <div class="exam-modal-card" role="dialog" aria-modal="true" aria-labelledby="exam-submit-title">
      <div class="exam-modal-icon">${examUiIcon(unans.length > 0 ? 'alert-circle' : 'check', 24)}</div>
      <h2 id="exam-submit-title">Xác nhận nộp bài?</h2>
      <p class="pause-desc">Sau khi nộp bài, hệ thống sẽ chấm điểm và hiển thị lời giải chi tiết.</p>
      ${previewList}
      <div class="exam-modal-actions">
        <button type="button" class="secondary" data-exam-submit-cancel="1">Quay lại kiểm tra</button>
        <button type="button" class="primary" data-exam-submit-confirm="1">${examUiIcon('check', 16)} Nộp bài ngay</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
}

function hideSubmitModal() {
  const modal = document.getElementById('exam-submit-modal');
  if (modal) modal.style.display = 'none';
}

function showLeaveModal(action) {
  pendingLeaveAction = action;
  let modal = document.getElementById('exam-leave-modal');
  if (!modal && typeof document !== 'undefined' && document.body) {
    modal = document.createElement('div');
    modal.id = 'exam-leave-modal';
    modal.className = 'exam-modal-overlay';
    document.body.appendChild(modal);
  }
  if (!modal) {
    leaveExamAndNavigate();
    return;
  }
  modal.innerHTML = `
    <div class="exam-modal-card" role="dialog" aria-modal="true" aria-labelledby="exam-leave-title">
      <div class="exam-modal-icon">${examUiIcon('alert-circle', 24)}</div>
      <h2 id="exam-leave-title">Bạn đang trong phòng thi</h2>
      <p class="pause-desc">Bài làm và thời gian còn lại sẽ được lưu tạm để bạn quay lại làm tiếp sau. Bạn có muốn tạm dừng và rời khỏi phòng thi?</p>
      <div class="exam-modal-actions">
        <button type="button" class="secondary" data-exam-leave-cancel="1">Ở lại làm bài</button>
        <button type="button" class="primary" data-exam-leave-confirm="1">Tạm dừng &amp; rời đi</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
}

function hideLeaveModal() {
  const modal = document.getElementById('exam-leave-modal');
  if (modal) modal.style.display = 'none';
  pendingLeaveAction = null;
}

function leaveExamAndNavigate(actionOverride) {
  const nextAction = typeof actionOverride === 'function' ? actionOverride : pendingLeaveAction;
  if (activeExam && !activeExam.originalPdf) {
    isExamPaused = true;
    remainingMs = Math.max(0, deadline - Date.now());
    clearInterval(ticker);
    persistDraft();
    window.examPresence?.stop('paused');
    activeExam = null;
  }
  hideLeaveModal();
  hidePauseModal();
  hideStopModal();
  hideSubmitModal();
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.remove('exam-focus-mode');
  }
  if (typeof nextAction === 'function') nextAction();
}

function stopExamFinal() {
  hideStopModal();
  hidePauseModal();
  hideSubmitModal();
  hideLeaveModal();
  clearInterval(ticker);
  window.examPresence?.stop('cancelled');
  activeExam = null;
  answers = {};
  flaggedQuestions = new Set();
  isExamPaused = false;
  remainingMs = 0;
  localStorage.removeItem('hoctap-draft');
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.remove('exam-focus-mode');
  }
  catalog();
}

function startExam(id) {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('exam')) return;
  const e = exams.find(x => x.id === id);
  if (!e) return;
  if (e.originalPdf) {
    clearInterval(ticker);
    window.examPresence?.stop('viewed');
    activeExam = e;
    renderOriginalPdfExam(e);
    return;
  }
  hidePauseModal();
  hideStopModal();
  hideSubmitModal();
  hideLeaveModal();
  isExamPaused = false;
  remainingMs = 0;
  flaggedQuestions = new Set();
  const draft = localStorage.getItem('hoctap-draft');
  if (draft) {
    try {
      const d = JSON.parse(draft);
      if (d.id === id) {
        answers = d.answers || {};
        if (Array.isArray(d.flagged)) flaggedQuestions = new Set(d.flagged);
        if (d.isPaused && typeof d.remainingMs === 'number' && d.remainingMs > 0) {
          isExamPaused = true;
          remainingMs = d.remainingMs;
          deadline = Date.now() + remainingMs;
        } else if (d.deadline > Date.now()) {
          deadline = d.deadline;
        } else {
          answers = {};
          flaggedQuestions = new Set();
          deadline = Date.now() + (e.minutes || e.duration || 45) * 60000;
        }
      } else {
        answers = {};
        deadline = Date.now() + (e.minutes || e.duration || 45) * 60000;
      }
    } catch {
      answers = {};
      deadline = Date.now() + (e.minutes || e.duration || 45) * 60000;
    }
  } else {
    answers = {};
    deadline = Date.now() + (e.minutes || e.duration || 45) * 60000;
  }
  activeExam = e;
  selectedBankWord = null;
  persistDraft();
  renderExam();
  window.examPresence?.start(e, isExamPaused);
  if (isExamPaused) {
    showPauseModal();
  } else {
    clearInterval(ticker);
    ticker = setInterval(tick, 1000);
    tick();
  }
}

function persistDraft() {
  if (activeExam) {
    localStorage.setItem('hoctap-draft', JSON.stringify({
      id: activeExam.id,
      answers,
      flagged: [...flaggedQuestions],
      deadline,
      isPaused: isExamPaused,
      remainingMs: isExamPaused ? remainingMs : Math.max(0, deadline - Date.now())
    }));
  }
}

function renderOriginalPdfExam(e) {
  const pdf = e.source.url;
  const base = pdf.replace(/\.pdf$/i, '');
  const pageCount = Math.max(1, Number(e.pageCount) || 1);
  const sm = getSubjectMeta(e.subject);
  const subjectIndex = { math: 0, physics: 1, agriculture: 3, english: 4, chemistry: 5, history: 6 }[e.subject];
  const subjectLabel = String(sm.name || 'Lớp 10').toUpperCase();
  app.innerHTML = `<div class="content original-pdf-exam">
    <div class="original-pdf-toolbar">
      <div><span class="subject-pill" style="background:${sm.bg};color:${sm.color}">${esc(subjectLabel)} · ĐỀ NGUYÊN GỐC</span><h1>${esc(e.title)}</h1><p>Đề gồm ${pageCount} trang · Thời gian làm bài: ${Number(e.minutes) || 45} phút</p></div>
      <div class="original-pdf-actions"><button class="secondary" data-subjectto="${subjectIndex ?? 0}">← Kho đề ${esc(sm.name || '')}</button><a class="primary" href="${esc(pdf)}" target="_blank" rel="noopener noreferrer">Mở PDF gốc ↗</a></div>
    </div>
    <div class="original-pdf-pages" aria-label="Nội dung nguyên bản gồm ${pageCount} trang của ${esc(e.title)}">
      ${Array.from({length: pageCount}, (_, index) => index + 1).map(n => `<figure class="original-pdf-page"><img src="${esc(base)}-page-${n}.png" alt="Trang ${n} trên ${pageCount} của ${esc(e.title)}" loading="${n === 1 ? 'eager' : 'lazy'}"><figcaption>Trang ${n}/${pageCount}</figcaption></figure>`).join('')}
    </div>
  </div>`;
  setNav('exam');
  window.scrollTo(0, 0);
}

function essayMode(index) {
  return answers['tlMode' + index] === 'draft' ? 'draft' : 'ai';
}

function essayPointValue(question, exam) {
  if (typeof question?.points === 'number') return question.points;
  const match = String(question?.title || '').match(/\((\d+(?:[.,]\d+)?)\s*điểm/i);
  if (match) return Number(match[1].replace(',', '.'));
  const total = typeof exam?.essayPoints === 'number' ? exam.essayPoints : 3;
  return Array.isArray(exam?.essay) && exam.essay.length ? total / exam.essay.length : 0;
}

function essayGradeResultHtml(index, store = answers) {
  const grade = store['tlGrade' + index];
  const error = store['tlGradeError' + index];
  if (error) return `<div class="essay-ai-result is-error"><b>Không thể chấm lúc này</b><span>${esc(error)}</span></div>`;
  if (!grade) return '<div class="essay-ai-empty">AI sẽ đối chiếu bài làm với barem và chấp nhận cách giải tương đương.</div>';
  const labels = {
    correct: ['Đúng', 'is-correct'],
    partly_correct: ['Thiếu ý', 'is-partly'],
    incorrect: ['Sai', 'is-incorrect']
  };
  const meta = labels[grade.verdict] || labels.incorrect;
  const strengths = Array.isArray(grade.strengths) && grade.strengths.length
    ? `<div><b>Điểm tốt:</b> ${grade.strengths.map(esc).join(' · ')}</div>` : '';
  const improvements = Array.isArray(grade.improvements) && grade.improvements.length
    ? `<div><b>Cần bổ sung:</b> ${grade.improvements.map(esc).join(' · ')}</div>` : '';
  const tokenNote = grade.usage?.totalTokens ? ` · ${Number(grade.usage.totalTokens).toLocaleString('vi-VN')} token` : '';
  return `<div class="essay-ai-result ${meta[1]}">
    <div class="essay-ai-result-head"><span>${meta[0]}</span><strong>${grade.scorePercent}%</strong></div>
    <p>${esc(grade.summary || '')}</p>
    ${strengths}${improvements}
    <small>Gemini ${esc(grade.model || '')}${grade.cached ? ' · dùng kết quả đã lưu' : tokenNote}</small>
  </div>`;
}

function updateEssayModeUI(index) {
  const mode = essayMode(index);
  const card = document.getElementById('essay-' + index);
  if (!card) return;
  card.querySelectorAll('.essay-mode-option').forEach(option => {
    option.classList.toggle('selected', option.dataset.mode === mode);
  });
  const aiArea = card.querySelector('[data-essay-ai-area]');
  const draftArea = card.querySelector('[data-essay-draft-area]');
  if (aiArea) aiArea.hidden = mode !== 'ai';
  if (draftArea) draftArea.hidden = mode !== 'draft';
}

function updateEssayGradePanel(index, state = '') {
  const panel = document.getElementById('essay-grade-result-' + index);
  const button = document.querySelector(`[data-grade-essay="${index}"]`);
  if (button) {
    button.disabled = state === 'loading';
    button.textContent = state === 'loading' ? 'AI đang chấm…' : (answers['tlGrade' + index] ? 'Chấm lại bằng AI' : 'Chấm câu này bằng AI');
  }
  if (!panel) return;
  panel.innerHTML = state === 'loading'
    ? '<div class="essay-ai-loading"><span></span>Gemini đang đối chiếu bài làm với barem…</div>'
    : essayGradeResultHtml(index);
}

async function gradeEssay(index, options = {}) {
  if (!activeExam || essayMode(index) !== 'ai') return null;
  const question = (activeExam.essay || [])[index];
  const studentAnswer = String(answers['tl' + index] || '').trim();
  if (!question || !studentAnswer) {
    answers['tlGradeError' + index] = 'Hãy nhập bài làm trước khi chấm.';
    updateEssayGradePanel(index);
    if (!options.silent) document.querySelector(`[data-kind="tl"][data-index="${index}"]`)?.focus();
    return null;
  }
  const previous = answers['tlGrade' + index];
  if (previous && previous.answerSnapshot === studentAnswer) return previous;
  if (!window.AIGrading || typeof window.AIGrading.gradeEssay !== 'function') {
    answers['tlGradeError' + index] = 'Dịch vụ chấm AI chưa sẵn sàng.';
    updateEssayGradePanel(index);
    return null;
  }
  delete answers['tlGradeError' + index];
  updateEssayGradePanel(index, 'loading');
  try {
    const result = await window.AIGrading.gradeEssay({
      subject: getSubjectMeta(activeExam.subject).name,
      examTitle: activeExam.title,
      question: question.question,
      referenceAnswer: question.solution || 'Đối chiếu theo kiến thức Lớp 10.',
      studentAnswer
    });
    answers['tlGrade' + index] = { ...result, answerSnapshot: studentAnswer };
    delete answers['tlGradeError' + index];
    persistDraft();
    updateEssayGradePanel(index);
    updateProgress();
    return answers['tlGrade' + index];
  } catch (error) {
    answers['tlGradeError' + index] = error?.message || 'Không thể chấm bài lúc này.';
    persistDraft();
    updateEssayGradePanel(index);
    return null;
  }
}

async function gradeEssays(indices) {
  if (!activeExam || !Array.isArray(indices) || !indices.length) return [];
  const items = indices.map(index => {
    const question = (activeExam.essay || [])[index];
    const studentAnswer = String(answers['tl' + index] || '').trim();
    if (!question || essayMode(index) !== 'ai' || !studentAnswer) return null;
    return {
      id: String(index),
      question: question.question,
      referenceAnswer: question.solution || 'Đối chiếu theo kiến thức Lớp 10.',
      studentAnswer
    };
  }).filter(Boolean);
  if (!items.length) return [];
  if (!window.AIGrading || typeof window.AIGrading.gradeEssays !== 'function') {
    return Promise.allSettled(indices.map(index => gradeEssay(index, { silent: true })));
  }
  items.forEach(item => delete answers['tlGradeError' + item.id]);
  try {
    const response = await window.AIGrading.gradeEssays({
      subject: getSubjectMeta(activeExam.subject).name,
      examTitle: activeExam.title,
      items
    });
    const byId = new Map((response.grades || []).map(grade => [String(grade.id), grade]));
    items.forEach(item => {
      const grade = byId.get(item.id);
      if (!grade) {
        answers['tlGradeError' + item.id] = 'Gemini chưa trả kết quả cho câu này.';
        return;
      }
      const { id, ...gradeData } = grade;
      answers['tlGrade' + item.id] = { ...gradeData, answerSnapshot: item.studentAnswer };
      delete answers['tlGradeError' + item.id];
    });
    persistDraft();
    updateProgress();
    return response.grades || [];
  } catch (error) {
    const message = error?.message || 'Không thể chấm bài lúc này.';
    items.forEach(item => { answers['tlGradeError' + item.id] = message; });
    persistDraft();
    return [];
  }
}

function renderFlagButton(key) {
  const flagged = flaggedQuestions.has(key);
  return `<button type="button" class="q-flag-btn${flagged ? ' flagged' : ''}" data-flag="${key}" aria-pressed="${flagged}" title="${flagged ? 'Bỏ đánh dấu xem lại' : 'Đánh dấu xem lại'}">${examUiIcon('flag', 14)}<span>${flagged ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}</span></button>`;
}

function renderExam() {
  const e = activeExam;
  if (e.originalPdf) {
    renderOriginalPdfExam(e);
    return;
  }
  const sm = getSubjectMeta(e.subject);
  const qLen = e.questions ? e.questions.length : 0;
  const tfLen = e.tf ? e.tf.length : 0;
  const shortLen = e.short ? e.short.length : 0;
  const essayLen = e.essay ? e.essay.length : 0;
  const mcUnit = typeof e.mcUnit === 'number' ? e.mcUnit : 0.25;
  const shortUnit = typeof e.shortUnit === 'number' ? e.shortUnit : (e.subject === 'chemistry' ? 0.25 : 0.5);
  const essayPoints = typeof e.essayPoints === 'number' ? e.essayPoints : (e.subject === 'english' ? 0 : 3);
  const fmtPt = n => typeof pointText === 'function' ? pointText(n) : Number(n).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const summaryParts = [
    qLen ? `Phần I: ${qLen} ${e.wordBank ? 'câu/ô (gồm bài kéo thả từ)' : 'câu trắc nghiệm'} (${fmtPt(mcUnit)}đ/câu)` : null,
    tfLen ? `Phần II: ${tfLen} câu đúng/sai` : null,
    shortLen ? `Phần III: ${shortLen} câu trả lời ngắn (${fmtPt(shortUnit)}đ/câu)` : null,
    essayLen ? `Phần ${shortLen ? 'IV' : 'III'}: ${essayLen} câu tự luận${essayPoints > 0 ? ` (${fmtPt(essayPoints)} điểm)` : ''}` : null
  ].filter(Boolean);

  app.innerHTML = `<div class="content">
    <div class="exam-layout">
      <div class="exam-main">
        <div class="exam-heading">
          <div>
            <span class="subject-pill" data-subject="${sm.key}" style="background:${sm.bg};color:${sm.color}">${sm.icon} · PHÒNG THI ${sm.name}</span>
            <h1>${esc(e.title)}</h1>
            <p>${summaryParts.join(' · ')}</p>
          </div>
          <div class="exam-header-controls">
            <div class="timer" id="timer">--:--</div>
            <div class="exam-quick-actions">
              <button type="button" class="btn-timer-ctrl pause" data-exam-pause="1" title="Tạm dừng làm bài">${examUiIcon('player-pause', 15)} Tạm dừng</button>
              <button type="button" class="btn-timer-ctrl stop" data-exam-stop="1" title="Dừng thi / Hủy bài">${examUiIcon('player-stop', 15)} Dừng thi</button>
            </div>
          </div>
        </div>
        ${sourceLine(e)}
        ${e.paperExam ? `<section class="paper-exam-source">
          <div class="paper-exam-source-head">
            <div><h2>Đề nguyên bản — Đọc đề trực tiếp trên từng trang</h2><p>Công thức và hình minh họa được giữ theo tài liệu gốc. Điền câu trả lời vào phiếu trực tuyến bên dưới.</p></div>
            <a class="secondary" href="${esc(e.source?.url || '#')}" target="_blank" rel="noopener noreferrer">Mở PDF ↗</a>
          </div>
          <div class="paper-page-links">${Array.from({length:Number(e.pageCount)||1},(_,i)=>`<a href="#paper-page-${i+1}">Trang ${i+1}</a>`).join('')}</div>
          <div class="original-pdf-pages paper-exam-pages" aria-label="${Number(e.pageCount)||1} trang đề nguyên bản">
            ${Array.from({length:Number(e.pageCount)||1},(_,i)=>i+1).map(n=>`<figure class="original-pdf-page" id="paper-page-${n}"><img src="${esc(e.paperBase)}-page-${n}.png" alt="Trang ${n} trên ${Number(e.pageCount)||1} của ${esc(e.title)}" loading="${n===1?'eager':'lazy'}"><figcaption>Trang ${n}/${Number(e.pageCount)||1}</figcaption></figure>`).join('')}
          </div>
        </section><h2 class="paper-answer-heading">Phiếu trả lời trực tuyến</h2>` : ''}
        ${qLen ? `<h2 class="part-heading">Phần I · ${e.wordBank ? 'Trắc nghiệm và kéo thả từ' : 'Nhiều lựa chọn'} (${qLen} ${e.wordBank ? 'câu/ô' : 'câu'})</h2>` : ''}
        ${(e.questions || []).map((q, i) => wordBankFor(e, i)
          ? (i === e.wordBank.start ? renderWordBankQuestion(e) : '')
          : `<div class="question" id="q-${i}">
          <div class="q-head">
            <span class="q-number">Câu ${i + 1}.</span>
            ${renderFlagButton('m' + i)}
          </div>
          <div class="q-title">
            <span>${questionText(q[0])}</span>
          </div>
          <div class="options">
            ${q[1].map((o, j) => `<label class="option ${answers['m' + i] === j ? 'selected' : ''}">
              <input type="radio" name="m${i}" value="${j}" data-kind="m" data-index="${i}" ${answers['m' + i] === j ? 'checked' : ''}>
              <span>${'ABCD'[j]}. ${cleanOptionText(o)}</span>
            </label>`).join('')}
          </div>
        </div>`).join('')}

        ${tfLen ? `<h2 class="part-heading">Phần II · Đúng / Sai (${tfLen} câu)</h2>` : ''}
        ${(e.tf || []).map((q, i) => `<div class="question" id="tf-${i}">
          <div class="q-head">
            <span class="q-number">Câu ${i + 1}.</span>
            ${renderFlagButton('t' + i)}
          </div>
          <div class="q-title">
            <span>${questionText(q.stem)}</span>
          </div>
          ${(q.items || []).map((item, j) => `<div class="tf-row">
            <span><b>${'abcd'[j]})</b> ${cleanItemText(item[0])}</span>
            <div class="tf-options">
              <label><input type="radio" name="t${i}-${j}" value="true" data-kind="t" data-index="${i}-${j}" ${answers['t' + i + '-' + j] === true ? 'checked' : ''}> Đúng</label>
              <label><input type="radio" name="t${i}-${j}" value="false" data-kind="t" data-index="${i}-${j}" ${answers['t' + i + '-' + j] === false ? 'checked' : ''}> Sai</label>
            </div>
          </div>`).join('')}
        </div>`).join('')}

        ${shortLen ? `<h2 class="part-heading">Phần III · Trả lời ngắn (${shortLen} câu · ${fmtPt(shortUnit)}đ/câu)</h2>
        <p class="short-hint">${e.subject === 'english' ? 'Điền từ hoặc cụm từ thích hợp.' : 'Điền số đáp án chính xác (chấp nhận cả dấu phẩy và dấu chấm thập phân).'}</p>` : ''}
        ${(e.short || []).map((q, i) => `<div class="question" id="short-${i}">
          <div class="q-head">
            <span class="q-number">Câu ${i + 1}.</span>
            ${renderFlagButton('s' + i)}
          </div>
          <div class="q-title">
            <span>${questionText(q.text || q.question)}</span>
          </div>
          <div class="short-field">
            <input type="text" inputmode="${e.subject === 'english' ? 'text' : 'decimal'}" autocomplete="off" data-kind="s" data-index="${i}" value="${esc(answers['s' + i] ?? '')}" aria-label="Trả lời ngắn câu ${i + 1}">
            <span>${esc(q.unit || '')}</span>
          </div>
        </div>`).join('')}

        ${essayLen ? `
        <h2 class="part-heading">Phần ${shortLen ? 'IV' : 'III'} · Tự luận (${essayLen} câu${essayPoints > 0 ? ` · ${fmtPt(essayPoints)} điểm` : ''})</h2>
        <div class="essay-guide-banner">
          <b>Chọn cách làm cho từng câu tự luận:</b>
          <span class="essay-guide-legend">
            <span><strong>Nhập bài để AI chấm</strong> · Gemini đối chiếu barem khi nộp bài</span>
            <span><strong>Làm ra giấy (tự đối chiếu)</strong> · Không chấm AI, xem lời giải sau khi nộp</span>
          </span>
        </div>
        ${e.essay.map((q, i) => `<div class="question" id="essay-${i}">
          <div class="q-head">
            <span class="q-number">${e.subject === 'english' ? `Câu ${i + 1}.` : esc(q.title || `Câu ${i + 1}.`)}</span>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="essay-point-pill">${fmtPt(essayPointValue(q, e))} điểm</span>
              ${renderFlagButton('tl' + i)}
            </div>
          </div>
          <div class="q-title essay-question-title">
            <span>${questionText(q.question)}</span>
          </div>
          <div class="essay-mode-picker" role="radiogroup" aria-label="Cách làm câu tự luận ${i + 1}">
            <label class="essay-mode-option ${essayMode(i) === 'ai' ? 'selected' : ''}" data-mode="ai" title="Nhập bài để AI chấm">
              <input type="radio" name="tlmode${i}" value="ai" data-kind="tlmode" data-index="${i}" aria-label="Nhập bài để AI chấm" ${essayMode(i) === 'ai' ? 'checked' : ''}>
              <span>Nhập bài để AI chấm</span>
            </label>
            <label class="essay-mode-option ${essayMode(i) === 'draft' ? 'selected' : ''}" data-mode="draft" title="Làm ra giấy (tự đối chiếu)">
              <input type="radio" name="tlmode${i}" value="draft" data-kind="tlmode" data-index="${i}" aria-label="Làm ra giấy (tự đối chiếu)" ${essayMode(i) === 'draft' ? 'checked' : ''}>
              <span>Làm ra giấy (tự đối chiếu)</span>
            </label>
          </div>
          <div class="essay-field" data-essay-ai-area ${essayMode(i) === 'ai' ? '' : 'hidden'}>
            <textarea class="essay-input" data-kind="tl" data-index="${i}" rows="6" placeholder="Trình bày lời giải của bạn tại đây…">${esc(answers['tl' + i] ?? '')}</textarea>
            <div class="essay-submit-hint">Gemini sẽ chấm câu này cùng các câu tự luận đã nhập khi bạn bấm <b>Nộp bài</b>.</div>
          </div>
          <div class="essay-draft-note" data-essay-draft-area ${essayMode(i) === 'draft' ? '' : 'hidden'}>
            <b>Đã chọn làm ra giấy (tự đối chiếu).</b> Câu này sẽ không được gửi tới Gemini. Sau khi nộp bài, bạn vẫn xem được lời giải chuẩn để tự đối chiếu.
          </div>
        </div>`).join('')}
        ` : ''}
      </div>

      <aside class="exam-aside" aria-label="Bảng điều hướng câu hỏi">
        <div class="aside-label">TIẾN ĐỘ BÀI LÀM</div>
        <div class="progress-text" id="progress-text"></div>
        <div class="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
        ${qLen ? `
        <div class="aside-label" style="margin-top:16px;">PHẦN I · TRẮC NGHIỆM</div>
        <div class="q-grid">
          ${(e.questions || []).map((_, i) => `<button type="button" class="q-jump" data-jump="q-${i}" data-qkey="m${i}" aria-label="Phần I Câu ${i + 1}, chưa làm">${i + 1}</button>`).join('')}
        </div>
        ` : ''}
        ${tfLen ? `
        <div class="aside-label" style="margin-top:12px;">PHẦN II · ĐÚNG / SAI</div>
        <div class="q-grid">
          ${(e.tf || []).map((_, i) => `<button type="button" class="q-jump" data-jump="tf-${i}" data-qkey="t${i}" aria-label="Phần II Câu ${i + 1}, chưa làm">ĐS${i + 1}</button>`).join('')}
        </div>
        ` : ''}
        ${shortLen ? `
        <div class="aside-label" style="margin-top:12px;">PHẦN III · TRẢ LỜI NGẮN</div>
        <div class="q-grid">
          ${(e.short || []).map((_, i) => `<button type="button" class="q-jump" data-jump="short-${i}" data-qkey="s${i}" aria-label="Phần III Câu ${i + 1}, chưa làm">N${i + 1}</button>`).join('')}
        </div>
        ` : ''}
        ${essayLen ? `
        <div class="aside-label" style="margin-top:12px;">PHẦN ${shortLen ? 'IV' : 'III'} · TỰ LUẬN</div>
        <div class="q-grid">
          ${e.essay.map((_, i) => `<button type="button" class="q-jump essay-jump" data-jump="essay-${i}" data-jump-essay="${i}" data-qkey="tl${i}" aria-label="Tự luận Câu ${i + 1}, chưa làm">TL${i + 1}</button>`).join('')}
        </div>
        ` : ''}
        <div class="aside-note">Tiến độ bài làm được lưu tự động trên máy. Khi hết thời gian đếm ngược, bài thi sẽ tự động được thu và chấm điểm.</div>
        <div class="exam-control-group">
          <button type="button" class="primary submit" data-submit="1">${examUiIcon('check', 16)} Nộp bài thi</button>
          <div class="exam-aux-buttons">
            <button type="button" class="aux-btn pause" data-exam-pause="1" title="Tạm dừng làm bài">${examUiIcon('player-pause', 15)} Tạm dừng</button>
            <button type="button" class="aux-btn stop" data-exam-stop="1" title="Dừng thi / Thoát">${examUiIcon('player-stop', 15)} Dừng thi</button>
          </div>
        </div>
      </aside>
    </div>
    <div id="mobile-exam-bar" role="region" aria-label="Thanh điều khiển phòng thi">
      <div class="mobile-exam-meta">
        <span class="mobile-exam-timer" id="mobile-timer">--:--</span>
        <span class="mobile-exam-progress" id="mobile-prog">0/0</span>
      </div>
      <div class="mobile-exam-actions">
        <button type="button" class="secondary small" data-toggle-exam-aside="1" aria-expanded="false">${examUiIcon('list-check', 16)} Bảng câu</button>
        <button type="button" class="primary small" data-submit="1">${examUiIcon('check', 16)} Nộp bài</button>
      </div>
    </div>
  </div>`;
  
  setNav('exam');
  updateProgress();
  tryRenderKatex(app);
}

function updateProgress() {
  if (!activeExam) return;
  const mcCount = (activeExam.questions || []).filter((_, i) => answers['m' + i] !== undefined).length;
  let tfCount = 0;
  (activeExam.tf || []).forEach((q, i) => {
    (q.items || []).forEach((_, j) => {
      if (answers['t' + i + '-' + j] !== undefined) tfCount++;
    });
  });
  const shortCount = (activeExam.short || []).filter((_, i) => answers['s' + i] !== undefined && String(answers['s' + i]).trim() !== '').length;
  const essayCount = (activeExam.essay || []).filter((_, i) => essayMode(i) === 'draft' || (answers['tl' + i] !== undefined && String(answers['tl' + i]).trim() !== '')).length;
  const n = mcCount + tfCount + shortCount;
  const total = totalItems(activeExam);
  const overallDone = n + essayCount;
  const overallTotal = total + (activeExam.essay || []).length;
  const progText = document.getElementById('progress-text');
  const progFill = document.getElementById('progress-fill');
  const mobileProg = document.getElementById('mobile-prog');
  if (progText) {
    progText.textContent = `${total ? `${n}/${total} ý khách quan` : ''}${(activeExam.essay || []).length ? `${total ? ' · ' : ''}${essayCount}/${(activeExam.essay || []).length} câu tự luận` : ''}`;
  }
  if (mobileProg) {
    mobileProg.textContent = `${overallDone}/${overallTotal} ý`;
  }
  if (progFill) progFill.style.width = `${overallTotal > 0 ? (100 * overallDone / overallTotal) : 0}%`;

  document.querySelectorAll('.q-jump[data-qkey]').forEach(btn => {
    const key = btn.dataset.qkey;
    let done = false;
    let partial = false;
    let labelPrefix = '';
    if (key.startsWith('m')) {
      const i = Number(key.slice(1));
      done = answers['m' + i] !== undefined;
      labelPrefix = `Câu ${i + 1}`;
    } else if (key.startsWith('t') && !key.startsWith('tl')) {
      const i = Number(key.slice(1));
      const items = (activeExam.tf && activeExam.tf[i] && activeExam.tf[i].items) || [];
      const answered = items.reduce((cnt, _, j) => cnt + (answers['t' + i + '-' + j] !== undefined ? 1 : 0), 0);
      done = items.length > 0 && answered === items.length;
      partial = answered > 0 && answered < items.length;
      labelPrefix = `Phần II Câu ${i + 1}`;
    } else if (key.startsWith('s')) {
      const i = Number(key.slice(1));
      done = answers['s' + i] !== undefined && String(answers['s' + i]).trim() !== '';
      labelPrefix = `Phần III Câu ${i + 1}`;
    } else if (key.startsWith('tl')) {
      const i = Number(key.slice(2));
      done = essayMode(i) === 'draft' || (answers['tl' + i] !== undefined && String(answers['tl' + i]).trim() !== '');
      labelPrefix = `Tự luận Câu ${i + 1}`;
    }
    const flagged = flaggedQuestions.has(key);
    btn.classList.toggle('done', done);
    btn.classList.toggle('partial', partial);
    btn.classList.toggle('flagged', flagged);
    const stateParts = [done ? 'đã làm' : (partial ? 'làm một phần' : 'chưa làm')];
    if (flagged) stateParts.push('đã đánh dấu xem lại');
    if (typeof btn.setAttribute === 'function') {
      btn.setAttribute('aria-label', `${labelPrefix}, ${stateParts.join(', ')}`);
    }
  });
}

function tick() {
  if (!activeExam) return;
  const left = Math.max(0, deadline - Date.now());
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  const formatted = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const isUrgent = left <= 60000;
  const el = document.getElementById('timer');
  if (el) {
    el.textContent = formatted;
    el.classList.toggle('urgent', isUrgent);
  }
  const mobileTimer = document.getElementById('mobile-timer');
  if (mobileTimer) {
    mobileTimer.textContent = formatted;
    mobileTimer.classList.toggle('urgent', isUrgent);
  }
  if (left <= 0) submitExam('time');
}

function shortAnswerRoundingPlaces(question) {
  const prompt = String(question?.question || question?.text || '').toLowerCase();
  if (/hàng\s+(?:đơn vị|phần nguyên)|số nguyên|phần nguyên/.test(prompt)) return 0;
  if (/hàng\s+phần mười|(?:1|một)\s+chữ số\s+sau\s+dấu\s+(?:phẩy|chấm)/.test(prompt)) return 1;
  if (/hàng\s+phần trăm|(?:2|hai)\s+chữ số\s+sau\s+dấu\s+(?:phẩy|chấm)/.test(prompt)) return 2;
  if (/hàng\s+phần nghìn|(?:3|ba)\s+chữ số\s+sau\s+dấu\s+(?:phẩy|chấm)/.test(prompt)) return 3;
  return null;
}

function roundHalfAwayFromZero(value, places) {
  const factor = 10 ** places;
  const magnitude = Math.abs(value);
  const epsilon = Number.EPSILON * Math.max(1, magnitude) * factor;
  return Math.sign(value || 1) * Math.round(magnitude * factor + epsilon) / factor;
}

function shortCorrect(input, answer, question = null) {
  if (input === undefined || String(input).trim() === '') return false;
  const normInput = String(input).trim().replace(',', '.');
  const normAns = String(answer).trim().replace(',', '.');
  const numericMatches = (inputValue, answerValue) => {
    const inputNumber = Number(inputValue);
    const answerNumber = Number(answerValue);
    if (Math.abs(inputNumber - answerNumber) < 0.001) return true;
    const places = shortAnswerRoundingPlaces(question);
    return places !== null && Math.abs(roundHalfAwayFromZero(inputNumber, places) - answerNumber) < 10 ** (-(places + 4));
  };
  if (/^-?\d+(\.\d+)?$/.test(normInput) && /^-?\d+(\.\d+)?$/.test(normAns)) {
    return numericMatches(normInput, normAns);
  }
  const strippedInput = normInput.replace(/\s*[^\d.-]+$/, '').trim();
  const strippedAns = normAns.replace(/\s*[^\d.-]+$/, '').trim();
  if (/^-?\d+(\.\d+)?$/.test(strippedInput) && /^-?\d+(\.\d+)?$/.test(strippedAns)) {
    return numericMatches(strippedInput, strippedAns);
  }
  const normalizeWords = value => String(value).trim().toLowerCase()
    .replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(/[.!?]+$/g, '');
  const entered = normalizeWords(normInput);
  return normAns.split(/\s+\/\s+/).some(part => {
    const option = normalizeWords(part);
    return entered === option || entered === normalizeWords(option.split(/\s*(?:->|→)\s*/).pop());
  });
}

function submitExam(reason) {
  if (!activeExam) return;
  const e = activeExam;
  clearInterval(ticker);
  
  let correct = 0;
  let scoreP1 = 0;
  (e.questions || []).forEach((q, i) => {
    if (answers['m' + i] === q[2]) {
      correct++;
      scoreP1 += 0.25;
    }
  });

  let scoreP2 = 0;
  (e.tf || []).forEach((q, i) => {
    let subCorrect = 0;
    (q.items || []).forEach((item, j) => {
      if (isTfMatch(answers['t' + i + '-' + j], item[1])) {
        correct++;
        subCorrect++;
      }
    });
    if (subCorrect === 1) scoreP2 += 0.1;
    else if (subCorrect === 2) scoreP2 += 0.25;
    else if (subCorrect === 3) scoreP2 += 0.5;
    else if (subCorrect === 4) scoreP2 += 1.0;
  });

  let scoreP3 = 0;
  (e.short || []).forEach((q, i) => {
    if (shortCorrect(answers['s' + i], q.answer, q)) {
      correct++;
      scoreP3 += 0.5;
    }
  });

  const totalScore = Math.min(10, Math.round((scoreP1 + scoreP2 + scoreP3) * 100) / 100);

  const curUser = (typeof auth !== 'undefined' && typeof auth.getCurrentUser === 'function') ? auth.getCurrentUser() : null;
  const examSub = e.subject || (e.id.startsWith('toan-') ? 'math' : e.id.startsWith('vatli-') ? 'physics' : 'chemistry');

  const totalMs = (e.minutes || e.duration || 45) * 60000;
  const leftMs = isExamPaused ? (remainingMs || 0) : Math.max(0, deadline - Date.now());
  const spentMs = reason === 'time' ? totalMs : Math.max(1000, Math.min(totalMs, totalMs - leftMs));
  const timeSpentSeconds = Math.round(spentMs / 1000);
  const m = Math.floor(timeSpentSeconds / 60);
  const s = timeSpentSeconds % 60;
  const timeSpentText = reason === 'time' ? `${e.minutes || e.duration || 45} phút (Hết giờ)` : (m > 0 ? (s > 0 ? `${m} phút ${s} giây` : `${m} phút`) : `${s} giây`);

  const result = {
    id: e.id,
    title: e.title,
    subject: examSub,
    total: totalItems(e),
    correct,
    score: totalScore,
    points: totalScore,
    maxPoints: 10,
    answers: { ...answers },
    date: new Date().toISOString(),
    reason,
    timeSpent: timeSpentSeconds,
    timeSpentText: timeSpentText,
    userId: curUser ? curUser.id : 'u-congpro123',
    username: curUser ? curUser.username : 'congpro123',
    studentName: curUser ? curUser.name : 'Thái Thành Công'
  };

  if (typeof auth !== 'undefined' && typeof auth.saveExamResult === 'function') {
    auth.saveExamResult(result);
  } else {
    const all = saved();
    all.unshift(result);
    localStorage.setItem('hoctap-results', JSON.stringify(all.slice(0, 50)));
  }
  localStorage.removeItem('hoctap-draft');
  activeExam = null;
  window.examPresence?.stop(reason === 'time' ? 'time' : 'submitted');
  renderResult(result);
}

function renderResult(r) {
  hidePauseModal();
  hideStopModal();
  hideSubmitModal();
  hideLeaveModal();
  const currentExam = exams.find(x => x.id === r.id);
  const legacyHistory = typeof window !== 'undefined' && Array.isArray(window.historyMidtermLegacyExams) ? window.historyMidtermLegacyExams : [];
  const legacyIndex = legacyHistory.findIndex(x => x.id === r.id);
  const e = currentExam || legacyHistory[legacyIndex] || { title: r.title, questions: [], tf: [], short: [] };
  const redoExam = currentExam || (legacyIndex >= 0 ? window.historyMidtermExams?.[legacyIndex] : null);
  const scoreNum = r.score !== undefined ? r.score : (r.total > 0 ? (r.correct / r.total * 10) : 0);

  const allCards = [];
  const wrongCards = [];

  (e.questions || []).forEach((q, i) => {
    const bank = wordBankFor(e, i);
    if (bank && i !== bank.start) return;
    if (bank) {
      let anyWrong = false;
      const rows = bank.answers.map((key, j) => {
        const index = bank.start + j;
        const chosen = wordBankValue(e, index, r.answers['m' + index]);
        const ok = chosen.toLowerCase() === key.toLowerCase();
        if (!ok) anyWrong = true;
        return `<div class="review-status-row"><b>Ô (${26 + j})</b> ${chosen ? `<span class="badge-user-ans ${ok ? 'correct' : 'wrong'}">${ok ? '✓' : '✗'} ${esc(chosen)}</span>` : '<span class="badge-user-ans unanswered">Chưa điền</span>'}<span class="badge-correct-ans">Đáp án: ${esc(key)}</span></div>`;
      }).join('');
      const cardHtml = `<div class="review-item"><div class="review-item-header"><span class="review-part-tag">Điền từ vào đoạn văn</span><span class="review-item-number">Câu ${bank.start + 1}–${bank.start + bank.answers.length}</span></div>
        <div class="review-q-text">${q[0]}</div>
        ${rows}
      </div>`;
      allCards.push(cardHtml);
      if (anyWrong) wrongCards.push(cardHtml);
      return;
    }
    const user = r.answers['m' + i];
    const ok = user === q[2];
    const cardHtml = `<div class="review-item">
      <div class="review-item-header">
        <span class="review-part-tag">Phần I · Trắc nghiệm</span>
        <span class="review-item-number">Câu ${i + 1}</span>
      </div>
      <div class="review-q-text"><b>Câu ${i + 1}.</b> ${questionText(q[0])}</div>
      ${Array.isArray(q[1]) && q[1].length ? `
      <div class="review-options-list">
        ${q[1].map((opt, optIdx) => {
          const isKey = optIdx === q[2];
          const isChosen = optIdx === user;
          const cls = isKey ? 'review-option-row key-correct' : (isChosen && !ok ? 'review-option-row user-wrong' : 'review-option-row');
          const icon = isKey ? '✓' : (isChosen && !ok ? '✗' : '○');
          return `<div class="${cls}"><b>${'ABCD'[optIdx]}.</b> <span>${cleanOptionText(opt)}</span> <span style="margin-left:auto;font-weight:700;">${icon}</span></div>`;
        }).join('')}
      </div>` : ''}
      <div class="review-status-row">
        ${ok ? `<span class="badge-user-ans correct">✓ Bạn đã chọn: ${'ABCD'[user]} (Đúng)</span>` : user === undefined ? `<span class="badge-user-ans unanswered">Chưa trả lời câu này</span>` : `<span class="badge-user-ans wrong">✗ Bạn chọn: ${'ABCD'[user]}. ${cleanOptionText(q[1][user])}</span>`}
        <span class="badge-correct-ans">✓ Đáp án chuẩn: ${'ABCD'[q[2]]}. ${cleanOptionText(q[1][q[2]])}</span>
      </div>
      <div class="solution-box theme-study">
        <div class="solution-header">💡 HƯỚNG DẪN GIẢI CHI TIẾT (KIẾN THỨC LỚP 10):</div>
        <div class="solution-body">${q[3] || 'Áp dụng định nghĩa và kiến thức SGK Lớp 10 để chọn đáp án đúng.'}</div>
      </div>
    </div>`;
    allCards.push(cardHtml);
    if (!ok) wrongCards.push(cardHtml);
  });

  (e.tf || []).forEach((q, i) => {
    let anyWrong = false;
    const subRows = (q.items || []).map((item, j) => {
      const user = r.answers['t' + i + '-' + j];
      const ok = isTfMatch(user, item[1]);
      if (!ok) anyWrong = true;
      const expTrue = isTfTrue(item[1]);
      return `<div class="sub-review">
        <div style="font-size: 14.5px; line-height: 1.5; font-weight:600;"><b>Ý ${'abcd'[j]}):</b> ${cleanItemText(item[0])}</div>
        <div class="review-status-row">
          ${ok ? `<span class="badge-user-ans correct">✓ Bạn chọn: ${user ? 'ĐÚNG' : 'SAI'} (Chính xác)</span>` : user === undefined ? `<span class="badge-user-ans unanswered">Chưa chọn ý này</span>` : `<span class="badge-user-ans wrong">✗ Bạn chọn: ${user ? 'ĐÚNG' : 'SAI'}</span>`}
          <span class="badge-correct-ans">✓ Khẳng định này là: <b>${expTrue ? 'ĐÚNG' : 'SAI'}</b></span>
        </div>
        <div class="solution-box theme-study" style="margin-top:8px;">
          <div class="solution-header">💡 HƯỚNG DẪN GIẢI CHI TIẾT (KIẾN THỨC LỚP 10):</div>
          <div class="solution-body">${item[2] || (expTrue ? 'Khẳng định này là ĐÚNG theo kiến thức Lớp 10.' : 'Khẳng định này là SAI theo kiến thức Lớp 10.')}</div>
        </div>
      </div>`;
    }).join('');
    const cardHtml = `<div class="review-item">
      <div class="review-item-header">
        <span class="review-part-tag">Phần II · Đúng / Sai</span>
        <span class="review-item-number">Câu ${i + 1}</span>
      </div>
      <div class="review-stem-box">
        <div class="review-stem-title">Đề bài chung (Câu ${i + 1}):</div>
        <div class="review-stem-content">${questionText(q.stem)}</div>
      </div>
      ${subRows}
    </div>`;
    allCards.push(cardHtml);
    if (anyWrong) wrongCards.push(cardHtml);
  });

  (e.short || []).forEach((q, i) => {
    const user = r.answers['s' + i];
    const ok = shortCorrect(user, q.answer, q);
    const cardHtml = `<div class="review-item">
      <div class="review-item-header">
        <span class="review-part-tag">Phần III · Trả lời ngắn</span>
        <span class="review-item-number">Câu ${i + 1}</span>
      </div>
      <div class="review-q-text"><b>Câu ${i + 1}.</b> ${questionText(q.text || q.question)}</div>
      <div class="review-status-row">
        ${ok ? `<span class="badge-user-ans correct">✓ Bạn điền: ${esc(user)} (Chính xác)</span>` : user === undefined || String(user).trim() === '' ? `<span class="badge-user-ans unanswered">Chưa điền kết quả</span>` : `<span class="badge-user-ans wrong">✗ Bạn đã điền: ${esc(user)}</span>`}
        <span class="badge-correct-ans">✓ Đáp án chuẩn: <b>${esc(q.answer)}${q.unit ? ' ' + esc(q.unit) : ''}</b></span>
      </div>
      <div class="solution-box theme-study">
        <div class="solution-header">💡 HƯỚNG DẪN GIẢI CHI TIẾT (KIẾN THỨC LỚP 10):</div>
        <div class="solution-body">${q.explain || q.explanation || 'Áp dụng các định luật và công thức tính toán theo chuẩn kiến thức Lớp 10.'}</div>
      </div>
    </div>`;
    allCards.push(cardHtml);
    if (!ok) wrongCards.push(cardHtml);
  });

  const essaySectionHtml = (e.essay && e.essay.length > 0) ? `
    <div class="review-essay-section">
      <h3>Phần ${e.short?.length ? 'IV' : 'III'} · Tự luận (${e.essay.length} câu)</h3>
      ${e.essay.map((q, i) => {
        const userWork = r.answers['tl' + i];
        const mode = r.answers['tlMode' + i] === 'draft' ? 'draft' : 'ai';
        return `<div class="review-item">
          <div class="review-item-header">
            <span class="review-part-tag">Phần ${e.short?.length ? 'IV' : 'III'} · Tự luận</span>
            <span class="review-item-number">${esc(q.title || `Câu ${i + 1}`)}</span>
          </div>
          <div class="review-q-text"><b>${esc(q.title || `Câu ${i + 1}.`)}</b> ${questionText(q.question)}</div>
          <div class="student-essay-box">
            <div class="student-essay-label">${mode === 'draft' ? 'Làm ra giấy (tự đối chiếu) — không chấm AI' : 'Bài làm đã nhập để AI chấm:'}</div>
            <div class="student-essay-body">${mode === 'draft' ? '<em>Không gửi bài làm tới Gemini; tự đối chiếu lời giải bên dưới.</em>' : (userWork ? esc(userWork) : '<em>Chưa nhập bài làm.</em>')}</div>
          </div>
          ${mode === 'ai' ? essayGradeResultHtml(i, r.answers) : ''}
          <div class="solution-box theme-study">
            <div class="solution-header">${examUiIcon('sparkles', 15)} HƯỚNG DẪN GIẢI CHI TIẾT &amp; BAREM ĐIỂM CHẤM:</div>
            <div class="solution-body">${q.solution || 'Áp dụng định lý và kiến thức SGK để trình bày lời giải.'}</div>
          </div>
        </div>`;
      }).join('')}
    </div>` : '';

  const filterBarHtml = allCards.length > 0 ? `
    <div class="review-toggle-bar" role="tablist" aria-label="Lọc câu hỏi kết quả">
      <button type="button" class="tab-btn active" data-review-filter="all">Tất cả câu (${allCards.length})</button>
      <button type="button" class="tab-btn" data-review-filter="wrong">Chỉ câu sai (${wrongCards.length})</button>
    </div>` : '';

  app.innerHTML = `<div class="content">
    <div class="result-panel">
      <div class="result-icon">${examUiIcon(scoreNum >= 7 ? 'trophy' : 'book-2', 28)}</div>
      <h1>${r.reason === 'time' ? 'Đã hết giờ làm bài!' : 'Bạn đã hoàn thành bài thi!'}</h1>
      <p><b>${esc(r.title)}</b> · Hoàn thành: ${formatDate(r.date)}${r.timeSpentText ? ` · ${examUiIcon('clock', 14)} Thời gian làm bài: <b>${esc(r.timeSpentText)}</b>` : (r.timeSpent ? ` · ${examUiIcon('clock', 14)} Thời gian làm bài: <b>${Math.ceil(r.timeSpent / 60)} phút</b>` : '')}</p>
      
      <div class="score">${scoreNum.toFixed(2).replace('.', ',')} / 10 Điểm</div>
      <p>Trả lời đúng: <b>${r.correct}</b> / ${r.total} ý hỏi · Điểm chuẩn cấu trúc Bộ GD&amp;ĐT 2026–2027.</p>
      
      ${sourceLine(e)}
      ${e.paperExam ? `<details class="paper-review-source"><summary>Xem lại đề nguyên bản (${Number(e.pageCount)||1} trang)</summary><div class="original-pdf-pages paper-exam-pages">${Array.from({length:Number(e.pageCount)||1},(_,i)=>i+1).map(n=>`<figure class="original-pdf-page"><img src="${esc(e.paperBase)}-page-${n}.png" alt="Trang ${n} trên ${Number(e.pageCount)||1} của ${esc(e.title)}" loading="lazy"><figcaption>Trang ${n}/${Number(e.pageCount)||1}</figcaption></figure>`).join('')}</div></details>` : ''}
      
      <div class="review-actions">
        ${redoExam ? `<button type="button" class="primary" data-start="${esc(redoExam.id)}">${currentExam ? 'Làm lại đề này' : 'Làm đề phiên bản mới'}</button>` : ''}
        <button type="button" class="secondary" data-viewto="subjects">Về kho đề thi</button>
      </div>

      ${filterBarHtml}

      <div class="review">
        <div class="section-head">
          <h2>Chi tiết lời giải &amp; hướng dẫn chấm (Kiến thức Lớp 10)</h2>
        </div>
        <div id="review-list-all">${allCards.join('')}</div>
        <div id="review-list-wrong" style="display:none;">${wrongCards.length ? wrongCards.join('') : '<div class="notice"><b>Bạn không có câu sai nào!</b><br>Tất cả các câu hỏi trắc nghiệm và trả lời ngắn đều chính xác.</div>'}</div>
        ${essaySectionHtml}
      </div>
    </div>
  </div>`;
  setNav('result');
  tryRenderKatex(app);
}

// Lắng nghe sự kiện toàn cục
function refreshWordBankCard() {
  const card = document.getElementById('word-bank-card');
  if (card && activeExam && activeExam.wordBank) card.outerHTML = renderWordBankQuestion(activeExam);
  persistDraft();
  updateProgress();
}

function placeBankWord(index, word) {
  const bank = wordBankFor(activeExam, index);
  if (!bank || !bank.words.includes(word)) return;
  bank.answers.forEach((_, j) => {
    const key = 'm' + (bank.start + j);
    if (wordBankValue(activeExam, bank.start + j, answers[key]) === word) delete answers[key];
  });
  answers['m' + index] = word;
  selectedBankWord = null;
  refreshWordBankCard();
}

document.addEventListener('click', e => {
  const token = e.target.closest('[data-bank-word]');
  if (token) {
    selectedBankWord = selectedBankWord === token.dataset.bankWord ? null : token.dataset.bankWord;
    refreshWordBankCard();
    return;
  }
  const blank = e.target.closest('[data-bank-blank]');
  if (!blank) return;
  const index = Number(blank.dataset.bankBlank);
  if (selectedBankWord) placeBankWord(index, selectedBankWord);
  else {
    delete answers['m' + index];
    refreshWordBankCard();
  }
});
document.addEventListener('dragstart', e => {
  const token = e.target.closest('[data-bank-word]');
  if (token && e.dataTransfer) e.dataTransfer.setData('text/plain', token.dataset.bankWord);
});
document.addEventListener('dragover', e => {
  if (e.target.closest('[data-bank-blank]')) e.preventDefault();
});
document.addEventListener('drop', e => {
  const blank = e.target.closest('[data-bank-blank]');
  if (!blank) return;
  e.preventDefault();
  placeBankWord(Number(blank.dataset.bankBlank), e.dataTransfer.getData('text/plain'));
});

function isExamNavGuarded() {
  return Boolean(activeExam && !activeExam.originalPdf);
}

function runOrGuardExamNav(e, action) {
  if (isExamNavGuarded()) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    showLeaveModal(action);
    return true;
  }
  action();
  return false;
}

function cancelStopModalAndResume() {
  hideStopModal();
  if (isExamPaused) {
    showPauseModal();
  } else {
    deadline = Date.now() + remainingMs;
    clearInterval(ticker);
    ticker = setInterval(tick, 1000);
    tick();
    persistDraft();
  }
}

document.addEventListener('click', e => {
  // Mobile sidebar drawer & theme toggle
  const menuBtn = e.target.closest('#mobile-menu-btn');
  if (menuBtn) {
    const isOpen = Boolean(document.body && document.body.classList && document.body.classList.contains('sidebar-open'));
    setMobileSidebarOpen(!isOpen);
    return;
  }
  if (e.target.closest('#sidebar-backdrop')) {
    setMobileSidebarOpen(false);
    return;
  }
  const themeBtn = e.target.closest('#theme-toggle-btn');
  if (themeBtn) {
    if (typeof window !== 'undefined' && window.themeManager && typeof window.themeManager.toggle === 'function') {
      window.themeManager.toggle();
    }
    syncThemeToggleButton();
    return;
  }

  // Flag toggle on question cards
  const flagBtn = e.target.closest('[data-flag]');
  if (flagBtn) {
    const key = flagBtn.dataset.flag;
    if (flaggedQuestions.has(key)) flaggedQuestions.delete(key);
    else flaggedQuestions.add(key);
    const isFlagged = flaggedQuestions.has(key);
    flagBtn.classList.toggle('flagged', isFlagged);
    if (typeof flagBtn.setAttribute === 'function') {
      flagBtn.setAttribute('aria-pressed', String(isFlagged));
      flagBtn.setAttribute('title', isFlagged ? 'Bỏ đánh dấu xem lại' : 'Đánh dấu xem lại');
    }
    const labelSpan = flagBtn.querySelector('span:last-child');
    if (labelSpan) labelSpan.textContent = isFlagged ? 'Đã đánh dấu' : 'Đánh dấu xem lại';
    persistDraft();
    updateProgress();
    return;
  }

  // Toggle mobile exam aside drawer ("Bảng câu")
  const asideToggle = e.target.closest('[data-toggle-exam-aside]');
  if (asideToggle) {
    const aside = document.querySelector('.exam-aside');
    if (aside && aside.classList) {
      const nextOpen = !aside.classList.contains('mobile-open');
      aside.classList.toggle('mobile-open', nextOpen);
      if (typeof asideToggle.setAttribute === 'function') {
        asideToggle.setAttribute('aria-expanded', String(nextOpen));
      }
    }
    return;
  }

  // Result / Review filter tabs
  const filterBtn = e.target.closest('[data-review-filter]');
  if (filterBtn) {
    const filter = filterBtn.dataset.reviewFilter;
    document.querySelectorAll('[data-review-filter]').forEach(btn => {
      btn.classList.toggle('active', btn === filterBtn);
    });
    const wList = document.getElementById('review-list-wrong');
    const aList = document.getElementById('review-list-all');
    if (wList && aList) {
      if (filter === 'all') {
        wList.style.display = 'none';
        aList.style.display = 'block';
      } else {
        wList.style.display = 'block';
        aList.style.display = 'none';
      }
    }
    return;
  }

  // Brand link guard during active exam
  const brandLink = e.target.closest('a.brand');
  if (brandLink) {
    if (isExamNavGuarded()) {
      e.preventDefault();
      showLeaveModal(() => {
        try { if (typeof window !== 'undefined' && window.location) window.location.hash = '#home'; } catch (_) {}
        home();
      });
      return;
    }
  }

  // Bắt tất cả các liên kết / nút mở Sổ tay kiến thức
  const hbLink = e.target.closest('a[href="#handbook"], a[href^="#handbook-"], [data-view="handbook"], [data-viewto="handbook"]');
  if (hbLink) {
    const href = hbLink.getAttribute('href') || '#handbook';
    const part = href.replace('#handbook', '').replace(/^-/, '');
    runOrGuardExamNav(e, () => {
      try { if (typeof window !== 'undefined' && window.location) window.location.hash = href; } catch (_) {}
      if (typeof renderHandbook === 'function') renderHandbook(part || 'all');
    });
    return;
  }

  // Bắt các nút điều hướng sidebar .nav-link
  const navLink = e.target.closest('.nav-link[data-view]');
  if (navLink) {
    const v = navLink.dataset.view;
    runOrGuardExamNav(e, () => {
      if (v === 'handbook') {
        if (typeof renderHandbook === 'function') renderHandbook('all');
      } else if (v === 'home') {
        home();
      } else if (v === 'subjects') {
        catalog();
      } else if (v === 'history') {
        history();
      } else if (v === 'ranking') {
        if (typeof window.renderLeaderboardView === 'function') window.renderLeaderboardView();
      } else if (v === 'stats') {
        if (typeof window !== 'undefined' && window.auth && typeof window.auth.renderStatsView === 'function') {
          window.auth.renderStatsView();
        }
      }
    });
    return;
  }

  // Đóng các modal thi khi bấm vào vùng ngoài hộp thoại (backdrop)
  const stopModalOverlay = e.target.closest('#exam-stop-modal');
  if (stopModalOverlay && e.target === stopModalOverlay) {
    cancelStopModalAndResume();
    return;
  }
  const submitModalOverlay = e.target.closest('#exam-submit-modal');
  if (submitModalOverlay && e.target === submitModalOverlay) {
    hideSubmitModal();
    return;
  }
  const leaveModalOverlay = e.target.closest('#exam-leave-modal');
  if (leaveModalOverlay && e.target === leaveModalOverlay) {
    hideLeaveModal();
    return;
  }

  const b = e.target.closest('[data-start],[data-viewto],[data-subjectto],[data-submit],[data-jump],[data-jump-essay],[data-exam-pause],[data-exam-resume],[data-exam-stop],[data-exam-stop-confirm],[data-exam-stop-submit],[data-exam-stop-cancel],[data-exam-submit-confirm],[data-exam-submit-cancel],[data-exam-leave-confirm],[data-exam-leave-cancel]');
  if (!b) return;
  if (b.dataset.start) startExam(b.dataset.start);
  else if (b.dataset.viewto) {
    const dest = b.dataset.viewto;
    runOrGuardExamNav(e, () => {
      const routes = {
        home,
        subjects: () => catalog(),
        handbook: () => (typeof renderHandbook === 'function' ? renderHandbook('all') : null),
        history,
        ranking: () => window.renderLeaderboardView?.(),
        stats: () => window.auth?.renderStatsView?.()
      };
      if (typeof routes[dest] === 'function') routes[dest]();
    });
  }
  else if (b.dataset.subjectto !== undefined) {
    const subjIdx = Number(b.dataset.subjectto);
    runOrGuardExamNav(e, () => catalog(subjIdx));
  }
  else if (b.dataset.submit) {
    if (activeExam) showSubmitModal();
    else submitExam('manual');
  }
  else if (b.dataset.examSubmitConfirm) {
    hideSubmitModal();
    submitExam('manual');
  }
  else if (b.dataset.examSubmitCancel) {
    hideSubmitModal();
  }
  else if (b.dataset.examLeaveConfirm) {
    leaveExamAndNavigate();
  }
  else if (b.dataset.examLeaveCancel) {
    hideLeaveModal();
  }
  else if (b.dataset.jump) {
    const targetId = b.dataset.jump;
    const el = document.getElementById(targetId) || document.getElementById('q-' + targetId);
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const aside = document.querySelector('.exam-aside');
    if (aside && aside.classList) aside.classList.remove('mobile-open');
    const toggleBtn = document.querySelector('[data-toggle-exam-aside]');
    if (toggleBtn && typeof toggleBtn.setAttribute === 'function') toggleBtn.setAttribute('aria-expanded', 'false');
  }
  else if (b.dataset.jumpEssay !== undefined) {
    const el = document.getElementById('essay-' + b.dataset.jumpEssay);
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const aside = document.querySelector('.exam-aside');
    if (aside && aside.classList) aside.classList.remove('mobile-open');
  }
  else if (b.dataset.examPause) pauseExam();
  else if (b.dataset.examResume) resumeExam();
  else if (b.dataset.examStop) confirmStopExam();
  else if (b.dataset.examStopConfirm) stopExamFinal();
  else if (b.dataset.examStopSubmit) {
    hideStopModal();
    hidePauseModal();
    submitExam('manual');
  }
  else if (b.dataset.examStopCancel) {
    cancelStopModalAndResume();
  }
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const submitModal = document.getElementById('exam-submit-modal');
  if (submitModal && submitModal.style.display === 'flex') {
    hideSubmitModal();
    return;
  }
  const leaveModal = document.getElementById('exam-leave-modal');
  if (leaveModal && leaveModal.style.display === 'flex') {
    hideLeaveModal();
    return;
  }
  const stopModal = document.getElementById('exam-stop-modal');
  if (stopModal && stopModal.style.display === 'flex') {
    cancelStopModalAndResume();
    return;
  }
  const pauseModal = document.getElementById('exam-pause-modal');
  if (pauseModal && pauseModal.style.display === 'flex') {
    resumeExam();
    return;
  }
  const aside = document.querySelector('.exam-aside.mobile-open');
  if (aside && aside.classList) {
    aside.classList.remove('mobile-open');
    const toggleBtn = document.querySelector('[data-toggle-exam-aside]');
    if (toggleBtn && typeof toggleBtn.setAttribute === 'function') toggleBtn.setAttribute('aria-expanded', 'false');
    return;
  }
  if (typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('sidebar-open')) {
    setMobileSidebarOpen(false);
  }
});

function handleExamInput(e) {
  const t = e.target;
  if (!t || !t.dataset || !t.dataset.kind) return;
  if (t.dataset.kind === 'm') {
    answers['m' + t.dataset.index] = Number(t.value);
    const optionsWrap = t.closest?.('.options');
    if (optionsWrap) {
      optionsWrap.querySelectorAll('.option').forEach(lbl => {
        const inp = lbl.querySelector('input[type="radio"]');
        lbl.classList.toggle('selected', Boolean(inp && inp.checked));
      });
    }
  }
  else if (t.dataset.kind === 't') answers['t' + t.dataset.index] = t.value === 'true';
  else if (t.dataset.kind === 's') answers['s' + t.dataset.index] = t.value;
  else if (t.dataset.kind === 'tl') {
    answers['tl' + t.dataset.index] = t.value;
    const grade = answers['tlGrade' + t.dataset.index];
    if (grade && grade.answerSnapshot !== String(t.value).trim()) delete answers['tlGrade' + t.dataset.index];
    delete answers['tlGradeError' + t.dataset.index];
    updateEssayGradePanel(Number(t.dataset.index));
  }
  else if (t.dataset.kind === 'tlmode') {
    answers['tlMode' + t.dataset.index] = t.value === 'draft' ? 'draft' : 'ai';
    if (t.value === 'draft') {
      delete answers['tlGrade' + t.dataset.index];
      delete answers['tlGradeError' + t.dataset.index];
    }
    updateEssayModeUI(Number(t.dataset.index));
  }
  persistDraft();
  updateProgress();
}
document.addEventListener('input', handleExamInput);
document.addEventListener('change', handleExamInput);

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('hashchange', () => {
    const h = (typeof location !== 'undefined' && location.hash) ? location.hash : '';
    if (h === '#app' || h.startsWith('#paper-page-') || h.startsWith('#hb-')) return;
    if (isExamNavGuarded()) {
      isExamPaused = true;
      remainingMs = Math.max(0, deadline - Date.now());
      clearInterval(ticker);
      persistDraft();
      window.examPresence?.stop('paused');
      activeExam = null;
      if (typeof document !== 'undefined' && document.body && document.body.classList) {
        document.body.classList.remove('exam-focus-mode');
      }
    }
    if (h === '#history') history();
    else if (h === '#ranking') { if (typeof window.renderLeaderboardView === 'function') window.renderLeaderboardView(); }
    else if (h === '#stats') { if (typeof window !== 'undefined' && window.auth && typeof window.auth.renderStatsView === 'function') window.auth.renderStatsView(); }
    else if (h.startsWith('#subject-')) catalog(Number(h.split('-')[1]));
    else if (h === '#subjects') catalog();
    else if (h === '#handbook' || h.startsWith('#handbook-')) {
      const part = h.replace('#handbook', '').replace(/^-/, '');
      if (typeof renderHandbook === 'function') renderHandbook(part || 'all');
    }
    else home();
  });
}

// Khởi chạy khi nạp trang
if (typeof location !== 'undefined' && location.hash && typeof window !== 'undefined' && window.dispatchEvent) {
  window.dispatchEvent(new Event('hashchange'));
} else {
  home();
}
