import test from 'node:test';
import assert from 'node:assert/strict';
import {amount,cents,summarize} from '../apps/web/money.js';
test('exact conversion and limits',()=>{
  assert.equal(cents('123.4'),12340);assert.equal(cents('0.01'),1);
  assert.equal(cents('999999999.99'),99999999999);
  for(const s of ['1e4','1.001','-1.10','1000000000'])assert.throws(()=>cents(s));
});
test('totals beyond JS safe integer format exactly',()=>{
  assert.equal(amount('-9007199254740993'),'−90,071,992,547,409.93');
});
test('trial balance nets each account independently and separates monthly activity',()=>{
  const accounts=[{code:'1000'},{code:'4000'},{code:'5000'}];
  const rows=summarize(accounts,[{account:'1000',debit:'12000',credit:'2000',periodDebit:'2000',periodCredit:'500'},{account:'4000',debit:'0',credit:'10000',periodDebit:'0',periodCredit:'1500'}]);
  assert.deepEqual(rows.map(x=>[x.dr,x.cr,x.change]),[[10000n,0n,1500n],[0n,10000n,-1500n],[0n,0n,0n]]);
});
