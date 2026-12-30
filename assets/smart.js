// دستیار هوشمند (قانون‌محور): وزن‌دهی تطبیقی، وضعیت بازار و تأیید تایم‌فریم بالاتر
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const TF=['1m','5m','15m','1h','4h','1d'],avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),f=x=>+x.toPrecision(6);
let mt={s:'',l:[]},asked='',askedAt=0,lastSide=0,lastKey='';
const card=el_('div','','c'),head=el_('b','🧠 دستیار هوشمند: در حال بررسی…'),body=el_('div');
body.style.cssText='white-space:pre-line;line-height:2.1;font-size:13px';body.hidden=localStorage.smart!=='1';
head.style.cssText='display:block;line-height:2';card.append(head,body,el_('small','برای دیدن دلیل‌ها لمس کنید'));
card.onclick=()=>{body.hidden=!body.hidden;localStorage.smart=body.hidden?'':'1'};
document.querySelectorAll('section')[0].prepend(card);
const prev=onMtf;onMtf=l=>{mt={s:asked,l};prev(l)};
function analyze(){if(!data||data.k.length<250)return null;
 const k=data.k.map(r=>r.map(Number)).slice(0,-1),C=k.map(r=>r[4]),p=price(),mask=app.mask();
 // استراتژی‌هایی که روی این ارز بهتر بوده‌اند وزن بیشتری دارند (نمونهٔ کم، وزن نزدیک به خنثی)
 let up=0,all_=0;data.now.forEach((v,i)=>{if(!(mask>>i&1))return;const[n,w]=data.per[i]||[0,0],weight=(w+3)/(n+6);all_+=weight;if(v)up+=weight});
 const score=all_?Math.round(up*100/all_):50;
 const c=C.slice(-50),path=c.slice(1).reduce((a,v,i)=>a+Math.abs(v-c[i]),0)||1,er=Math.abs(c.at(-1)-c[0])/path,trend=er>.25;
 const e200=C.reduce((e,v)=>e+(v-e)*2/201,C[0]);
 const i=TF.indexOf(data.tf),higher=mt.s===data.symbol?mt.l.filter(([t,x])=>TF.indexOf(t)>i&&TF.indexOf(t)<=i+2&&x>=0).map(x=>x[1]):[];
 const hs=higher.length?avg(higher):null,side=score>=50?1:-1,strength=side>0?score:100-score;
 const checks=[['قدرت وزنی استراتژی‌ها '+strength+'% (حداقل ۶۵)',strength>=65],['بازار روند دارد، نه رنج',trend],
  ['هم‌جهت با روند بلند (EMA200)',side*(p-e200)>0],[data.tf==='1d'?'تایم‌فریم بالاتری بررسی نمی‌شود':'تایم‌فریم‌های بالاتر هم‌جهت‌اند',data.tf==='1d'||(hs!==null&&side*(hs-50)>0)]];
 const passed=checks.filter(x=>x[1]).length,ready=passed===4;
 const atr=avg(k.slice(-14).map((r,j)=>{const q=C[C.length-15+j];return Math.max(r[2]-r[3],Math.abs(r[2]-q),Math.abs(r[3]-q))})),risk=atr*1.5;
 const bal=JSON.parse(app.demo()).bal,size=Math.min(bal,bal*.01/(risk/p||1));
 let text=checks.map(([t,ok])=>(ok?'✅ ':'❌ ')+t).join('\n')+'\nوضعیت بازار: '+(trend?'روندی':'بی‌جهت')+' | نوسان هر کندل '+(atr/p*100).toFixed(2)+'%';
 if(ready)text+='\nورود '+f(p)+' | حد ضرر '+f(p-side*risk)+' | حد سود '+f(p+side*risk*2)+'\nبرای ریسک ۱٪ حساب آزمایشی: حجم بدون اهرم حدود '+size.toFixed(1)+'$';
 else text+='\nپیشنهاد: صبر کنید تا همهٔ شرط‌ها برقرار شوند.';
 return{ready,side,passed,title:(ready?(side>0?'🟢 شرایط لانگ برقرار است':'🔴 شرایط شورت برقرار است'):'🟡 فعلاً صبر ('+passed+' از ۴ شرط)')+' — '+data.symbol+' '+data.tf,text:text+'\nاین تحلیل قانون‌محور است و سود را تضمین نمی‌کند.'}}
function tick_(){if(document.hidden||!vis(0)||!data)return;const s=$('sym').value;
 if(asked!==s||Date.now()-askedAt>6e4){asked=s;askedAt=Date.now();app.mtf(s)}
 const r=analyze();if(!r)return;head.textContent='🧠 '+r.title;body.textContent=r.text;
 const key=data.symbol+data.tf,side=r.ready?r.side:0;
 // فقط وقتی روی همان ارز، شرایط تازه برقرار شود خبر می‌دهد
 if(key===lastKey&&side&&side!==lastSide){toast('🧠 '+r.title);navigator.vibrate&&navigator.vibrate(400)}lastKey=key;lastSide=side}
setInterval(tick_,4000);
globalThis.smartTest=analyze;
})();
