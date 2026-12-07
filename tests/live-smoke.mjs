// Run against a local, disposable ledger. This test posts one real journal.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
const api=(process.env.ACCOUNTING_URL??'http://127.0.0.1:8080')+'/api';
const date=new Date().toISOString().slice(0,10),month=date.slice(0,7);
const code='1000', accounts=await fetch(api+'/accounts').then(r=>r.json());
assert.ok(accounts.some(a=>a.code===code));
async function debit(){const res=await fetch(api+'/trial-balance?month='+month);assert.equal(res.status,200);return BigInt((await res.json()).find(x=>x.account===code)?.periodDebit??0);}
const before=await debit(), payload={requestId:randomUUID(),date,memo:'Live test '+randomUUID(),lines:[{account:code,debit:123,credit:0},{account:'3000',debit:0,credit:123}]};
const post=body=>fetch(api+'/journals',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
assert.equal((await post({...payload,lines:[payload.lines[0],{...payload.lines[1],credit:122}]})).status,400);
const results=await Promise.all([post(payload),post(payload)]);
for(const res of results)assert.equal(res.status,200);
const ids=await Promise.all(results.map(r=>r.json()));assert.equal(ids[0].number,ids[1].number);
assert.equal((await post({...payload,memo:'Changed memo'})).status,409);
const entries=await fetch(api+'/journals').then(r=>r.json());
assert.equal(entries.filter(x=>x.memo===payload.memo).length,1);
for(let attempt=0;attempt<60;attempt++){if(await debit()===before+123n)break;await delay(500);}
assert.equal(await debit(),before+123n);
console.log('Passed journal validation, concurrent retry, conflicting request, history and Kafka projection.');
