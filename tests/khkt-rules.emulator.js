const assert = require('node:assert/strict');
const rules = require('../database.rules.json');
const origin = 'http://127.0.0.1:19317/';
const namespace = 'demo-hoctap-hk1';
async function request(path, uid, value, verified = true) {
  const options = {redirect:'error',headers:{'Content-Type':'application/json'}};
  const url = new URL(path + '.json?ns=' + namespace,origin);
  if (path === '.settings/rules') {
    options.headers.Authorization = 'Bearer owner';
    options.method = 'PUT';
  } else if (uid) {
    const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
    const now = Math.floor(Date.now()/1000);
    const claims = {sub:uid,user_id:uid,iat:now,exp:now+3600,auth_time:now,aud:namespace,
      iss:'https://securetoken.google.com/'+namespace,email_verified:verified,firebase:{sign_in_provider:'password'}};
    url.searchParams.set('auth',encode({alg:'none',typ:'JWT'})+'.'+encode(claims)+'.');
  }
  if (value !== undefined) {
    options.method ||= 'PATCH';
    options.body = JSON.stringify(value);
  }
  return fetch(url,options);
}
(async () => {
  const init = await request('.settings/rules',null,rules);
  assert.equal(init.status,200,await init.text());
  const root = 'hoctap/hk1/alice';
  const row = {id:'toan-10-de-01',date:'2026-12-17T12:00:00.000Z',points:8,maxPoints:10};
  const key = row.id + '_' + Date.parse(row.date);
  const patch = {[key]:row};
  const saved = await request(root,'alice',patch);
  assert.equal(saved.status,200,await saved.text());
  assert.deepEqual(await (await request(root,'alice')).json(),patch);
  for (const [uid,verified] of [[null,false],['alice',false],['bob',true]]) {
    for (const body of [undefined,patch]) {
      assert.equal((await request(root,uid,body,verified)).status,401,uid+' / '+verified);
    }
  }
  for (const path of ['users','results','hoctap/hk1']) {
    assert.equal((await request(path,'alice')).status,401,path);
    assert.equal((await request(path,'alice',patch)).status,401,path);
  }
  for (const bad of [{points:11},{points:-1},{password:'fake'},{id:'invalid'},{id:'vatli-10-de-01'},{date:'x'.repeat(24)},{answers:{x:true}}]) {
    assert.equal((await request(root,'alice',{[key]:{...row,...bad}})).status,401,JSON.stringify(bad));
  }
  assert.equal((await request(root,'alice',{[key]:null})).status,401);
  assert.deepEqual(await (await request(root,'alice')).json(),patch);
  console.log('PASS: verified owner, isolation, schema and locked paths');
})().catch(e=>{console.error(e);process.exitCode=1});
