const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:375,height:820}});
    let verified = false, deny = false, data = {}, requests = 0;
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const req = route.request(), url = new URL(req.url());
      if (url.origin === 'http://localhost' && /^\/[\w.-]+$/.test(url.pathname))
        return route.fulfill({path:path.join(__dirname,'../dist',url.pathname)});
      const reply = (json,status=200) => route.fulfill({json,status,headers:{'access-control-allow-origin':'*'}});
      if (url.hostname === 'identitytoolkit.googleapis.com')
        return reply(url.pathname.endsWith(':lookup') ? {users:[{localId:'demo',emailVerified:verified}]} : {idToken:'dummy',localId:'demo'});
      if (url.hostname !== 'khkt-e54b4-default-rtdb.asia-southeast1.firebasedatabase.app' ||
          url.pathname !== '/hoctap/hk1/demo.json' || url.search !== '?auth=dummy') return route.abort();
      requests++;
      if (deny) return reply({},401);
      if (req.method() === 'PATCH') data = req.postDataJSON();
      return reply(data);
    });
    await page.goto('http://localhost/index.html');
    await page.evaluate(() => {
      const one = {userId:'a',id:'toan-10-de-01',date:'2026-12-17T12:00:00.000Z',points:8,maxPoints:10,historyEpoch:'new',answers:{fake:true},password:'secret'};
      window.auth.getCurrentUser = () => ({id:'a'});
      window.auth.HISTORY_EPOCH = 'new';
      window.auth.getLocalResults = () => [one,{...one,userId:'b',points:1},{...one,historyEpoch:'old',points:2}];
      document.body.innerHTML = '<div id="test"></div>';
      window.mountScoreSync(document.querySelector('#test'),'a');
    });
    await page.locator('summary').click();
    const submit = async text => {
      await page.locator('[name=email]').fill('demo@example.invalid');
      await page.locator('[name=secret]').fill('demo1234');
      await page.locator('button.primary').click();
      await page.getByRole('status').filter({hasText:text}).waitFor({timeout:4000});
      assert.equal(await page.locator('[name=secret]').inputValue(),'');
    };
    await submit('Hãy xác minh');
    assert.equal(requests,0);
    verified = true;
    deny = true;
    await submit('Chưa xác nhận');
    deny = false;
    await submit('Đã đồng bộ');
    assert.deepEqual(Object.values(data),[{id:'toan-10-de-01',date:'2026-12-17T12:00:00.000Z',points:8,maxPoints:10}]);
    assert.equal(await page.locator('ol li').count(),1);
    await page.locator('button[type=button]').click();
    assert.equal(await page.locator('ol li').count(),0);
    const before = requests;
    await page.evaluate(()=>{window.auth.getCurrentUser = () => ({id:'b'});});
    await page.locator('[name=email]').fill('demo@example.invalid');
    await page.locator('[name=secret]').fill('demo1234');
    await page.locator('form').evaluate(form=>form.requestSubmit());
    assert.equal(requests,before);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
