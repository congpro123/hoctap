(() => {
  'use strict';
  const base = 'https://khkt-e54b4-default-rtdb.asia-southeast1.firebasedatabase.app/hoctap/hk1/';
  const api = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  const key = 'AIzaSyBt3owkOkh4JLljNxHvcTnBkrZN29kec_c';
  async function identity(action, body) {
    const res = await fetch(api + action + '?key=' + key, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
      cache:'no-store', redirect:'error'
    });
    if (!res.ok) throw Error('auth');
    return res.json();
  }

  function valid(r) {
    return r && /^(toan|vatli|hoahoc)-10-de-(0[1-9]|10)$/.test(r.id) &&
      typeof r.date === 'string' && Number.isFinite(Date.parse(r.date)) &&
      Number.isFinite(r.points) && r.points >= 0 && r.points <= r.maxPoints &&
      Number.isFinite(r.maxPoints) && r.maxPoints > 0 && r.maxPoints <= 10;
  }

  async function synchronize(account, rows, userId, active) {
    const result = await identity('lookup', {idToken:account.idToken});
    const profile = result.users?.[0];
    if (!profile?.emailVerified) throw Error('verify');
    if (!account.localId || profile.localId !== account.localId || !/^[A-Za-z0-9_-]+$/.test(account.localId)) throw Error('auth');
    const url = base + account.localId + '.json?auth=' + encodeURIComponent(account.idToken);
    const changes = {};
    for (const r of rows) {
      if (r.userId !== userId || r.historyEpoch !== window.auth.HISTORY_EPOCH || !valid(r)) continue;
      const {id,date,points,maxPoints} = r;
      changes[id + '_' + Date.parse(date)] = {id,date,points,maxPoints};
    }
    const options = {cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'};
    if (!active()) throw Error('changed');
    if (Object.keys(changes).length) {
      const put = await fetch(url,{...options,method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(changes)});
      if (!put.ok) throw Error('db');
    }
    const read = await fetch(url,options);
    if (!read.ok) throw Error('db');
    const cloud = await read.json() || {};
    if (!active() || Object.keys(changes).some(k => !valid(cloud[k]) || cloud[k].points !== changes[k].points)) throw Error('db');
    return Object.values(cloud).filter(valid).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  }

  window.mountScoreSync = (root, userId) => {
    if (!root || !userId) return;
    root.innerHTML = `<details class="notice score-sync">
      <summary>Đồng bộ điểm cá nhân với KHKT</summary>
      <p>Tài khoản email này tách biệt với tên đăng nhập trên máy. Sau khi xác minh email, chọn Đồng bộ để gửi mã đề, thời điểm và điểm của bạn rồi xem kết quả từ các thiết bị khác. Đáp án chỉ lưu trên máy.</p>
      <form><label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>Mật khẩu KHKT <input type="password" name="secret" minlength="6" autocomplete="current-password" required></label>
      <button type="submit" class="primary">Đồng bộ</button>
      <button type="submit" class="secondary" value="signup">Tạo tài khoản và gửi email xác minh</button>
      <button type="button" class="secondary">Ẩn điểm trực tuyến</button></form>
      <p role="status"></p><ol></ol></details>`;
    const form = root.querySelector('form'), status = root.querySelector('[role=status]'), list = root.querySelector('ol');
    const active = () => root.isConnected && window.auth.getCurrentUser()?.id === userId;
    const clear = () => { list.replaceChildren(); status.textContent = ''; };
    form.oninput = clear;
    form.querySelector('[type=button]').onclick = () => { form.reset(); clear(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!active() || form.dataset.busy) return;
      const signup = event.submitter?.value === 'signup';
      const email = form.elements.email.value.trim(), password = form.elements.secret.value;
      form.elements.secret.value = '';
      form.dataset.busy = '1';
      for (const el of form.elements) el.disabled = true;
      clear();
      status.textContent = 'Đang kết nối KHKT…';
      try {
        const account = await identity(signup ? 'signUp' : 'signInWithPassword',{email,password,returnSecureToken:true});
        if (signup) {
          await identity('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:account.idToken});
          status.textContent = 'Hãy mở email xác minh rồi nhập lại mật khẩu để đồng bộ.';
          return;
        }
        const scores = await synchronize(account,window.auth.getLocalResults(),userId,active);
        if (!active()) return;
        status.textContent = 'Đã đồng bộ. Số lượt thi trực tuyến: ' + scores.length;
        for (const r of scores) {
          const li = document.createElement('li');
          li.textContent = r.id + ' · ' + new Date(r.date).toLocaleString('vi-VN') + ' · ' + r.points + '/' + r.maxPoints;
          list.append(li);
        }
      } catch (err) {
        status.textContent = err.message === 'verify' ? 'Hãy xác minh email trước khi đồng bộ.' :
          err.message === 'auth' ? 'Không thể xác thực. Kiểm tra email, mật khẩu và trạng thái tài khoản.' :
          'Chưa xác nhận được đồng bộ. Kết quả trên máy vẫn được giữ nguyên.';
      } finally {
        delete form.dataset.busy;
        for (const el of form.elements) el.disabled = false;
      }
    };
  };
})();
