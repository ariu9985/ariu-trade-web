// سیگنال ۴۰گانه و قابلیت‌های هر بخش
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const btn=(t,fn)=>{const b=el_('button',t);b.onclick=fn;return b};
const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),hi=a=>Math.max(...a),lo=a=>Math.min(...a),f=x=>+x.toPrecision(6);
const ema=(a,n)=>a.reduce((e,v)=>e+(v-e)*2/(n+1),a[0]);
// ۲۰ رأی اضافه برای تحلیل (روی تصمیم ربات اثر ندارند)
function votes(){const k=data.k.map(r=>r.map(Number)).slice(0,-1),C=k.map(r=>r[4]),H=k.map(r=>r[2]),L=k.map(r=>r[3]),O=k.map(r=>r[1]),V=k.map(r=>r[5]),p=C.at(-1),
 m=n=>avg(C.slice(-n)),mid=n=>(hi(H.slice(-n))+lo(L.slice(-n)))/2,ago=n=>C.at(-1-n),vw=n=>{let a=0,b=0;for(const r of k.slice(-n)){a+=r[4]*r[5];b+=r[5]}return a/(b||1)};
 let ha=O[0];for(const r of k)ha=(ha+(r[1]+r[2]+r[3]+r[4])/4)/2;
 return[p>m(10),p>m(100),ema(C,5)>ema(C,13),ema(C,50)>ema(C,100),p>ago(3),p>ago(20),p>ago(50),p>mid(10),p>mid(100),p>vw(20),p>vw(200),
  (k.at(-1)[1]+H.at(-1)+L.at(-1)+p)/4>ha,m(5)>avg(C.slice(-10,-5)),lo(L.slice(-10))>lo(L.slice(-20,-10)),hi(H.slice(-10))>hi(H.slice(-20,-10)),
  C.slice(-10).filter((c,i)=>c>O.at(-10+i)).length>5,avg(V.slice(-10).filter((v,i)=>C.at(-10+i)>O.at(-10+i)))>avg(V.slice(-30)),
  (p-L.at(-1))>(H.at(-1)-p),ema(C,12)>ema(C,26),p>ema(C,34)]}
function forty(){if(!data||data.k.length<210)return null;const mask=app.mask(),all=[...data.now.filter((v,i)=>mask>>i&1),...votes()],up=all.filter(Boolean).length,score=Math.round(up*100/all.length);
 const k=data.k.slice(-15).map(r=>r.map(Number)),atr=avg(k.slice(1).map((r,i)=>Math.max(r[2]-r[3],Math.abs(r[2]-k[i][4]),Math.abs(r[3]-k[i][4])))),p=price(),s=score>=50?1:-1,d=Math.abs(score-50),power=d>=20?'قوی 💪':d>=10?'متوسط':'ضعیف ⚠️',risk=atr*1.5;
 return{text:(s>0?'🟢 صعودی':'🔴 نزولی')+' — '+power+' | '+up+' صعودی از '+all.length+'\nورود '+f(p)+' | حد ضرر '+f(p-s*risk)+'\nTP1 '+f(p+s*risk*1.5)+' | TP2 '+f(p+s*risk*3)+(d<10?'\nبازار نامشخص است؛ بهتر است وارد نشوید.':''),score}}
const big=el_('div','در حال محاسبهٔ سیگنال…','c');big.style.cssText='white-space:pre-line;line-height:2;font-weight:700';
const sec=document.querySelectorAll('section');sec[3].prepend(big);
const show=()=>{const r=forty();if(r)big.textContent=data.symbol+' '+data.tf+' — سیگنال ۴۰ استراتژی\n'+r.text};
setInterval(()=>{if(!document.hidden&&vis(3))show()},2000);
const share=t=>app.share(t+'\nتوصیهٔ مالی نیست.');
function box(i,list){const c=el_('div','','c'),out=el_('div','');out.style.whiteSpace='pre-line';c.append(el_('b','✨ امکانات این بخش'),...list.map(([t,fn])=>btn(t,()=>fn(out))),out);sec[i].append(c);return c}
let lg=0;
box(0,[['📸 عکس چارت و اشتراک',()=>{if(!main)return;if(!app.shareImage(main.takeScreenshot().toDataURL('image/png'),data.symbol+' '+data.tf))toast('اشتراک عکس ممکن نشد')}],
 ['📏 مقیاس لگاریتمی',()=>{if(main){lg^=1;main.priceScale('right').applyOptions({mode:lg})}}],['⏭ برو به آخرین کندل',()=>main&&main.timeScale().scrollToRealTime()]]);
