// پنج قابلیت کمتر رایج برای تصمیم بهتر
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const btn=(t,fn,c)=>{const b=el_('button',t,c);b.onclick=fn;return b};
const inp=(p,type='number')=>{const i=el_('input');i.placeholder=p;i.type=type;return i};
const get=(k,d)=>JSON.parse(localStorage[k]||d),put=(k,v)=>localStorage[k]=JSON.stringify(v);
const home=document.querySelectorAll('section')[8];
const card=(title,...x)=>{const c=el_('div','','c'),o=el_('div','');o.style.cssText='white-space:pre-line;line-height:2';c.append(el_('b',title),...x,o);home.append(c);return o};

// ۱) وکیل مدافع شیطان
function devil(side){if(!data)return'داده نرسیده است';const k=data.k.map(r=>r.map(Number)),C=k.map(r=>r[4]),p=C.at(-1),why=[];
 const ema=n=>C.reduce((e,v)=>e+(v-e)*2/(n+1),C[0]);let u=0,d=0;C.slice(-150).forEach((v,i,a)=>{if(!i)return;const x=v-a[i-1];u+=(Math.max(x,0)-u)/Math.min(i,14);d+=(Math.max(-x,0)-d)/Math.min(i,14)});const rsi=d?100-100/(1+u/d):100;
 if(side*(p-ema(200))<0)why.push('خلاف روند بلندمدت (EMA200) است');
 if(side>0?rsi>65:rsi<35)why.push('RSI برابر '+rsi.toFixed(0)+' است؛ شاید دیر رسیده‌اید');
 if(side*(ema(12)-ema(26))<0)why.push('MACD خلاف جهت شماست');
 const w=k.slice(-51,-1),wall=side>0?Math.max(...w.map(r=>r[2])):Math.min(...w.map(r=>r[3]));if(Math.abs(wall/p-1)<.005)why.push('خیلی نزدیک '+(side>0?'مقاومت':'حمایت')+' هستید');
 const v=k.slice(-21,-1),av=v.reduce((a,r)=>a+r[5],0)/20;if(v.at(-1)[5]<av*.6)why.push('حجم معاملات کم است');
 return data.symbol+' — دلایل علیه '+(side>0?'خرید':'فروش')+':\n'+(why.length?why.map(x=>'• '+x).join('\n'):'دلیل مخالف مهمی پیدا نشد؛ این به معنی سود قطعی نیست.')}
const bull=btn('می‌خواهم بخرم',()=>o1.textContent=devil(1),'go'),bear=btn('می‌خواهم بفروشم',()=>o1.textContent=devil(-1),'stop');
const o1=card('😈 وکیل مدافع شیطان (قبل از ورود)',bull,bear);

// ۲) معامله‌های نگرفته
const ghost=side=>{if(!data)return;const l=get('ghost','[]');l.unshift({s:data.symbol,side,p:price(),t:Date.now()});put('ghost',l.slice(0,15));draw()};
const o2=card('👻 وسوسه شدم ولی وارد نشدم',btn('می‌خواستم بخرم',()=>ghost(1)),btn('می‌خواستم بفروشم',()=>ghost(-1)),btn('🗑 پاک کردن',()=>{put('ghost',[]);draw()}));

// ۳) کپسول پیش‌بینی
const conf_=inp('چقدر مطمئنی؟ ۵۰ تا ۹۹ درصد'),hours=inp('چند ساعت بعد؟');
const seal=dir=>{const c=+conf_.value,h=+hours.value;if(!data||!(c>=50&&c<=99&&h>0))return toast('اطمینان و زمان را درست وارد کنید');const l=get('caps','[]');l.unshift({s:data.symbol,p:price(),dir,c,due:Date.now()+h*36e5,r:null});put('caps',l.slice(0,50));draw()};
const o3=card('⏳ کپسول پیش‌بینی: چقدر خودت را می‌شناسی؟',conf_,hours,btn('بالاتر می‌رود',()=>seal(1),'go'),btn('پایین‌تر می‌رود',()=>seal(-1),'stop'));

// ۴) نمرهٔ انضباط
for(const id of ['tlong','tshort']){const f=$(id).onclick;$(id).onclick=()=>{const before=getPos().length;f();const l=getPos();if(l.length<=before)return;const x=l.at(-1),h=get('disc','[]');
 h.unshift({sl:!!x.sl,big:x.margin>JSON.parse(app.demo()).bal*.2,revenge:Date.now()-(+localStorage.lastLoss||0)<3e5,lev:x.lev>10});put('disc',h.slice(0,30));draw()}}
const c0=closed;closed=(o,fr,why,gain)=>{c0(o,fr,why,gain);if(gain<0)localStorage.lastLoss=Date.now()};
const o4=card('🧠 نمرهٔ انضباط (معاملات آزمایشی دستی)');

// ۵) ضرر به زبان زندگی
const income=inp('درآمد ماهانه (تومان)'),risk=inp('مبلغ در خطر (USDT)');income.value=localStorage.income||'';
const life=()=>{localStorage.income=income.value;const t=risk.value*rate,days=t/(income.value/30);o5.textContent=!rate?'نرخ تتر هنوز نرسیده':t>0&&income.value>0?'یعنی '+Math.round(t).toLocaleString('fa-IR')+' تومان؛ برابر درآمد '+days.toFixed(1)+' روز شما':''};
income.oninput=risk.oninput=life;
const o5=card('🧾 اگر این پول برود، یعنی چه؟',income,risk);

function draw(){
 const g=get('ghost','[]');o2.textContent=g.map(x=>{const now=px[x.s],m=now?x.side*(now/x.p-1)*100:null;return x.s+(x.side>0?' خرید':' فروش')+' در '+x.p+' → '+(m===null?'…':m>0?'سود از دست رفته '+m.toFixed(2)+'%':'خوب شد! از '+(-m).toFixed(2)+'% ضرر دور ماندی')}).join('\n');
 const c=get('caps','[]');for(const x of c)if(x.r===null&&Date.now()>=x.due&&px[x.s])x.r=(px[x.s]-x.p)*x.dir>0?1:0;put('caps',c);const done=c.filter(x=>x.r!==null),n=done.length;
 o3.textContent=(n?'ادعای اطمینان '+Math.round(done.reduce((a,x)=>a+x.c,0)/n)+'% | درست از آب درآمده '+Math.round(done.reduce((a,x)=>a+x.r,0)*100/n)+'% ('+n+' مورد)':'هنوز کپسولی باز نشده')+'\nدر انتظار: '+(c.length-n);
 const h=get('disc','[]'),count=k=>h.filter(x=>k==='sl'?!x.sl:x[k]).length;
 o4.textContent=h.length?'نمره '+Math.max(0,Math.round(100-(count('sl')*30+count('big')*25+count('revenge')*30+count('lev')*15)/h.length))+' از ۱۰۰\nبدون حد ضرر: '+count('sl')+' | حجم زیاد: '+count('big')+' | معاملهٔ انتقامی: '+count('revenge')+' | اهرم بالا: '+count('lev'):'اولین معاملهٔ آزمایشی را باز کنید'}
setInterval(()=>{if(document.hidden||!vis(8))return;const s=[...new Set([...get('ghost','[]'),...get('caps','[]').filter(x=>x.r===null)].map(x=>x.s))];if(s.length)app.quotes(JSON.stringify(s));draw()},4000);
draw();globalThis.rareTest=()=>[devil(1),devil(-1)];
})();
