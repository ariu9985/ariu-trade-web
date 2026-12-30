// راهنما، حالت ساده و آموزش
(()=>{
const INFO=[['📈 چارت','قیمت لحظه‌ای. هر شمع سبز یعنی رشد و قرمز یعنی ریزش. با دو انگشت زوم کنید.'],
['🤖 ربات','خودکار بازار را می‌پاید. اول «فقط سیگنال» را بزنید؛ پول واقعی خرج نمی‌شود.'],
['🧩 استراتژی','قانون‌هایی که ربات با آن‌ها تصمیم می‌گیرد. اگر نمی‌دانید، «متعادل» را بزنید.'],
['💪 سیگنال','چند درصد استراتژی‌ها صعودی‌اند. عدد بالا تضمین سود نیست.'],
['📜 تاریخچه','کارهایی که ربات تا حالا انجام داده است.'],
['⚙️ تنظیمات','کلید صرافی، ظاهر، رمز و پشتیبان‌گیری.'],
['🧰 ابزار','اسکن ارزها و محاسبهٔ حجم معامله از روی ریسک.'],
['🚀 ویژه','هشدار قیمت، دارایی‌ها، مبدل تومان و دفتر معامله.'],
['💹 معامله','تمرین خرید و فروش با پول مجازی، مثل صرافی.'],
['📣 کانال','ساخت عکس و متن تحلیل برای کانال تلگرام.'],
['🧠 حرفه‌ای','نوسان، حمایت و مقاومت و محاسبه‌های ریسک.'],
['💎 طلایی','تمرین بازپخش، شبیه‌ساز و دستاوردها.']];
const LESSONS=[['شمع چیست؟','هر شمع قیمت باز، بسته، بالاترین و پایین‌ترین یک بازهٔ زمانی را نشان می‌دهد.'],
['حد ضرر','قیمتی که اگر بازار به آن رسید خارج می‌شوید تا ضرر بزرگ‌تر نشود.'],
['حمایت و مقاومت','حمایت جایی است که قیمت قبلاً از ریزش برگشته و مقاومت جایی که رشدش متوقف شده.'],
['اهرم','اهرم ۱۰ یعنی ۱٪ حرکت خلاف شما، ۱۰٪ از مارجین را می‌برد.'],
['مدیریت سرمایه','در هر معامله فقط بخش کوچکی مثل ۱٪ سرمایه را به خطر بیندازید.'],
['احساسات','بعد از ضرر برای جبران عجله نکنید؛ استراحت کنید.']];
const QUIZ=[['شمع سبز یعنی چه؟',['قیمت بالا رفته','قیمت پایین آمده'],0],['حد ضرر برای چیست؟',['بیشتر کردن سود','محدود کردن ضرر'],1],
['اهرم بالاتر یعنی؟',['ریسک بیشتر','ریسک کمتر'],0],['سیگنال ۱۰۰٪ یعنی سود قطعی؟',['بله','خیر'],1],['قبل از پول واقعی؟',['تمرین با حساب آزمایشی','ورود با همهٔ سرمایه'],0]];
const TIPS=['بدون حد ضرر وارد نشوید.','گاهی بهترین معامله، معامله نکردن است.','تایم‌فریم بزرگ‌تر را هم ببینید.','دلیل هر ورود را یادداشت کنید.','با پول قرضی معامله نکنید.','اهرم کم، آرامش بیشتر.','نتیجهٔ گذشته، آینده را تضمین نمی‌کند.'];
const SIMPLE=[0,8,1,3,5];
const nav=()=>[...document.querySelector('nav').children];
const node=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e};
const button=(text,fn,cls)=>{const b=node('button',text,cls);b.onclick=fn;return b};
const done=()=>JSON.parse(localStorage.learn||'[]');
const simple=v=>{localStorage.simple=v?'1':'0';nav().forEach((b,i)=>b.style.display=v&&!SIMPLE.includes(i)?'none':'')};

const style=node('style',`#help{position:fixed;inset:0;z-index:15;overflow-y:auto;padding:16px 14px 40px;background:radial-gradient(circle at 80% 0,var(--x,#4f46e5),var(--b,#070a16) 45%) var(--b,#070a16);display:none}
#fab{position:fixed;left:14px;bottom:110px;z-index:8;width:52px;height:52px;border-radius:50%;font-size:24px;padding:0;background:linear-gradient(135deg,var(--x,#4f46e5),var(--y,#0ea5e9));box-shadow:0 8px 24px #0009}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid button{text-align:right;min-height:104px;border-radius:20px;background:linear-gradient(150deg,#ffffff22,#ffffff08);line-height:1.7}
.grid b{display:block;font-size:17px}.grid span{font-size:11px;opacity:.8}.why{border-right:4px solid var(--y,#0ea5e9);font-size:13px;line-height:1.9}
progress{width:100%;height:10px}`);
document.body.append(style);
const help=node('div');help.id='help';document.body.append(help);
const fab=button('❔',()=>open_());fab.id='fab';document.body.append(fab);
const card=(title,...kids)=>{const c=node('div','','c');c.append(node('b',title),...kids);return c};
const close=()=>help.style.display='none';

function summary(){if(!data)return'در حال دریافت داده…';const p=data.pct;
 return data.symbol+' در تایم‌فریم '+data.tf+': '+(p<0?'استراتژی فعالی ندارید.':p>=70?'بیشتر استراتژی‌ها صعودی‌اند.':p<=30?'بیشتر استراتژی‌ها نزولی‌اند.':'وضعیت روشن نیست؛ صبر کردن هم یک انتخاب است.')+' این توصیهٔ خرید یا فروش نیست.'}
function quiz(box,i,score){if(i>=QUIZ.length){box.replaceChildren(node('b','امتیاز شما '+score+' از '+QUIZ.length),button('دوباره',()=>quiz(box,0,0)));return}
 const[q,a,right]=QUIZ[i];box.replaceChildren(node('div',q),...a.map((t,j)=>button(t,()=>{toast(j===right?'✅ درست':'❌ پاسخ درست: '+a[right]);quiz(box,i+1,score+(j===right?1:0))})))}
function open_(){const grid=node('div','','grid'),search=node('input');search.placeholder='🔍 دنبال چه چیزی هستید؟';
 const draw=()=>grid.replaceChildren(...INFO.map((x,i)=>[x,i]).filter(([x])=>(x[0]+x[1]).includes(search.value)).map(([[t,d],i])=>{const b=button('',()=>{close();nav()[i].click()});b.append(node('b',t),node('span',d));return b}));
 search.oninput=draw;draw();
 const bar=node('progress');bar.max=LESSONS.length;bar.value=done().length;
 const lessons=LESSONS.map(([t,d],i)=>{const body=node('div',d,'why');body.hidden=true;const b=button((done().includes(i)?'✅ ':'📘 ')+t,()=>{body.hidden=!body.hidden;const l=done();if(!l.includes(i)){l.push(i);localStorage.learn=JSON.stringify(l);bar.value=l.length;b.textContent='✅ '+t}});const w=node('div');w.append(b,body);return w});
 const qz=node('div');qz.append(button('شروع آزمون',()=>quiz(qz,0,0)));
 help.replaceChildren(node('h2','سلام 👋 از کجا شروع کنیم؟'),button('✖ بستن',close),
  card('🗣️ بازار به زبان ساده',node('div',summary())),card('💡 نکتهٔ امروز',node('div',TIPS[new Date().getDay()])),
  search,grid,card('🎚️ نمایش',button('🟢 حالت ساده (۵ بخش اصلی)',()=>{simple(true);toast('حالت ساده روشن شد')}),button('🔵 همهٔ امکانات',()=>{simple(false);toast('همهٔ بخش‌ها نمایش داده می‌شوند')})),
  card('🎓 آموزش کوتاه',bar,...lessons),card('📝 آزمون خودسنجی',qz),button('▶ دیدن دوبارهٔ تور',()=>tour(0)));
 help.style.display='block'}
const STEPS=[['خوش آمدید','این تور کوتاه اپ را نشان می‌دهد. معامله پرریسک است؛ اول با پول مجازی تمرین کنید.'],
['قدم ۱: ارز را انتخاب کنید','در تب چارت ارز و تایم‌فریم را انتخاب کنید.'],['قدم ۲: تمرین کنید','در تب معامله با پول مجازی خرید و فروش کنید.'],
['قدم ۳: ربات را امتحان کنید','حالت «فقط سیگنال» را روشن کنید. بدون کلید API هیچ پولی خرج نمی‌شود.'],['هر جا گیر کردید','دکمهٔ ❔ را بزنید.']];
function tour(i){const[t,d]=STEPS[i];const buttons=i<STEPS.length-1?[button('بعدی ←',()=>tour(i+1),'go')]:[button('شروع با حالت ساده',()=>end(true),'go'),button('همهٔ امکانات',()=>end(false))];
 help.replaceChildren(node('h2',t),card('',node('div',d,'why')),...buttons,button('رد کردن',()=>end(false)));help.style.display='block'}
function end(v){localStorage.toured=1;simple(v);close()}
// توضیح بالای هر بخش
document.querySelectorAll('section').forEach((s,i)=>{if(!INFO[i])return;const body=node('div',INFO[i][1],'why');body.hidden=true;
 const w=node('div');w.append(button('ℹ️ این بخش چیست؟',()=>body.hidden=!body.hidden),body);s.prepend(w)});
simple(localStorage.simple==='1');
// تور بعد از ورود به حساب
const wait=setInterval(()=>{if(localStorage.in&&!localStorage.toured){clearInterval(wait);tour(0)}},1000);
})();
