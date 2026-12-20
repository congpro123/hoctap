(function () {
  'use strict';

  const DEFAULT_API = 'https://hoctap-ai-grading.onrender.com';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const formatScore = value => Number(value || 0).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  const roleLabel = role => role === 'admin' ? 'Admin' : role === 'teacher' ? 'Giáo viên' : 'Học sinh';
  const svgIcon = (name, cls = 'ui-icon') => `<span class="${cls} nav-icon-mask" style="--nav-icon:url('vendor/tabler/icons/${name}.svg')" aria-hidden="true"></span>`;

  function apiBase() {
    if (typeof window !== 'undefined' && window.API_BASE) return String(window.API_BASE).replace(/\/+$/, '');
    try {
      const host = window.location && window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1') return window.location.origin.replace(/\/+$/, '');
    } catch (_) {}
    return DEFAULT_API;
  }

  function authHeaders() {
    const h = {};
    try {
      const token = window.auth && typeof window.auth.getToken === 'function' ? window.auth.getToken() : '';
      if (token) h.Authorization = `Bearer ${token}`;
    } catch (_) {}
    return h;
  }

  function renderLive(live) {
    const people = Array.isArray(live?.activeUsers) ? live.activeUsers : [];
    const count = Number(live?.count || 0);
    if (!people.length) {
      return `<p class="leaderboard-empty">${count > 0 ? `Hiện có ${count} bạn đang làm bài.` : 'Hiện chưa có ai đang làm bài.'}</p>`;
    }
    return `<div class="public-live-grid">${people.map(p => `
      <article class="public-live-person">
        <span class="live-dot" aria-hidden="true"></span>
        <div><strong>${esc(p.displayName || 'Học sinh')}</strong><small>${p.status === 'paused' ? 'Tạm dừng' : 'Đang làm'}</small></div>
        <span>${esc(p.examTitle || p.examId || 'Đề thi')}</span>
      </article>`).join('')}</div>`;
  }

  async function renderLeaderboardView() {
    if (typeof setNav === 'function') setNav('ranking');
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `<div class="content leaderboard-page"><div class="leaderboard-loading">${svgIcon('clock')} Đang tải bảng xếp hạng…</div></div>`;
    try {
      const res = await fetch(`${apiBase()}/api/leaderboard`, { headers: authHeaders(), cache: 'no-store' });
      if (!res.ok) throw new Error('Không tải được dữ liệu bảng xếp hạng.');
      const data = await res.json();
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const podium = rows.slice(0, 3);

      app.innerHTML = `
        <div class="content leaderboard-page">
          <div class="page-head">
            <div>
              <h1>Bảng xếp hạng</h1>
              <p>Xếp hạng theo số lượt làm bài, điểm trung bình và điểm cao nhất (dữ liệu từ máy chủ).</p>
            </div>
            <button type="button" class="secondary" id="btn-refresh-leaderboard">${svgIcon('refresh')} Làm mới</button>
          </div>
          <section class="panel" style="margin-bottom:16px;">
            <h2>Đang làm bài trực tiếp (${Number(data.live?.count || 0)})</h2>
            ${renderLive(data.live)}
          </section>
          ${podium.length ? `
            <div class="podium-grid" style="margin-bottom:16px;">
              ${podium.map(r => `
                <article class="podium-card rank-${r.rank}">
                  <span class="podium-rank">#${r.rank}</span>
                  <strong>${esc(r.name)}</strong>
                  <small>${roleLabel(r.role)} · ${r.attempts} lượt</small>
                  <div class="podium-score">TB ${formatScore(r.average)} · Cao nhất ${formatScore(r.best)}</div>
                </article>`).join('')}
            </div>` : ''}
          <section class="panel">
            ${rows.length ? `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr><th>Hạng</th><th>Học sinh</th><th>Lượt làm</th><th>Điểm TB</th><th>Cao nhất</th></tr>
                  </thead>
                  <tbody>
                    ${rows.map(r => `
                      <tr>
                        <td><b>#${r.rank}</b></td>
                        <td><b>${esc(r.name)}</b>${r.username ? ` <small>(@${esc(r.username)})</small>` : ''}</td>
                        <td>${r.attempts}</td>
                        <td>${formatScore(r.average)}</td>
                        <td>${formatScore(r.best)}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>` : '<p class="leaderboard-empty">Chưa có bài nộp nào trên máy chủ. Hãy làm đề đầu tiên!</p>'}
          </section>
        </div>
      `;
      const btn = document.getElementById('btn-refresh-leaderboard');
      if (btn) btn.onclick = () => renderLeaderboardView();
    } catch (err) {
      app.innerHTML = `
        <div class="content leaderboard-page">
          <div class="notice error" style="text-align:center;padding:24px;">
            <b>Chưa tải được bảng xếp hạng</b>
            <p>${esc(err.message || 'Không kết nối được máy chủ.')}</p>
            <button type="button" class="primary" id="btn-retry-leaderboard">Thử lại</button>
          </div>
        </div>
      `;
      const btn = document.getElementById('btn-retry-leaderboard');
      if (btn) btn.onclick = () => renderLeaderboardView();
    }
    const crumb = document.getElementById('crumb');
    if (crumb) crumb.textContent = 'BẢNG XẾP HẠNG';
  }

  window.renderLeaderboardView = renderLeaderboardView;
})();
