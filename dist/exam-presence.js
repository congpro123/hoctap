// Lightweight exam presence backed by server.js /api/presence/* (no Firebase, no answers/scores).
(function () {
  'use strict';

  const DEFAULT_API = 'https://hoctap-ai-grading.onrender.com';
  const HEARTBEAT_MS = 25000;
  const POLL_MS = 12000;
  const SUBJECT_LABELS = {
    math: 'Toán',
    physics: 'Vật lý',
    chemistry: 'Hóa học',
    agriculture: 'Công nghệ NN'
  };

  let currentExam = null;
  let currentSessionId = null;
  let startedAt = null;
  let paused = false;
  let heartbeatTimer = null;
  let publicTimer = null;
  let adminTimer = null;
  let publicRefreshing = false;
  let adminRefreshing = false;
  let lastPayload = { count: 0, byExam: {}, activeUsers: [] };

  function apiBase() {
    if (typeof window !== 'undefined' && window.API_BASE) {
      return String(window.API_BASE).replace(/\/+$/, '');
    }
    try {
      const host = window.location && window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1') {
        return window.location.origin.replace(/\/+$/, '');
      }
    } catch (_) {}
    return DEFAULT_API;
  }

  function newId() {
    try { return crypto.randomUUID(); }
    catch (_) { return 's-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10); }
  }

  function authHeaders(extra = {}) {
    const headers = { ...extra };
    try {
      const token = window.auth && typeof window.auth.getToken === 'function' ? window.auth.getToken() : '';
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch (_) {}
    return headers;
  }

  function isLoggedIn() {
    return Boolean(window.auth && typeof window.auth.isLoggedIn === 'function' && window.auth.isLoggedIn());
  }

  function elapsedMinutes(iso) {
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return 0;
    return Math.max(0, Math.floor((Date.now() - t) / 60000));
  }

  function sendHeartbeat() {
    if (!currentExam || !isLoggedIn()) return;
    if (!currentSessionId) currentSessionId = newId();
    const payload = {
      sessionId: currentSessionId,
      examId: currentExam.id,
      examTitle: currentExam.title,
      subject: currentExam.subject || 'math',
      status: paused ? 'paused' : 'active',
      startedAt
    };
    fetch(`${apiBase()}/api/presence/heartbeat`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  }

  function stop() {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
    const sid = currentSessionId;
    if (sid && isLoggedIn()) {
      fetch(`${apiBase()}/api/presence/${encodeURIComponent(sid)}`, {
        method: 'DELETE',
        headers: authHeaders(),
        keepalive: true
      }).catch(() => {});
    }
    currentExam = null;
    currentSessionId = null;
    startedAt = null;
  }

  function start(exam, isPaused) {
    if (!exam) return;
    if (currentExam && currentExam.id !== exam.id) stop();
    if (!currentSessionId) {
      currentSessionId = newId();
      startedAt = new Date().toISOString();
    }
    currentExam = {
      id: exam.id,
      title: exam.title || exam.id,
      subject: exam.subject || 'math'
    };
    paused = Boolean(isPaused);
    clearInterval(heartbeatTimer);
    sendHeartbeat();
    heartbeatTimer = setInterval(sendHeartbeat, HEARTBEAT_MS);
  }

  function setPaused(value) {
    if (!currentExam) return;
    paused = Boolean(value);
    sendHeartbeat();
  }

  async function fetchPresence() {
    const res = await fetch(`${apiBase()}/api/presence`, {
      headers: authHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Presence unavailable');
    const data = await res.json();
    lastPayload = {
      count: Number(data.count || 0),
      byExam: data.byExam && typeof data.byExam === 'object' ? data.byExam : {},
      activeUsers: Array.isArray(data.activeUsers) ? data.activeUsers : []
    };
    return lastPayload;
  }

  function renderAdmin(root, data) {
    root.replaceChildren();
    const users = Array.isArray(data?.activeUsers) ? data.activeUsers : [];
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;';
    const title = document.createElement('strong');
    title.textContent = `Đang làm bài trực tiếp (${data?.count || 0})`;
    header.appendChild(title);
    root.appendChild(header);
    if (!users.length) {
      const empty = document.createElement('p');
      empty.style.cssText = 'opacity:.75;margin:0;';
      empty.textContent = 'Hiện chưa có học sinh nào đang làm bài.';
      root.appendChild(empty);
      return;
    }
    const ul = document.createElement('ul');
    ul.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:6px;';
    users.forEach(u => {
      const li = document.createElement('li');
      li.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--border,rgba(127,127,127,.22));border-radius:8px;flex-wrap:wrap;';
      const left = document.createElement('span');
      const nameEl = document.createElement('b');
      nameEl.textContent = u.displayName || 'Học sinh';
      const subEl = document.createElement('small');
      subEl.style.marginLeft = '6px';
      subEl.style.opacity = '0.8';
      subEl.textContent = `${SUBJECT_LABELS[u.subject] || u.subject || ''} · ${u.status === 'paused' ? 'Tạm dừng' : 'Đang làm'} · ${elapsedMinutes(u.startedAt)} phút`;
      left.append(nameEl, subEl);
      const right = document.createElement('small');
      right.textContent = u.examTitle || u.examId || '';
      li.append(left, right);
      ul.appendChild(li);
    });
    root.appendChild(ul);
  }

  function mountAdmin() {
    clearInterval(adminTimer);
    const root = document.getElementById('exam-presence-panel');
    if (!root || !window.auth || !window.auth.isAdmin()) return;
    const refresh = async () => {
      if (adminRefreshing) return;
      if (!root.isConnected || location.hash !== '#stats') {
        clearInterval(adminTimer);
        adminTimer = null;
        return;
      }
      adminRefreshing = true;
      try {
        const data = await fetchPresence();
        renderAdmin(root, data);
      } catch (_) {
        root.textContent = 'Chưa tải được danh sách người đang làm bài.';
      } finally {
        adminRefreshing = false;
      }
    };
    refresh();
    adminTimer = setInterval(refresh, POLL_MS);
  }

  function mountPublic() {
    clearInterval(publicTimer);
    const badge = document.getElementById('public-exam-count');
    if (!badge) return;
    badge.setAttribute('role', 'button');
    badge.setAttribute('tabindex', '0');
    badge.setAttribute('aria-expanded', 'false');
    let panel = document.getElementById('public-exam-people-panel');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'public-exam-people-panel';
      panel.className = 'public-exam-people-panel';
      panel.hidden = true;
      document.body.appendChild(panel);
    }

    const renderPanel = data => {
      panel.replaceChildren();
      const h = document.createElement('h3');
      h.textContent = `Đang làm bài: ${data.count}`;
      panel.appendChild(h);
      if (!isLoggedIn()) {
        const p = document.createElement('p');
        p.textContent = 'Đăng nhập để xem chi tiết bạn nào đang làm đề nào.';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'primary';
        btn.textContent = 'Đăng nhập';
        btn.onclick = () => {
          panel.hidden = true;
          badge.setAttribute('aria-expanded', 'false');
          window.auth?.openModal?.('login', true);
        };
        panel.append(p, btn);
        return;
      }
      const list = data.activeUsers || [];
      if (!list.length) {
        const empty = document.createElement('p');
        empty.textContent = 'Hiện chưa có ai đang làm bài.';
        panel.appendChild(empty);
        return;
      }
      const ul = document.createElement('ul');
      list.forEach(u => {
        const li = document.createElement('li');
        const dot = document.createElement('span');
        dot.className = 'live-dot';
        const info = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = u.displayName || 'Học sinh';
        const meta = document.createElement('small');
        meta.textContent = `${SUBJECT_LABELS[u.subject] || ''} · ${u.status === 'paused' ? 'Tạm dừng' : 'Đang làm'} · ${elapsedMinutes(u.startedAt)} phút`;
        const ex = document.createElement('span');
        ex.textContent = u.examTitle || u.examId || '';
        info.append(name, meta);
        li.append(dot, info, ex);
        ul.appendChild(li);
      });
      panel.appendChild(ul);
    };

    const toggle = () => {
      panel.hidden = !panel.hidden;
      badge.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) renderPanel(lastPayload);
    };
    badge.onclick = toggle;
    badge.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };

    const refresh = async () => {
      if (publicRefreshing) return;
      publicRefreshing = true;
      try {
        const data = await fetchPresence();
        badge.textContent = `${data.count} đang làm bài`;
        badge.title = 'Bấm để xem chi tiết';
        if (!panel.hidden) renderPanel(data);
        // Update optional live badges on exam cards
        document.querySelectorAll('[data-start]').forEach(btn => {
          const examId = btn.getAttribute('data-start');
          const c = data.byExam[examId] || 0;
          const card = btn.closest('.card, .exam-card, article');
          if (!card) return;
          let pill = card.querySelector('.live-exam-pill');
          if (c > 0) {
            if (!pill) {
              pill = document.createElement('span');
              pill.className = 'live-exam-pill';
              pill.style.cssText = 'font-size:0.75rem;color:var(--accent-primary,#1B7A56);font-weight:600;margin-left:6px;';
              btn.parentNode?.insertBefore(pill, btn);
            }
            pill.textContent = `${c} bạn đang làm`;
          } else if (pill) {
            pill.remove();
          }
        });
      } catch (_) {
        badge.textContent = 'Đang cập nhật...';
      } finally {
        publicRefreshing = false;
      }
    };
    refresh();
    publicTimer = setInterval(refresh, POLL_MS);
  }

  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', () => { if (currentExam) sendHeartbeat(); });
  window.addEventListener('focus', () => { if (currentExam) sendHeartbeat(); });
  window.addEventListener('visibilitychange', () => { if (!document.hidden && currentExam) sendHeartbeat(); });

  window.examPresence = {
    start,
    setPaused,
    stop,
    mountAdmin,
    mountPublic,
    getExamCount: examId => (lastPayload.byExam && lastPayload.byExam[examId]) || 0
  };
})();
