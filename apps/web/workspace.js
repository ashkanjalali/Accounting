import {amount,cents,summarize} from './money.js';
const $=id=>document.getElementById(id);
const localDate=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const pages=['Overview','General journal','Trial balance','Chart of accounts','Income statement','Balance sheet'];
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h5','M3 20h18 M6 16V9 M12 16V3 M18 16v-6','M3 6h18 M3 12h18 M3 18h18','M4 19h16 M4 15l5-6 4 3 6-8','M3 19h18 M5 16V9 M10 16V9 M15 16V9 M20 16V9 M3 7l9-4 9 4z'];
const icon=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
let accounts=[],entries=[],balances=[],month=localDate().slice(0,7),page=0,epoch=0;
let draftKey, draftBody, pending=false;
async function api(url,options) {
  const res=await fetch('/api/'+url,{...options,signal:AbortSignal.timeout(18000)});
  if (!res.ok) {
    const body=await res.json().catch(()=>({}));
    throw Error(body.error??'Request failed ('+res.status+'). Please retry.');
  }
  return res.json();
}
function note(text){$('status').textContent=text;}
function setGrid(id,columns,rows) {
  const g=$(id);
  g.columns=columns.map(([key,label])=>({key,label}));
  g.rows=rows;
}
function numericCard(label,value,detail){
  return '<article class="metric"><span>'+label+'</span><strong>'+amount(value)+'</strong><small>'+detail+'</small></article>';
}
export function mount() {
  $('app').innerHTML='<div class="shell"><aside><div class="brand"><b>LH</b><div>Ledger House<small>AJF Accounting</small></div></div><nav aria-label="Workspace">'+pages.map((p,i)=>'<button data-nav="'+i+'">'+icon(paths[i])+p+'</button>').join('')+'</nav><div class="aside-foot">General ledger<br><b>EUR · Single entity</b></div></aside><main><header><span>Finance workspace</span><ajf-theme-picker></ajf-theme-picker></header><section class="heading"><div><p id="kicker"></p><h1 id="title"></h1></div><button class="primary" id="new">+ New journal</button></section><div class="tools"><label>Reporting month <input type="month" id="month"></label><button id="refresh">Refresh</button></div><p id="status" role="status" aria-live="polite"></p><section id="view"></section></main></div><dialog id="editor" aria-labelledby="edit-title"><form id="form"><div class="modal-head"><h2 id="edit-title">New journal</h2><button type="button" id="cancel" aria-label="Close">×</button></div><label>Transaction template<select id="template"><option value="manual">Manual journal</option><option value="invoice">Issue sales invoice</option><option value="receipt">Receive customer payment</option><option value="bill">Record supplier bill</option><option value="pay">Pay supplier</option></select></label><div class="fields"><label>Posting date<input id="date" type="date" required></label><label>Memo<input id="memo" required maxlength="160" placeholder="Invoice or transaction reference"></label></div><div id="lines"></div><button type="button" id="add">+ Add line</button><div class="totals" id="totals"></div><p id="error" role="alert"></p><button class="primary" id="post">Post journal</button></form></dialog>';
  $('month').value=month;
  $('month').onchange=()=>{if($('month').value){month=$('month').value;load();}};
  document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.nav);load();});
  $('refresh').onclick=()=>{accounts=[];load();};
  $('new').onclick=openEditor;
  $('cancel').onclick=()=>$('editor').close();
  $('editor').addEventListener('cancel',e=>{if(pending)e.preventDefault();});
  $('template').onchange=()=>resetLines($('template').value);
  $('add').onclick=()=>{if($('lines').children.length<64)addLine();};
  $('lines').oninput=totals;
  $('form').onsubmit=post;
  load();
}
async function load() {
  const version=++epoch;
  $('title').textContent=pages[page];
  $('kicker').textContent=['Financial position','Books and records','Month-end reporting','Ledger setup','Monthly performance','Statement of financial position'][page];
  document.querySelectorAll('[data-nav]').forEach((b,i)=>b.setAttribute('aria-current',i===page?'page':'false'));
  $('month').parentElement.hidden=page===1||page===3;
  $('view').setAttribute('aria-busy','true');
  $('view').replaceChildren();note('Loading…');
  try {
    const [a,b,j]=await Promise.all([accounts.length?accounts:api('accounts'),page===0||page===2||page>=4?api('trial-balance?month='+month):[],page<2?api('journals'):[]]);
    if(version!==epoch)return;
    accounts=a; balances=b; entries=j; render();note('');
  } catch(e){if(version===epoch)note(e.message);}
  finally{if(version===epoch){$('view').removeAttribute('aria-busy');}}
}
const journalTable='<section class="panel"><div class="panelhead"><h2>Posted journals</h2><small>Newest first · all dates</small></div><div id="journal"></div><button id="more" hidden>Load older journals</button></section>';
function render() {
  const rows=summarize(accounts,balances);
  const sum=(field,choose)=>rows.filter(choose).reduce((a,r)=>a+r[field],0n);
  if(page===0){
    const profit=-sum('change',r=>['Revenue','Expense'].includes(r.category));
    $('view').innerHTML='<div class="metrics">'+numericCard('Bank balance',sum('net',r=>r.code==='1000'),'Through month end')+numericCard('Receivables',sum('net',r=>r.code==='1100'),'Through month end')+numericCard('Net income',profit,'Selected month')+'</div>'+journalTable;
    journals();
  } else if(page===1){$('view').innerHTML=journalTable;journals();}
  else if(page===2){
    $('view').innerHTML='<section class="panel"><div class="panelhead"><h2>Closing balances</h2><button id="csv">Export CSV</button></div><ajf-grid id="trial" label="Account balances in EUR"></ajf-grid><div class="totals" id="checks"></div></section>';
    const columns=[['code','Code'],['name','Account'],['dr','Debit · EUR'],['cr','Credit · EUR']];
    setGrid('trial',columns,rows.map(r=>({...r,dr:amount(r.dr),cr:amount(r.cr)})));
    $('checks').textContent='Total debits  '+amount(sum('dr',()=>true))+'     /     Total credits  '+amount(sum('cr',()=>true));
    $('csv').onclick=()=>exportBalances(rows);
  } else if(page===4){
    const pnl=rows.filter(r=>r.category==='Revenue'||r.category==='Expense');
    const revenues=-sum('change',r=>r.category==='Revenue'), costs=sum('change',r=>r.category==='Expense');
    $('view').innerHTML='<div class="metrics">'+numericCard('Revenue',revenues,'Selected month')+numericCard('Expenses',costs,'Selected month')+numericCard('Net income',revenues-costs,'Selected month')+'</div><section class="panel"><ajf-grid label="Monthly income and expense accounts" id="income"></ajf-grid></section>';
    setGrid('income',[['code','Code'],['name','Account'],['category','Classification'],['movement','Amount · EUR']],pnl.map(r=>({...r,movement:amount(r.category==='Revenue'?-r.change:r.change)})));
  } else if(page===5){
    const assets=sum('net',r=>r.category==='Asset'), liabilities=-sum('net',r=>r.category==='Liability');
    const earnings=-sum('net',r=>['Expense','Revenue'].includes(r.category));
    const equity=-sum('net',r=>r.category==='Equity')+earnings;
    $('view').innerHTML='<div class="metrics">'+numericCard('Assets',assets,'Through month end')+numericCard('Liabilities',liabilities,'Through month end')+numericCard('Equity',equity,'Including cumulative earnings')+'</div><section class="panel"><ajf-grid label="Financial position in EUR" id="position"></ajf-grid><div class="totals" id="equation"></div></section>';
    const positions=rows.filter(r=>['Asset','Liability','Equity'].includes(r.category)).map(r=>({...r,balance:amount(r.category==='Asset'?r.net:-r.net)}));
    positions.push({category:'Equity',name:'Cumulative unclosed earnings',balance:amount(earnings)});
    setGrid('position',[['category','Classification'],['name','Account'],['balance','Balance · EUR']],positions);
    $('equation').textContent='Assets less liabilities and equity   '+amount(assets-liabilities-equity);
  } else {
    $('view').innerHTML='<section class="panel"><details><summary>Add account</summary><form id="new-account" class="account-form"><label>Code<input name="code" pattern="[0-9]{4}" maxlength="4" required placeholder="1200"></label><label>Account name<input name="name" maxlength="80" required></label><label>Classification<select name="category"><option>Asset</option><option>Liability</option><option>Equity</option><option>Revenue</option><option>Expense</option></select></label><button>Create account</button></form></details><ajf-grid label="Posting accounts" id="accounts"></ajf-grid></section>';
    $('new-account').onsubmit=async e=>{
      e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');
      button.disabled=true;
      try{
        await api('accounts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
        accounts=[];await load();note('Account created.');
      }catch(error){note(error.message);}finally{button.disabled=false;}
    };
    setGrid('accounts',[['code','Code'],['name','Account'],['category','Classification']],accounts);
  }
}
function journals(){
  const target=$('journal');
  target.replaceChildren();
  if(!entries.length){const p=document.createElement('p');p.className='empty';p.textContent='Your first posted journal will appear here.';target.append(p);}
  for(const entry of entries){
    const el=document.createElement('details'),head=document.createElement('summary');
    for(const text of ['J-'+entry.number,entry.memo,entry.date,amount(entry.lines.reduce((a,l)=>a+BigInt(l.debit),0n))+' EUR']){
      const s=document.createElement('span');s.textContent=text;head.append(s);
    }
    const grid=document.createElement('ajf-grid');
    grid.setAttribute('label','Journal lines');
    el.append(head,grid);
    el.ontoggle=()=>{
      if(!el.open||grid.columns.length)return;
      grid.columns=[{key:'account',label:'Account'},{key:'dr',label:'Debit'},{key:'cr',label:'Credit'}];
      grid.rows=entry.lines.map(l=>({account:l.account+' · '+accounts.find(a=>a.code===l.account)?.name,dr:amount(l.debit),cr:amount(l.credit)}));
    };
    target.append(el);
  }
  const button=$('more');
  button.hidden=entries.length===0||entries.length%25!==0;
  button.onclick=async()=>{
    const version=epoch;button.disabled=true;
    try{const next=await api('journals?before='+entries.at(-1).number);
      if(version!==epoch)return;entries.push(...next);journals();if(next.length<25)button.hidden=true;
    }catch(e){if(version===epoch)note(e.message);}finally{button.disabled=false;}
  };
}
function exportBalances(rows){
  const values=[['Code','Account','Closing debit EUR','Closing credit EUR'],...rows.map(r=>[r.code,r.name,amount(r.dr).replaceAll(',',''),amount(r.cr).replaceAll(',','')])];
  const csv=values.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='trial-balance-'+month+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function openEditor(){
  if(!accounts.length){note('Load the chart of accounts before posting. Use Refresh to retry.');return;}
  if(!$('lines').children.length){
    $('date').value=localDate();resetLines('manual');
  }
  $('editor').showModal();$('memo').focus();
}
function resetLines(type){
  const pair=({manual:['1000','3000'],invoice:['1100','4000'],receipt:['1000','1100'],bill:['5000','2000'],pay:['2000','1000']})[type];
  $('lines').replaceChildren();pair.forEach(addLine);totals();
}
function addLine(code){
  const row=document.createElement('div');row.className='line';
  row.innerHTML='<label>Account<select></select></label><label>Debit · EUR<input inputmode="decimal" placeholder="0.00"></label><label>Credit · EUR<input inputmode="decimal" placeholder="0.00"></label><button type="button" aria-label="Remove line">×</button>';
  const select=row.querySelector('select');
  accounts.forEach(a=>select.add(new Option(a.code+' · '+a.name,a.code)));
  select.value=code??accounts[0].code;
  row.querySelector('button').onclick=()=>{if($('lines').children.length>2){row.remove();totals();}};
  $('lines').append(row);
}
function readLines(){
  return [...$('lines').children].map(r=>{
    const [d,c]=r.querySelectorAll('input');
    return {account:r.querySelector('select').value,debit:cents(d.value.trim()),credit:cents(c.value.trim())};
  });
}
function totals(){
  try{
    const lines=readLines(), diff=lines.reduce((a,l)=>a+l.debit-l.credit,0);
    $('totals').textContent='Debits  '+amount(lines.reduce((a,l)=>a+l.debit,0))+'   /   Credits  '+amount(lines.reduce((a,l)=>a+l.credit,0))+'   /   Difference  '+amount(diff);
  }catch(e){$('totals').textContent=e.message;}
}
async function post(event){
  event.preventDefault(); if(pending)return;
  $('error').textContent='';
  try {
    const lines=readLines(),memo=$('memo').value.trim();
    if(!memo || lines.some(l=>(l.debit===0)===(l.credit===0)) || lines.reduce((a,l)=>a+l.debit-l.credit,0)!==0 || new Set(lines.map(l=>l.account)).size<2)
      throw Error('Enter a memo and balance the journal across at least two accounts. Use one side per line.');
    const body=JSON.stringify({date:$('date').value,memo,lines});
    if(draftBody!==body){draftKey=crypto.randomUUID();draftBody=body;}
    pending=true;
    [...$('form').elements].forEach(e=>e.disabled=true);
    const receipt=await api('journals',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...JSON.parse(body),requestId:draftKey})});
    $('editor').close();$('form').reset();$('lines').replaceChildren();draftBody=undefined;
    page=1;await load();note('Posted J-'+receipt.number+'. Monthly reports update after Kafka delivery.');
  }catch(e){$('error').textContent=e.message;}
  finally{pending=false;[...$('form').elements].forEach(e=>e.disabled=false);}
}
