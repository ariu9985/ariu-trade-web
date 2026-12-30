// پوسته‌های تازه و جعبه‌ابزار ۲۰تایی
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const btn=(t,fn)=>{const b=el_('button',t);b.onclick=fn;return b};
// ---------- پوسته‌ها ----------
const skin=(n,bg,card,acc,acc2,ink)=>`
html[data-skin=${n}]{--a:${bg}!important;--b:${bg}!important;--x:${acc}!important;--y:${acc2}!important}
html[data-skin=${n}] body{background:${bg};padding-top:8px}html[data-skin=${n}] body::before{opacity:.08;animation:none}
html[data-skin=${n}] .c{background:${card};border:0;border-radius:30px 8px 30px 8px;box-shadow:0 2px 0 ${acc}55;backdrop-filter:none;padding:18px}html[data-skin=${n}] .c::after{display:none}
html[data-skin=${n}] header{border:0;border-radius:0;background:${bg};border-bottom:2px solid ${acc}}html[data-skin=${n}] header b{background:none;color:${acc};font-size:24px;text-transform:uppercase}
html[data-skin=${n}] button{border-radius:40px;background:#ffffff0d;border:1px solid ${acc}44}
html[data-skin=${n}] button.go,html[data-skin=${n}] button.sel{background:${acc};color:${ink};border-color:${acc};box-shadow:none}
html[data-skin=${n}] button.stop{background:#ff3d71;color:#fff}
html[data-skin=${n}] input,html[data-skin=${n}] select,html[data-skin=${n}] textarea{background:transparent;border:0;border-bottom:2px solid ${acc}66;border-radius:0}
html[data-skin=${n}] nav{left:0;right:0;bottom:0;border-radius:28px 28px 0 0;background:${card};border:0;border-top:2px solid ${acc};backdrop-filter:none}
html[data-skin=${n}] nav button{border:0}html[data-skin=${n}] nav button.sel{background:${acc};color:${ink};border-radius:22px}
html[data-skin=${n}] #price{font-family:monospace;font-size:44px;background:none;color:${acc}}
html[data-skin=${n}] #hero button{border-radius:26px 6px;border:0;background:${card};border-top:3px solid ${acc}}`;
document.body.append(el_('style',skin('neo','#0c0d0e','#17191c','#c6ff3d','#3dffd2','#0c0d0e')+skin('royal','#0d0a14','#1a1426','#f5c451','#ff8fab','#1a1204')+
`#tb{position:fixed;inset:0;z-index:17;overflow-y:auto;padding:14px;display:none;background:var(--b,#070a16)}#tb .g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#tb .g button{margin:0;padding:8px 2px;font-size:10px;min-height:66px;white-space:pre-line;line-height:1.9}#tbo{white-space:pre-line;line-height:2.1;text-align:center;font-size:16px}`));
const setSkin=s=>{localStorage.skin=s;document.documentElement.setAttribute('data-skin',s)};setSkin(localStorage.skin||'neo');
const look=el_('div','','c'),row=el_('div','','pre'),color=el_('input');color.type='color';color.value=localStorage.accent||'#c6ff3d';
[['neo','🟢 نئون'],['royal','👑 سلطنتی'],['classic','🔵 کلاسیک']].forEach(([v,t])=>row.append(btn(t,()=>setSkin(v))));
look.append(el_('b','🪄 پوستهٔ اپ'),row,el_('small','رنگ دلخواه برای پوستهٔ کلاسیک'),color);
color.oninput=()=>{localStorage.accent=color.value;setSkin('classic');document.documentElement.style.setProperty('--x',color.value)};
document.querySelectorAll('section')[5].prepend(look);
// ---------- جعبه‌ابزار ----------
const f=x=>Number.isFinite(x)?+x.toPrecision(7):'—',d2=x=>x.toFixed(2),p=()=>data?price():0;
const clock=z=>new Date().toLocaleTimeString('fa-IR',{timeZone:z,hour:'2-digit',minute:'2-digit'});
const T=[
['🧮','ماشین‌حساب',['عدد اول','عملگر + - * /','عدد دوم'],([a,o,b])=>{a=+a;b=+b;const r={'+':a+b,'-':a-b,'*':a*b,'/':a/b}[o.trim()];return r===undefined?'عملگر را درست وارد کنید':'= '+f(r)}],
['📐','درصد تغییر',['قیمت قبلی','قیمت جدید'],([a,b])=>d2((b/a-1)*100)+'%'],
['🔁','میانگین خرید',['قیمت ۱','مقدار ۱','قیمت ۲','مقدار ۲'],([a,q,b,w])=>'میانگین: '+f((a*q+b*w)/(+q+ +w))],
['🎯','قیمت برای سود',['قیمت ورود','مارجین $','اهرم','سود دلخواه $'],([e,m,l,g])=>'لانگ: '+f(e*(1+g/(m*l)+.002))+'\nشورت: '+f(e*(1-g/(m*l)-.002))],
['🛑','قیمت برای ضرر',['قیمت ورود','مارجین $','اهرم','حداکثر ضرر $'],([e,m,l,g])=>'لانگ: '+f(e*(1-g/(m*l)+.002))+'\nشورت: '+f(e*(1+g/(m*l)-.002))],
['☠️','لیکویید تقریبی',['قیمت ورود','اهرم'],([e,l])=>'لانگ: '+f(e*(1-1/l+.005))+'\nشورت: '+f(e*(1+1/l-.005))],
['⚖️','سربه‌سر',['قیمت ورود','کارمزد هر طرف ٪'],([e,c])=>'لانگ: '+f(e*(1+2*c/100))+'\nشورت: '+f(e*(1-2*c/100))],
['💸','کارمزد ماهانه',['حجم هر معامله $','معامله در روز','کارمزد هر طرف ٪'],([v,n,c])=>'حدود '+d2(v*n*30*2*c/100)+'$ در ماه'],
['📉','ضررهای پیاپی',['سرمایه $','ریسک هر معامله ٪','تعداد ضرر'],([m,r,n])=>'باقی‌مانده: '+d2(m*(1-r/100)**n)+'$'],
['🌍','ساعت جهان',[],()=>'تهران '+clock('Asia/Tehran')+'\nلندن '+clock('Europe/London')+'\nنیویورک '+clock('America/New_York')+'\nتوکیو '+clock('Asia/Tokyo')],
['⏳','زمان بسته شدن',[],()=>[['ساعتی',36e5,0],['روزانه',864e5,0],['هفتگی',6048e5,3456e5]].map(([n,s,o])=>{const m=Math.ceil((s-(Date.now()-o)%s)/6e4);return n+': '+Math.floor(m/60)+' ساعت و '+m%60+' دقیقه'}).join('\n')],
['📋','کپی قیمت',[],()=>{const t=String(p());navigator.clipboard&&navigator.clipboard.writeText(t).catch(()=>{});return 'قیمت فعلی: '+t}],
['📍','سقف و کف ۱۰۰ کندل',[],()=>{if(!data)return'داده نیست';const k=data.k.slice(-100),h=Math.max(...k.map(r=>+r[2])),l=Math.min(...k.map(r=>+r[3]));return'تا سقف '+d2((h/p()-1)*100)+'%\nتا کف '+d2((1-l/p())*100)+'%'}],
['🕯️','بزرگ‌ترین کندل',[],()=>{if(!data)return'داده نیست';const k=data.k.slice(-100).map(r=>[+r[0],(r[4]/r[1]-1)*100]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];return d2(k[1])+'%\n'+new Date(k[0]).toLocaleString('fa-IR')}],
['🔔','هشدار درصدی',['درصد حرکت'],([x])=>{if(!p()||!(x>0))return'داده یا درصد درست نیست';const l=JSON.parse(localStorage.alerts||'[]');for(const s of[1,-1])l.push({s:data.symbol,p:f(p()*(1+s*x/100)),up:s>0});localStorage.alerts=JSON.stringify(l);return'دو هشدار بالا و پایین ثبت شد؛ بعد از باز کردن دوبارهٔ اپ فعال می‌شوند'}],
['⏱️','تایمر استراحت',['دقیقه'],([m])=>{if(!(m>0))return'دقیقه را وارد کنید';setTimeout(()=>{toast('⏱️ استراحت تمام شد');navigator.vibrate&&navigator.vibrate(600)},m*6e4);return'تایمر '+m+' دقیقه‌ای شروع شد'}],
['📜','قوانین من',['متن قانون (خالی = نمایش)'],([t])=>{if(t)localStorage.rules=t;return localStorage.rules||'قانونی ثبت نشده'}],
['🌙','کم‌نور کردن',['درصد نور ۴۰ تا ۱۰۰'],([v])=>{const x=Math.max(40,Math.min(+v||100,100));document.body.style.filter=x<100?'brightness('+x+'%)':'';return'نور '+x+'%'}],
['📤','خلاصهٔ حساب',[],()=>{const s=JSON.parse(app.status()),m=JSON.parse(app.demo()),t='Ariu Trade\nربات: '+(s.running?'روشن':'خاموش')+'\nحساب آزمایشی: '+m.bal.toFixed(2)+'$ از '+m.start+'$\nمعاملهٔ باز: '+(s.pos||[]).length;app.share(t);return t}],
['🧹','پاک‌سازی موقت',[],()=>{for(const k of['lastp','errs','ghost','pts'])delete localStorage[k];return'داده‌های موقت پاک شد (تنظیمات دست نخورد)'}]];
const tb=el_('div'),grid=el_('div','','g'),panel=el_('div','','c'),head=el_('b'),inputs=el_('div'),out=el_('div');tb.id='tb';out.id='tbo';
const go=btn('محاسبه',()=>{});go.className='go';panel.hidden=true;panel.append(head,inputs,go,out);
T.forEach(([icon,name,fields,fn])=>grid.append(btn(icon+'\n'+name,()=>{head.textContent=icon+' '+name;out.textContent='';panel.hidden=false;
 const boxes=fields.map(t=>{const i=el_('input');i.placeholder=t;return i});inputs.replaceChildren(...boxes);
 go.onclick=()=>{const v=boxes.map(i=>i.value.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));try{out.textContent=String(fn(v)).replace(/NaN|Infinity/g,'—')}catch(e){out.textContent='ورودی را درست وارد کنید'}};go.hidden=!fields.length;if(!fields.length)go.onclick();panel.scrollIntoView&&panel.scrollIntoView()})));
tb.append(btn('✖ بستن',()=>tb.style.display='none'),panel,grid);document.body.append(tb);
const open_=btn('🎛️ جعبه‌ابزار — ۲۰ ابزار',()=>tb.style.display='block');open_.className='go';$('hero').after(open_);
globalThis.TOOLS=T;
})();
