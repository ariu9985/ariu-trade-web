// اسکن بازار: پنج لانگ و پنج شورت برتر
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const COINS='BTC ETH SOL XRP DOGE BNB ADA TON TRX LINK AVAX DOT LTC BCH NEAR APT ARB OP SUI PEPE SHIB UNI ATOM FIL ETC INJ SEI TIA WLD AAVE'.split(' ');
const card=el_('div','','c'),info=el_('small','برای شروع دکمه را بزنید.'),longs=el_('div'),shorts=el_('div');
const run=el_('button','🔭 بررسی ۳۰ ارز (فیوچرز)','go');
let busy=0,last=0;
function start(){if(Date.now()-busy<90000)return;busy=Date.now();info.textContent='در حال بررسی در تایم‌فریم '+tf+'؛ تا حدود یک دقیقه…';app.scan(JSON.stringify(COINS.map(c=>c+'-SWAP-USDT')),tf)}
run.onclick=start;
const open_=s=>{fill([s]);$('sym').value=s;refresh();document.querySelector('nav').children[0].click()};
function row(s,percent,price_,side){const c=conf(),f=x=>+x.toPrecision(6),need=c.th,r=el_('div','','c');r.style.cssText='padding:10px;margin:6px 0;line-height:1.9;border-color:'+(side>0?'#00e5a866':'#ff4d6d66');
 const head=el_('div','','row');head.append(el_('b',s.replace('-SWAP-USDT','')+(side>0?' 🟢 لانگ':' 🔴 شورت')),el_('b',percent+'% '+(percent>=need?'💪':'⚠️ ضعیف')));
 r.append(head,el_('small','قیمت '+price_+' | حد ضرر '+f(price_*(1-side*c.sl/100))+' | حد سود '+f(price_*(1+side*c.tp/100))));r.onclick=()=>open_(s);return r}
function show(l){const ok=l.filter(x=>x[1]>=0),top=ok.filter(x=>x[1]>50).sort((a,b)=>b[1]-a[1]).slice(0,5),low=ok.filter(x=>x[1]<50).sort((a,b)=>a[1]-b[1]).slice(0,5);
 longs.replaceChildren(el_('b','۵ لانگ برتر'),...(top.length?top.map(([s,p,price_])=>row(s,p,price_,1)):[el_('div','فعلاً گزینهٔ صعودی نیست','row')]));
 shorts.replaceChildren(el_('b','۵ شورت برتر'),...(low.length?low.map(([s,p,price_])=>row(s,100-p,price_,-1)):[el_('div','فعلاً گزینهٔ نزولی نیست','row')]));
 info.textContent=ok.length?ok.length+' ارز بررسی شد | '+tf+' | ساعت '+new Date().toLocaleTimeString('fa-IR'):'داده‌ای نرسید؛ اتصال را بررسی کنید'}
const prev=onScan;onScan=l=>{if(busy&&(l.length>15||!l.length)){busy=0;last=Date.now();show(l);return}prev(l)};
card.append(el_('b','🔭 فرصت‌های بازار'),run,info,longs,shorts,el_('small','درصد یعنی سهم استراتژی‌های فعالِ موافق، نه احتمال سود. روی هر ارز بزنید تا چارتش باز شود.'));
document.querySelectorAll('section')[3].prepend(card);
// تا وقتی این تب باز است، هر پنج دقیقه تازه می‌شود
setInterval(()=>{if(!document.hidden&&vis(3)&&last&&Date.now()-last>3e5)start()},10000);
})();
