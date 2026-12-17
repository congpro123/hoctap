const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const base = 'https://khkt-e54b4-default-rtdb.asia-southeast1.firebasedatabase.app';
const calls = [];
const ctx = {
  window: {}, console,
  localStorage: {getItem: key => key === 'hoctap-firebase-url' ? 'https://old.invalid' : null, setItem(){}, removeItem(){}},
  fetch: async (url, opts) => {
    calls.push([url, opts.method || 'GET']);
    return {ok:false, status:401};
  }
};
for (const file of ['auth','leaderboard','exam-presence']) {
  const source = fs.readFileSync(__dirname + '/../dist/' + file + '.js','utf8');
  assert.ok(source.includes(base));
  assert.ok(!source.includes('restful-api.dev'));
  if (file === 'auth') vm.runInNewContext(source.replace('window.auth = auth;', 'window.auth = auth; window.db = CloudDB;'),ctx);
}
(async () => {
  const db = ctx.window.db;
  assert.equal(await db.pushUser({username:'demo'}),false);
  assert.equal(await db.pushResult({id:'demo'}),false);
  assert.ok(calls.length >= 2);
  for (const [url,method] of calls) {
    assert.ok([base+'/results.json',base+'/users.json'].includes(url));
    assert.equal(method,'GET');
  }
  ctx.fetch = async () => ({ok:true,json:async()=>null});
  assert.equal((await db.fetchUsers()).length,0);
  assert.equal((await db.fetchResults()).length,0);
  let payload;
  ctx.fetch = async (url, opts) => {
    if (opts.method === 'PUT') payload = JSON.parse(opts.body);
    return {ok:true, json:async()=>null};
  };
  const demo = {id:'u-demo', username:'demo', name:'Demo', role:'student', password:'local-only', token:'private'};
  ctx.window.auth.getLocalUsers = () => [demo];
  await db.pushUser(demo);
  assert.deepEqual(payload, [{id:'u-demo',username:'demo',name:'Demo',role:'student'}]);
  assert.equal(demo.password,'local-only');
  ctx.window.auth.getLocalUsers = () => payload;
  assert.equal(ctx.window.auth.login('demo','undefined').success,false);
})().catch(err=>{console.error(err);process.exitCode=1});
