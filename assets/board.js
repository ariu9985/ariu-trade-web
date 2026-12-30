// داشبورد ربات، حد روزانه، لیست سیاه و تقویم
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const host=document.querySelectorAll('section')[1];
const live=el_('div','','c'),rows=el_('div');live.append(el_('b','📡 داشبورد زندهٔ معامله‌ها'),rows);
const set_=el_('div','','c'),lim=el_('input'),black=el_('input');lim.type='number';lim.placeholder='حد ضرر روزانه ٪ (۰ = خاموش)';lim.value=localStorage.daylimit||'';black.dir='ltr';black.placeholder='مثلاً PEPE,SHIB';black.value=localStorage.black||'';
lim.onchange=()=>{localStorage.daylimit=lim.value;app.setDayLimit(+lim.value||0);toast('حد روزانه ذخیره شد')};
black.onchange=()=>{localStorage.black=black.value;app.setBlack(black.value.toUpperCase().split(/[,،\s]+/).filter(Boolean).map(c=>c.replace('USDT','')).join(','));toast('لیست سیاه ذخیره شد')};
set_.append(el_('b','🧯 حد ضرر روزانه'),lim,el_('small','جمع درصد حرکت قیمتِ معامله‌های بسته‌شدهٔ امروز (بدون اهرم). تغییر آن توقف فعلی را برمی‌دارد.'),el_('b','🚫 ارزهایی که در حالت «کل بازار» معامله نشوند'),black);
const cal=el_('div','','c'),days=el_('div');cal.append(el_('b','📆 تقویم سود و زیان ربات'),days);
host.append(live,set_,cal);
let armedKey='',armedAt=0;
// بستن با دو بار لمس
function confirmBtn(text,key){const b=el_('button',armedKey===key&&Date.now()-armedAt<5000?'برای تأیید دوباره بزنید':text,'stop');
 b.onclick=()=>{if(armedKey!==key||Date.now()-armedAt>5000){armedKey=key;armedAt=Date.now();b.textContent='برای تأیید دوباره بزنید';return}armedKey='';app.closePos(key);toast('درخواست بستن ثبت شد؛ چند ثانیه صبر کنید')};return b}
live.append(confirmBtn('✖ بستن همهٔ معامله‌های ربات','*'));
const be=el_('label','🔒 سربه‌سر خودکار','row'),bc=el_('input');bc.type='checkbox';bc.style.width='22px';bc.checked=app.breakeven();bc.onchange=()=>app.setBreakeven(bc.checked);be.append(bc);
set_.prepend(be,el_('small','وقتی سود به اندازهٔ حد ضرر رسید، اگر قیمت تا حدود ۰٫۲٪ بالای ورود برگشت، معامله بسته می‌شود (فقط وقتی ربات روشن است).'));
const openSet=new Set(),wallet=el_('div','','c'),big=el_('div','','big'),sub=el_('div'),cv=el_('canvas'),logBox=el_('div');
cv.width=600;cv.height=160;cv.style.height='100px';sub.style.cssText='text-align:center;line-height:2';wallet.append(el_('b','💰 پول آزمایشی (زنده)'),big,sub,cv,logBox);host.prepend(wallet);
let pts=[],base='';
function money_(botFloat){const d=JSON.parse(app.demo()),manual=getPos().reduce((a,o)=>a+upnl(o),0),open_=botFloat+manual,eq=d.bal+open_,diff=eq-d.start;
 big.textContent='$'+eq.toFixed(2);big.style.color=diff<0?'#ff5c7a':'#00e5a8';
 sub.textContent='تغییر از شروع: '+(diff>=0?'+':'')+diff.toFixed(2)+'$ | سود و زیان باز: '+(open_>=0?'+':'')+open_.toFixed(2)+'$ | موجودی ثبت‌شده: '+d.bal.toFixed(2)+'$';
 if(base!==String(d.start)){base=String(d.start);pts=[]}pts.push(eq);pts=pts.slice(-200);
 const g=cv.getContext('2d'),lo=Math.min(...pts,d.start),r=Math.max(...pts,d.start)-lo||1,Y=v=>150-(v-lo)/r*140;g.clearRect(0,0,600,160);
 g.strokeStyle='#ffffff55';g.beginPath();g.moveTo(0,Y(d.start));g.lineTo(600,Y(d.start));g.stroke();g.strokeStyle=diff<0?'#ff5c7a':'#00e5a8';g.lineWidth=3;g.beginPath();pts.forEach((v,i)=>g.lineTo(i*600/Math.max(pts.length-1,1),Y(v)));g.stroke();g.lineWidth=1;
 logBox.replaceChildren(...JSON.parse(app.demoLog()).slice(0,8).map(([t,gain,bal])=>{const row_=el_('div','','row'),v=el_('b',(gain>=0?'▲ +':'▼ ')+gain.toFixed(2)+'$');v.style.color=gain<0?'#ff5c7a':'#00e5a8';row_.append(el_('span',new Date(t).toLocaleString('fa-IR')),v,el_('span','$'+bal.toFixed(2)));return row_}))}
