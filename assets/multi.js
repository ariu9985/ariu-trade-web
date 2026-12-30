// ربات چندارزی
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const card=el_('div','','c'),label=el_('label','چند ارز هم‌زمان','row'),use=el_('input'),coins=el_('input'),max=el_('select'),open=el_('div');
use.type='checkbox';use.style.width='22px';use.checked=localStorage.multi!=='0';label.append(use);
coins.dir='ltr';coins.value=localStorage.coins||'BTC,ETH,SOL,XRP,DOGE,BNB';
[1,2,3,4,5].forEach(n=>max.append(new Option('حداکثر '+n+' معاملهٔ هم‌زمان',n)));max.value=localStorage.maxopen||'2';
use.onchange=()=>localStorage.multi=use.checked?'1':'0';coins.onchange=()=>localStorage.coins=coins.value;max.onchange=()=>localStorage.maxopen=max.value;
card.append(el_('b','🧺 ارزهای ربات (۲ تا ۱۰ ارز، با ویرگول)'),label,coins,max,open,el_('small','بازار، تایم‌فریم، مبلغ هر معامله و اهرم همان تنظیمات بالاست. در معاملهٔ واقعی موجودی باید برای همهٔ معامله‌های هم‌زمان کافی باشد.'));
const host=document.querySelectorAll('section')[1];host.prepend(card);
const allRow=el_('label','🌍 کل بازار (تعداد معامله آزاد)','row'),whole=el_('input'),budget=el_('input');whole.type='checkbox';whole.style.width='22px';whole.checked=localStorage.scanall!=='0';allRow.append(whole);
budget.type='number';budget.placeholder='فقط معاملهٔ واقعی: کل پولی که ربات اجازه دارد (USDT)';budget.value=localStorage.budget||'';budget.onchange=()=>localStorage.budget=budget.value;
whole.onchange=()=>{localStorage.scanall=whole.checked?'1':'0';coins.hidden=max.hidden=whole.checked;budget.hidden=!whole.checked};coins.hidden=max.hidden=whole.checked;budget.hidden=!whole.checked;card.insertBefore(allRow,label);card.insertBefore(budget,open);
let armed=0;const single=$('btn').onclick;
$('btn').onclick=()=>{if(!on&&whole.checked){const live=!!$('mode').value,amount=+$('usdt').value,cap=+budget.value;
  if(live&&!($('ok').checked&&app.hasKeys()))return toast('کلید API را ذخیره و ریسک را تأیید کنید');
  if(live&&!(cap>=amount))return toast('سقف سرمایه را وارد کنید (حداقل به اندازهٔ یک معامله)');
  if(live&&Date.now()-armed>5000){armed=Date.now();return toast('⚠️ معاملهٔ واقعی روی کل بازار، تا '+cap+' USDT. برای تأیید دوباره بزنید')}
  armed=0;if(tf==='1m'||tf==='5m')toast('برای کل بازار تایم‌فریم ۱۵ دقیقه یا بالاتر بهتر است');
  app.setScan(cap||0);return app.start(live,$('mk').value?'ALL-SWAP-USDT':'ALLUSDT',$('usdt').value,tf,$('lev').value,!!$('cross').value)}
 if(on||!use.checked)return single();
 const live=!!$('mode').value,list=[...new Set(coins.value.toUpperCase().split(/[,،\s]+/).filter(Boolean).map(c=>c.replace('USDT','').replace('-SWAP-',''))
  .map(c=>$('mk').value?c+'-SWAP-USDT':c+'USDT'))].filter(s=>all.includes(s)).slice(0,10);
 if(list.length<2)return toast('حداقل دو ارز معتبر وارد کنید و صبر کنید فهرست ارزها بارگذاری شود');
 if(live&&!($('ok').checked&&app.hasKeys()))return toast('کلید API را ذخیره و ریسک را تأیید کنید');
 if(live&&Date.now()-armed>5000){armed=Date.now();return toast('⚠️ معاملهٔ واقعی روی '+list.length+' ارز، تا '+max.value+' معامله. برای تأیید دوباره بزنید')}
 armed=0;app.setMaxOpen(+max.value);app.start(live,list.join(','),$('usdt').value,tf,$('lev').value,!!$('cross').value)};
setInterval(()=>{if(document.hidden||!vis(1))return;const s=JSON.parse(app.status());
 open.textContent=s.running?'معامله‌های باز: '+((s.pos||[]).map(x=>x.s.split(/-|USDT/)[0]+(x.dir>0?' لانگ ':' شورت ')+(x.dir*(x.p/x.e-1)*100).toFixed(2)+'%').join(' | ')||'فعلاً هیچ'):''},3000);
})();
