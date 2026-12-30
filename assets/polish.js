// هماهنگ‌سازی پوسته در همهٔ صفحه‌ها و پنج قابلیت تازه
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const all_=['neo','royal'].map(n=>{const s=`html[data-skin=${n}]`;return`
${s} #lock,${s} #help,${s} #lab,${s} #tb,${s} #box.full{background:var(--a)!important}
${s} #lock h2{color:var(--x);font-size:34px;letter-spacing:2px;text-transform:uppercase}
${s} #help .grid button,${s} #lab .g button,${s} #tb .g button{border-radius:22px 6px;border:0;border-top:3px solid var(--x);background:#ffffff0d}
${s} #fab,${s} #labfab{background:var(--x);color:#111;border-radius:18px 4px;box-shadow:none}
${s} #toast{background:var(--x);color:#111;border:0;border-radius:24px 6px;font-weight:700}
${s} .row{border-bottom:1px dashed #ffffff22}${s} #bar button,${s} .tools button,${s} #tfs button{border-radius:12px 3px}
${s} input[type=checkbox],${s} input[type=range],${s} progress{accent-color:var(--x)}
${s} .big{text-shadow:none;font-family:monospace}${s} #main,${s} #sub,${s} #mini{border-radius:18px 4px;overflow:hidden;background:#00000030}`}).join('');
document.body.append(el_('style',all_+`#splash{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0c0d0e;color:#c6ff3d;font-size:36px;font-weight:800;letter-spacing:3px;transition:opacity .5s;pointer-events:none}
#splash small{font-size:12px;letter-spacing:0;color:#aaa}#dayc{width:100%;height:110px}`));
// ۱) صفحهٔ خوش‌آمد
const sp=el_('div','ARIU TRADE');sp.id='splash';sp.append(el_('small','ساخته شده توسط آریو حکمت'));document.body.append(sp);setTimeout(()=>sp.style.opacity=0,900);setTimeout(()=>sp.remove(),1500);
const host=document.querySelectorAll('section')[1];
const card=(t,...x)=>{const c=el_('div','','c');c.append(el_('b',t),...x);host.append(c);return c};
// ۲) تنظیم سریع کم‌ریسک (ربات را خودکار روشن نمی‌کند)
const quick=el_('button','🧯 تنظیم سریع کم‌ریسک','go');
quick.onclick=()=>{if(JSON.parse(app.status()).running)return toast('اول ربات را خاموش کنید');
 $('mode').value='';$('mk').value=localStorage.mk='1';$('lev').value=localStorage.lev='3';load();const p=$('pre').children;if(p&&p[0])p[0].click();const t=$('tfs').children;if(t&&t[3])t[3].click();app.setSmartFilter(true);app.setBreakeven(true);
 toast('آماده شد: فقط سیگنال، ۱ ساعته، اهرم ۳، تأیید سخت. حالا ربات را روشن کنید')};
host.prepend(quick);
// ۳) آمادگی برای پول واقعی
const ready=el_('div');ready.style.cssText='white-space:pre-line;line-height:2.1';card('🚦 آیا وقت پول واقعی است؟',ready);
function check(){const d=JSON.parse(app.demo()),a=JSON.parse(app.history()).map(t=>t.includes('خروج')&&t.includes('[آزمایشی]')?parseFloat(t.split('|').pop()):NaN).filter(x=>!isNaN(x));
 const w=a.filter(x=>x>0).reduce((p,q)=>p+q,0),l=-a.filter(x=>x<=0).reduce((p,q)=>p+q,0),rows=[['حداقل ۳۰ معاملهٔ آزمایشی ('+d.n+')',d.n>=30],['موجودی آزمایشی بیشتر از شروع',d.bal>d.start],['ضریب سود بالای ۱٫۲ ('+(l?(w/l).toFixed(2):'—')+')',l>0&&w/l>1.2],['بیشترین افت کمتر از ۱۵٪ ('+d.dd.toFixed(0)+'٪)',d.n>0&&d.dd<15]];
 ready.textContent=rows.map(([t,ok])=>(ok?'✅ ':'❌ ')+t).join('\n')+'\n'+(rows.every(x=>x[1])?'🟡 شرط‌های حداقلی برقرار است؛ باز هم سود تضمین نیست. با کمترین مبلغ شروع کنید.':'🔴 هنوز نه. پول واقعی نگذارید.')}
// ۴) سود و زیان روزانهٔ حساب آزمایشی
const cv=el_('canvas'),sum=el_('div');cv.id='dayc';cv.width=600;cv.height=200;card('📊 سود و زیان روزانه (دلار)',cv,sum);
function days(){const o={};JSON.parse(app.demoLog()).forEach(([t,g])=>{const k=new Date(t).toLocaleDateString('fa-IR',{month:'numeric',day:'numeric'});o[k]=(o[k]||0)+g});
 const e=Object.entries(o).slice(0,7).reverse(),g=cv.getContext('2d'),m=Math.max(...e.map(x=>Math.abs(x[1])),.01);g.clearRect(0,0,600,200);g.font='18px sans-serif';g.textAlign='center';
 e.forEach(([k,v],i)=>{const x=i*85+45,h=Math.abs(v)/m*65;g.fillStyle=v>=0?'#c6ff3d':'#ff3d71';g.fillRect(x-22,v>=0?90-h:90,44,Math.max(h,2));g.fillText((v>=0?'+':'')+v.toFixed(2),x,v>=0?84-h:108+h);g.fillStyle='#999';g.fillText(k,x,194)});
 sum.textContent=e.length?'جمع '+e.length+' روز اخیر: '+e.reduce((a,x)=>a+x[1],0).toFixed(2)+'$':'هنوز معامله‌ای بسته نشده است'}
// ۵) ضربان ربات: اگر اندروید آن را متوقف کرده باشد هشدار می‌دهد
const beat=el_('div');beat.style.cssText='white-space:pre-line;line-height:2';card('💓 ضربان ربات',beat);
function pulse(){const s=JSON.parse(app.status()),m=(s.logs[0]||'').match(/^(\d\d):(\d\d)/),n=new Date();let ago=m?(n.getHours()*60+n.getMinutes()-(+m[1]*60+ +m[2])+1440)%1440:null;
 beat.textContent=(!s.running?'ربات خاموش است':ago===null?'ربات روشن است':ago>15?'⚠️ '+ago+' دقیقه است گزارشی ثبت نشده؛ شاید ربات متوقف شده':'✅ آخرین گزارش '+ago+' دقیقه پیش')+'\nاینترنت گوشی: '+(navigator.onLine===false?'❌ قطع':'✅')+' | باتری: '+(app.batteryOk()?'✅ بدون محدودیت':'⚠️ محدود')}
const tick_=()=>{check();days();pulse()};setInterval(()=>{if(!document.hidden&&vis(1))tick_()},5000);
globalThis.polishTest=()=>{tick_();quick.onclick();return ready.textContent};
})();
