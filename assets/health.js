// سلامت و ایمنی اپ
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const btn=(t,fn,c)=>{const b=el_('button',t,c);b.onclick=fn;return b};
const get=(k,d)=>{try{return JSON.parse(localStorage[k]||d)}catch(e){return JSON.parse(d)}};
// ۱) ثبت خطاها
const old=window.onerror;
window.onerror=(m,u,l)=>{const a=get('errs','[]');a.unshift(new Date().toLocaleString('en-GB')+' | '+m+' | '+String(u).split('/').pop()+':'+l);localStorage.errs=JSON.stringify(a.slice(0,30));if(old)old(m,u,l)};
const card=el_('div','','c'),out=el_('div','');out.style.cssText='white-space:pre-wrap;font-size:12px;line-height:2';
const battery=()=>out.textContent=app.batteryOk()?'✅ محدودیت باتری برای اپ برداشته شده':'⚠️ اندروید ممکن است ربات را ببندد؛ در صفحهٔ بازشده Ariu Trade را روی «بدون محدودیت» بگذارید';
// ۲) خودآزمایی
function selfTest(){const r=['گزارش خودآزمایی'];
 if(!data||data.k.length<210)r.push('❌ دادهٔ چارت نرسیده است');else{r.push('✅ دادهٔ چارت: '+data.k.length+' کندل');
  const age=(Date.now()-+data.k.at(-1)[0])/6e4,max={'1m':3,'5m':12,'15m':35,'1h':130,'4h':500,'1d':3000}[data.tf];r.push(age<max?'✅ داده تازه است':'❌ داده قدیمی است؛ اینترنت یا ساعت گوشی را بررسی کنید');
  const k=data.k.map(x=>x.map(Number)),c=i=>k.map(x=>x[i]),d={k,O:c(1),H:c(2),L:c(3),C:c(4),p:k.at(-1)[4]};let bad=0;
  for(const t of globalThis.LAB.slice(0,19))try{t[2](d)}catch(e){bad++;r.push('❌ '+t[1]+': '+e.message)}
  r.push(bad?'':'✅ ابزارهای آزمایشگاه سالم‌اند');try{r.push(globalThis.forty()?'✅ سیگنال ۴۰ استراتژی کار می‌کند':'❌ سیگنال آماده نیست')}catch(e){r.push('❌ سیگنال: '+e.message)}}
 r.push((app.hasKeys()?'✅':'ℹ️')+' کلید API '+(app.hasKeys()?'ذخیره شده':'ذخیره نشده'),(app.batteryOk()?'✅':'⚠️')+' تنظیم باتری');
 out.textContent=r.filter(Boolean).join('\n')}
let awake=false;
card.append(el_('b','🩺 سلامت و ایمنی'),btn('🔍 خودآزمایی اپ',selfTest,'go'),btn('🔋 اجازهٔ کار در پس‌زمینه',()=>{battery();if(!app.batteryOk())app.batterySettings()}),
 btn('💡 روشن ماندن صفحه',()=>{awake=!awake;app.keepScreen(awake);out.textContent=awake?'صفحه خاموش نمی‌شود':'حالت عادی'}),
 btn('🐞 دیدن خطاهای ثبت‌شده',()=>out.textContent=get('errs','[]').join('\n')||'خطایی ثبت نشده'),
 btn('📤 ارسال گزارش خطا',()=>app.share(get('errs','[]').join('\n')||'خطایی ثبت نشده')),out);
document.querySelectorAll('section')[5].prepend(card);
// ۳) شروع معاملهٔ واقعی با دو بار لمس
let armed=0;const go=$('btn').onclick;
$('btn').onclick=()=>{if(!on&&$('mode').value&&Date.now()-armed>5000){armed=Date.now();toast('⚠️ معاملهٔ واقعی! برای تأیید دوباره بزنید');return}armed=0;go()};
// ۴) دکمهٔ توقف فوری
const stop=btn('⛔ توقف ربات',()=>{app.stop();toast('ربات خاموش شد؛ پوزیشن باز را در صرافی بررسی کنید')},'stop');
stop.style.cssText='position:fixed;right:14px;bottom:110px;z-index:8;width:auto;display:none;border-radius:26px';document.body.append(stop);
setInterval(()=>{stop.style.display=JSON.parse(app.status()).running?'block':'none'},2000);
// ۵) آخرین قیمت ذخیره‌شده هنگام قطعی
const data0=onData;onData=d=>{data0(d);if(d&&d.k)localStorage.lastp=JSON.stringify({s:d.symbol,p:d.k.at(-1)[4],t:Date.now()})};
const err0=onErr;onErr=m=>{err0(m);const l=get('lastp','null');if(l&&!data)$('price').textContent='آخرین قیمت ذخیره‌شده '+l.s+': '+l.p+' ('+new Date(l.t).toLocaleTimeString('fa-IR')+')'};
// ۶) یادآور پشتیبان‌گیری هفتگی
if(Date.now()-(+localStorage.bk||0)>6048e5)setTimeout(()=>toast('💾 یادتان نرود از تنظیمات پشتیبان بگیرید'),8000);
const bk0=$('bk').onclick;$('bk').onclick=()=>{bk0();localStorage.bk=Date.now()};
})();
