(() => {
  'use strict';
  // Đã bỏ hoàn toàn đồng bộ KHKT Firebase cũ; dữ liệu tự đồng bộ qua server.js (Supabase/SQLite).
  window.mountScoreSync = (root) => {
    if (!root) return;
    root.innerHTML = '';
  };
})();