function draw(){const s=JSON.parse(app.status()),pos=s.pos||[];
 const c=conf(),need=[...new Set([...pos.map(x=>x.s),...getPos().map(x=>x.s)])];if(need.length)app.quotes(JSON.stringify(need));
 let float_=0;const num=x=>+(+x).toPrecision(6),col=v=>v<0?'#ff5c7a':'#00e5a8',sign=v=>(v>=0?'+':'')+v.toFixed(2);
 rows.replaceChildren(...(pos.length?pos.map(x=>{const now=px[x.s]||x.p,move=x.dir*(now/x.e-1),money=x.live?null:x.n*(move-.002);if(money!==null)float_+=money;
  const w=el_('div'),r=el_('div','','row'),v=el_('b',(money===null?'':sign(money)+'$ | ')+sign(move*100)+'%'),d=el_('div','','c');v.style.color=col(move);
  r.append(el_('span',(openSet.has(x.s)?'▼ ':'◀ ')+x.s.replace('-SWAP-','/').replace('USDT','')+(x.dir>0?' 🟢 لانگ':' 🔴 شورت')),v);
  r.onclick=()=>{openSet.has(x.s)?openSet.delete(x.s):openSet.add(x.s);draw()};d.hidden=!openSet.has(x.s);d.style.cssText='line-height:2;font-size:12px;white-space:pre-line';
  const go=el_('button','📈 دیدن روی چارت');go.onclick=()=>{fill([x.s]);$('sym').value=x.s;refresh();document.querySelector('nav').children[0].click()};
  d.append(el_('div','قیمت ورود: '+num(x.e)+'\nقیمت فعلی: '+num(now)+'\nحد ضرر: '+num(x.e*(1-x.dir*c.sl/100))+'\nحد سود: '+num(x.e*(1+x.dir*c.tp/100))+
   (x.lev>1?'\nاهرم: '+x.lev+' | لیکویید تقریبی: '+num(x.e*(1-x.dir*(1/x.lev-.005))):'')+(x.live?'\nمعاملهٔ واقعی؛ مبلغ دقیق را در صرافی ببینید':'\nحجم آزمایشی: '+x.n.toFixed(2)+'$ (با کارمزد)')+
   (x.t?'\nزمان باز شدن: '+new Date(x.t).toLocaleString('fa-IR'):'')),go);d.append(confirmBtn('✖ بستن این معامله',x.s));w.append(r,d);return w}):[el_('small','معاملهٔ بازی نیست یا ربات خاموش است')]));
 money_(float_);
 const o={};JSON.parse(app.history()).forEach(t=>{const m=t.match(/^(\d\d\/\d\d) .*خروج .*?(-?\d+(?:\.\d+)?)%/);if(!m)return;const d=o[m[1]]=o[m[1]]||[0,0];d[0]+=+m[2];d[1]++});
 days.replaceChildren(...Object.entries(o).slice(0,14).map(([d,[sum,n]])=>{const r=el_('div','','row');r.append(el_('span',d+' | '+n+' معامله'),el_('b',(sum>0?'🟢 +':'🔴 ')+sum.toFixed(2)+'%'));return r}))}
setInterval(()=>{if(!document.hidden&&vis(1))draw()},3000);
globalThis.boardTest=draw;
})();
