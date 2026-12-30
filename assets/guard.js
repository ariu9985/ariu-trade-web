// ابزارهای ربات چندارزی: ریسک کل، همبستگی، کارنامهٔ ارزها و کارت عملکرد
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const btn=(t,fn)=>{const b=el_('button',t);b.onclick=fn;return b};
const card=el_('div','','c'),risk=el_('b'),out=el_('div');out.style.cssText='white-space:pre-line;line-height:2;font-size:13px';risk.style.cssText='display:block;line-height:2';
const list=()=>(localStorage.coins||'BTC,ETH,SOL,XRP,DOGE,BNB').toUpperCase().split(/[,،\s]+/).filter(Boolean).slice(0,10).map(c=>c.replace('USDT','')+'USDT');

// ۱) اگر همهٔ معامله‌های هم‌زمان به حد ضرر بخورند
function totalRisk(){const c=conf(),fut=!!$('mk').value,amount=+$('usdt').value,n=localStorage.scanall!=='0'?Math.floor((+localStorage.budget||0)/(amount||1)):localStorage.multi==='0'?1:+(localStorage.maxopen||2),lev=fut?+$('lev').value:1,loss=n*amount*lev*(c.sl/100+.002);
 if(!n){risk.textContent='🛡️ کل بازار: تعداد معامله آزاد است؛ برای دیدن بدترین حالت، مبلغ کل معاملهٔ واقعی را وارد کنید';return}
 risk.textContent='🛡️ بدترین حالت معمول: حدود '+loss.toFixed(2)+' USDT ضرر'+(rate?' ('+Math.round(loss*rate).toLocaleString('fa-IR')+' تومان)':'')+' اگر '+n+' معامله با هم به حد ضرر بخورند'}

// ۲) همبستگی ارزها
let queue=[],got={},waiting='';
const prev=onMini;onMini=d=>{if(!waiting)return prev(d);if(d&&d.s!==waiting)return prev(d);if(d)got[waiting]=d.k.map(r=>+r[4]);next()};
function next(){waiting=queue.shift()||'';if(waiting){out.textContent='در حال دریافت '+waiting+'…';return app.mini(waiting,'1h')}
 const names_=Object.keys(got),ret=s=>got[s].slice(1).map((v,i)=>v/got[s][i]-1),corr=(a,b)=>{const n=Math.min(a.length,b.length);a=a.slice(-n);b=b.slice(-n);const x=a.reduce((p,q)=>p+q,0)/n,y=b.reduce((p,q)=>p+q,0)/n;let u=0,v=0,w=0;for(let i=0;i<n;i++){u+=(a[i]-x)*(b[i]-y);v+=(a[i]-x)**2;w+=(b[i]-y)**2}return u/(Math.sqrt(v*w)||1)};
 const pairs=[];names_.forEach((a,i)=>names_.slice(i+1).forEach(b=>pairs.push([a.replace('USDT',''),b.replace('USDT',''),corr(ret(a),ret(b))])));if(!pairs.length){out.textContent='داده‌ای نرسید';return}
 pairs.sort((a,b)=>b[2]-a[2]);const avg=pairs.reduce((p,x)=>p+x[2],0)/pairs.length,show=x=>x[0]+' و '+x[1]+': '+Math.round(x[2]*100)+'%';
 out.textContent='همبستگی میانگین '+Math.round(avg*100)+'% '+(avg>.6?'⚠️ این ارزها بیشتر با هم حرکت می‌کنند':'✅ تنوع نسبتاً خوب')+'\nبیشترین هم‌حرکتی:\n'+pairs.slice(0,3).map(show).join('\n')+'\nکمترین:\n'+pairs.slice(-3).map(show).join('\n')}

// ۳) کدام ارز سود داده و کدام ضرر
function byCoin(){const o={};JSON.parse(app.history()).forEach(t=>{const m=t.match(/خروج ([A-Z0-9-]+USDT).*?(-?\d+(?:\.\d+)?)%/);if(!m)return;const x=o[m[1]]=o[m[1]]||[0,0,0];x[0]++;if(+m[2]>0)x[1]++;x[2]+=+m[2]});
 const rows=Object.entries(o).sort((a,b)=>b[1][2]-a[1][2]);out.textContent=rows.length?rows.map(([s,[n,w,sum]])=>(sum>0?'🟢 ':'🔴 ')+s+': '+n+' معامله | برد '+Math.round(w*100/n)+'% | جمع حرکت '+sum.toFixed(2)+'%').join('\n'):'هنوز معامله‌ای بسته نشده است'}

// ۴) کارت عملکرد آزمایشی (سود و ضرر هر دو)
function poster_(){const d=JSON.parse(app.demo()),g_=(d.bal/d.start-1)*100,cv=document.createElement('canvas');cv.width=1080;cv.height=1080;const g=cv.getContext('2d');g.direction='rtl';
 const bg=g.createLinearGradient(0,0,1080,1080);bg.addColorStop(0,'#2a1f6b');bg.addColorStop(1,'#070a16');g.fillStyle=bg;g.fillRect(0,0,1080,1080);
 const text=(t,y,size,col)=>{g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillStyle=col;g.fillText(t,540,y)};
 text('Ariu Trade',150,80,'#ffd166');text('کارنامهٔ حساب آزمایشی (پول مجازی)',260,42,'#fff');text((g_>=0?'+':'')+g_.toFixed(2)+'%',500,170,g_>=0?'#00e5a8':'#ff4d6d');
 text('معاملات: '+d.n+' | برد: '+(d.n?Math.round(d.w*100/d.n):0)+'%',660,46,'#e8ecff');text('بیشترین افت: '+d.dd.toFixed(1)+'%',750,46,'#e8ecff');
 if(d.n<30)text('تعداد معاملات برای قضاوت هنوز کم است',850,34,'#ffc857');text('نتیجهٔ آزمایشی است و سود واقعی را تضمین نمی‌کند',990,32,'#ffffffaa');
 if(!app.shareImage(cv.toDataURL('image/png'),'کارنامهٔ آزمایشی Ariu Trade'))toast('اشتراک عکس ممکن نشد')}

card.append(el_('b','🧰 محافظ ربات'),risk,btn('🔗 همبستگی ارزهای ربات',()=>{if(waiting)return;queue=list();got={};next()}),btn('📋 کارنامهٔ هر ارز',byCoin),btn('🖼️ عکس عملکرد برای کانال',poster_),out);
const host=document.querySelectorAll('section')[1];host.append(card);
setInterval(()=>{if(!document.hidden&&vis(1))totalRisk()},3000);
globalThis.guardTest=()=>{totalRisk();byCoin();poster_();queue=['BTCUSDT','ETHUSDT'];got={};next();const k=[...Array(50)].map((_,i)=>[i,1,1,1,100+Math.sin(i),1]);onMini({s:'BTCUSDT',k});onMini({s:'ETHUSDT',k});return out.textContent};
})();