const botText=()=>{const s=JSON.parse(app.status()),d=JSON.parse(app.demo());return'ربات: '+(s.running?'روشن '+s.symbol+' '+s.tf:'خاموش')+'\nمعاملهٔ باز: '+(s.entry||'ندارد')+'\nحساب آزمایشی: '+d.bal.toFixed(2)+'$ از '+d.start+'$\nآخرین رویداد: '+(s.logs[0]||'—')};
box(1,[['🩺 وضعیت کامل ربات',o=>o.textContent=botText()],['📤 اشتراک گزارش ربات',()=>share(botText())]]);
box(2,[['⚡ حالت پرسیگنال',o=>{set({th:55,req:0,sl:2,tp:3});o.textContent='سیگنال‌ها بیشتر می‌شوند، ولی خطا و کارمزد هم بیشتر می‌شود.'}],
 ['✅ همه روشن',()=>{app.setMask(1048575);set({req:0})}],
 ['🏆 فقط ۵ برتر گذشته',o=>{if(!data)return;const t=data.per.map((p,i)=>[p[0]>=3?p[1]/p[0]:-1,i]).filter(x=>x[0]>=0).sort((a,b)=>b[0]-a[0]).slice(0,5);if(t.length<5)return o.textContent='داده کافی نیست';app.setMask(t.reduce((a,x)=>a|1<<x[1],0));set({req:0});o.textContent='انتخاب شد. برتر بودن در گذشته تضمین آینده نیست.'}]]);
box(3,[['📤 اشتراک سیگنال',()=>{const r=forty();if(r)share(data.symbol+' '+data.tf+'\n'+r.text)}],['🔄 محاسبهٔ دوباره',()=>{refresh();show()}]]);
const q=el_('input');q.placeholder='🔍 جستجو در تاریخچه';const filter=w=>[...$('hist').children].slice(1).forEach(r=>r.style.display=r.textContent.includes(w)?'':'none');q.oninput=()=>filter(q.value);
box(4,[['💵 فقط واقعی',()=>filter('[واقعی]')],['🎮 فقط آزمایشی',()=>filter('[آزمایشی]')],['📄 خروجی CSV',()=>app.share('record\n'+JSON.parse(app.history()).map(t=>'"'+t.replace(/"/g,'""')+'"').join('\n'))]]).prepend(q);
const bold=v=>{document.body.style.fontWeight=v?'700':''};bold(localStorage.bold==='1');
const buzz=()=>{if(localStorage.buzz==='1'&&navigator.vibrate)navigator.vibrate(20)};document.body.addEventListener('click',buzz);
box(5,[['🔠 متن ضخیم',()=>{localStorage.bold=localStorage.bold==='1'?'0':'1';bold(localStorage.bold==='1')}],
 ['📳 لرزش دکمه‌ها',o=>{localStorage.buzz=localStorage.buzz==='1'?'0':'1';o.textContent=localStorage.buzz==='1'?'روشن':'خاموش'}],
 ['🧹 پاک کردن هشدارهای قیمت',o=>{localStorage.alerts='[]';o.textContent='بعد از باز کردن دوبارهٔ اپ اعمال می‌شود'}]]);
box(6,[['➕ افزودن ۱۰ ارز محبوب به علاقه‌مندی',o=>{const sw=$('mk').value,l=['BTC','ETH','SOL','XRP','DOGE','BNB','ADA','TON','TRX','LINK'].map(c=>sw?c+'-SWAP-USDT':c+'USDT').filter(s=>all.includes(s));localStorage['fav'+sw]=JSON.stringify([...new Set([...favs(),...l])].slice(-15));o.textContent='اضافه شد'}]]);
let armed=0;
const levels=side=>o=>{const s=$('tsym').value,p=px[s];if(!p||!data||data.symbol!==s)return o.textContent='همین ارز را در تب چارت هم انتخاب کنید';const k=data.k.slice(-14).map(r=>r.map(Number)),r=avg(k.map(x=>x[2]-x[3]))*1.5;$('tsl').value=f(p-side*r);$('ttp').value=f(p+side*r*2);o.textContent='حد ضرر و سود '+(side>0?'لانگ':'شورت')+' پر شد'};
box(8,[['🧠 مارجین ۲٪ موجودی',o=>{$('tm').value=(JSON.parse(app.demo()).bal*.02).toFixed(2);o.textContent='مارجین تنظیم شد'}],
 ['🎯 حد خودکار لانگ',levels(1)],['🎯 حد خودکار شورت',levels(-1)],
 ['🧨 بستن همه (دو بار بزنید)',o=>{if(Date.now()-armed>3000){armed=Date.now();return o.textContent='برای تأیید دوباره بزنید'}const l=getPos(),left=l.filter(x=>!px[x.s]);l.filter(x=>px[x.s]).forEach(x=>exit_(x,1,'بستن همه'));o.textContent=left.length?'قیمت بعضی ارزها نرسیده بود':'همه بسته شد'}]]);
globalThis.forty=forty;
})();
