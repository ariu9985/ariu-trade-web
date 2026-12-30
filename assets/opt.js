// فیلتر ورود و بهینه‌ساز
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const card=el_('div','','c'),out=el_('div','');out.style.cssText='white-space:pre-line;line-height:2';
const boxes=[[1,'فقط هم‌جهت با روند بلند (EMA200)'],[2,'دوری از بازار بی‌جهت (رنج)']].map(([bit,t])=>{const r=el_('label',t,'row'),c=el_('input');c.type='checkbox';c.style.width='22px';c.checked=!!(app.filters()&bit);
 c.onchange=()=>{app.setFilters(c.checked?app.filters()|bit:app.filters()&~bit);refresh()};r.append(c);return{r,c,bit}});
const sync_=()=>boxes.forEach(b=>b.c.checked=!!(app.filters()&b.bit));
const run=el_('button','🔬 پیدا کردن تنظیمات بهتر برای ارز فعلی','go'),use=el_('button','اعمال تنظیمات پیشنهادی');use.hidden=true;
let best=null;
run.onclick=()=>{if(!$('sym').value)return toast('اول ارز را انتخاب کنید');use.hidden=true;out.textContent='در حال آزمایش ۱۰۸ ترکیب؛ چند لحظه صبر کنید…';run.disabled=true;app.optimize($('sym').value,tf)};
const line=(t,r)=>t+': بازده '+r.ret.toFixed(2)+'% | '+r.n+' معامله | برد '+(r.n?Math.round(r.w*100/r.n):0)+'%';
globalThis.onOpt=d=>{run.disabled=false;best=null;if(!d){out.textContent='انجام نشد';return}
 let t=d.s+' '+d.tf+' — نتیجه روی دادهٔ تازه‌ای که در انتخاب دیده نشده:\n'+line('تنظیم فعلی',d.now);
 if(d.best){t+='\n'+line('پیشنهادی',d.best)+'\n(روی دادهٔ قدیمی: '+d.train.toFixed(2)+'%)';
  if(d.best.ret>0&&d.best.ret>d.now.ret&&d.best.n>=5){best=d.best;t+='\nموافقت '+best.th+'% | حد ضرر '+best.sl+'% | حد سود '+best.tp+'%\n⚠️ نمونه کوچک است؛ اول آزمایشی اجرا کنید.'}
  else t+='\n❌ در دادهٔ تازه برتری قابل اتکایی نداشت؛ پیشنهادی نمی‌دهم.'}
 else t+='\n❌ معاملهٔ کافی برای انتخاب نبود.';
 out.textContent=t;use.hidden=!best};
use.onclick=()=>{if(!best)return;app.setFilters(best.flt);sync_();set({th:best.th,sl:best.sl,tp:best.tp});use.hidden=true;toast('اعمال شد')};
card.append(el_('b','🎯 کیفیت ورود'),...boxes.map(b=>b.r),run,out,use,el_('small','بدون اهرم و حد ضرر متحرک، با کارمزد ۰٫۲٪. تضمین سود نیست.'));
document.querySelectorAll('section')[2].prepend(card);
})();
