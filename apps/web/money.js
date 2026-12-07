export function cents(value) {
  if (!value) return 0;
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) throw Error('Use up to nine whole digits and two decimal places.');
  const [whole, fraction=''] = value.split('.');
  return Number(whole)*100 + Number(fraction.padEnd(2,'0'));
}

export function amount(value) {
  const n=BigInt(value), abs=n<0n?-n:n;
  return (n<0n?'−':'')+(abs/100n).toLocaleString('en-GB')+'.'+String(abs%100n).padStart(2,'0');
}

export function summarize(accounts, balances) {
  const indexed=new Map(balances.map(x=>[x.account,x]));
  return accounts.map(a=>{
    const row=indexed.get(a.code);
    const net=BigInt(row?.debit??0)-BigInt(row?.credit??0);
    const change=BigInt(row?.periodDebit??0)-BigInt(row?.periodCredit??0);
    return {...a,net,change,dr:net>0n?net:0n,cr:net<0n?-net:0n};
  });
}
