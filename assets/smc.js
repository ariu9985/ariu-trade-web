// اسمارت مانی و SP2L (پیاده‌سازی ساده‌شده و قانون‌محور)
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const NAMES=['SP2L (اسپایک و لگ دوم)','برگشت به FVG','FVG معکوس (IFVG)','برگشت به اوردر بلاک','CHoCH (تغییر ساختار)','شکار نقدینگی','دنبال‌کردن روند (MA)'];
const f=x=>+x.toPrecision(6),FEE=.0012;
function scan(k){const n=k.length,O=k.map(r=>r[1]),H=k.map(r=>r[2]),L=k.map(r=>r[3]),C=k.map(r=>r[4]);
 const atr=[],ma=(p,i)=>{let s=0;for(let j=i-p+1;j<=i;j++)s+=C[j];return s/p};let a=H[0]-L[0];
 for(let i=0;i<n;i++){a+=(Math.max(H[i]-L[i],Math.abs(H[i]-(C[i-1]??C[i])),Math.abs(L[i]-(C[i-1]??C[i])))-a)/14;atr[i]=a}
 const sig=NAMES.map(()=>({})),marks=[];let sh=null,sl=null,trend=0,fvg=[],ob=[],spike=null;
 const put=(s,i,side,stop)=>{if(side*(C[i]-stop)>0)sig[s][i]={side,stop}};
 for(let i=30;i<n;i++){const b=atr[i]*.1;
  // سقف و کف تأییدشده (۳ کندل هر طرف)
  const j=i-3;if(H[j]===Math.max(...H.slice(j-3,i+1)))sh={p:H[j],used:false};if(L[j]===Math.min(...L.slice(j-3,i+1)))sl={p:L[j],used:false};
  // شکار نقدینگی: سایه از سطح رد شده ولی بسته شدن برگشته
  if(sl&&!sl.used&&L[i]<sl.p&&C[i]>sl.p)put(5,i,1,L[i]-b);if(sh&&!sh.used&&H[i]>sh.p&&C[i]<sh.p)put(5,i,-1,H[i]+b);
  // شکست ساختار: CHoCH وقتی خلاف روند قبلی است، وگرنه BOS
  for(const[s,d]of[[sh,1],[sl,-1]])if(s&&!s.used&&d*(C[i]-s.p)>0){s.used=true;const choch=trend===-d;trend=d;marks.push({i,d,t:choch?'CHoCH':'BOS'});
   for(let q=i-1;q>i-15;q--)if(d*(C[q]-O[q])<0){ob.push({d,lo:L[q],hi:H[q],i});break}
   if(choch)put(4,i,d,d>0?Math.min(...L.slice(i-8,i+1))-b:Math.max(...H.slice(i-8,i+1))+b)}
  // برگشت به ناحیه‌ها
  for(const[list,s]of[[fvg,1],[ob,3]])for(const z of list){if(z.dead||i<=z.i)continue;const d=z.d,edge=d>0?z.hi:z.lo,far=d>0?z.lo:z.hi;
   if(d*(C[i]-far)<0){z.dead=true;if(s===1)put(2,i,-d,(d>0?z.hi:z.lo)+d*b)}
   else if(!z.hit&&d*((d>0?L[i]:H[i])-edge)<=0&&d*(C[i]-O[i])>0){z.hit=true;put(s,i,d,far-d*b)}}
  for(const d of[1,-1]){const gap=d>0?L[i]-H[i-2]:L[i-2]-H[i];if(gap>atr[i]*.2)fvg.push({d,i,lo:d>0?H[i-2]:H[i],hi:d>0?L[i]:L[i-2]});
   // اسپایک: سه کندل پرقدرت هم‌جهت با گپ
   if([0,1,2].every(x=>d*(C[i-x]-O[i-x])>(H[i-x]-L[i-x])*.55)&&d*(C[i]-O[i-2])>atr[i]*2&&gap>0)spike={d,i,a:d>0?L[i-2]:H[i-2],tip:d>0?H[i]:L[i],pull:false}}
  if(spike&&i>spike.i){const d=spike.d;if(d*((d>0?L[i]:H[i])-spike.a)<0||i-spike.i>10)spike=null;
   else if(spike.pull&&d*(C[i]-(d>0?H[i-1]:L[i-1]))>0){put(0,i,d,spike.a-d*b);marks.push({i,d,t:'SP2L'});spike=null}
   else if(d*((d>0?L[i]:H[i])-(d>0?L[i-1]:H[i-1]))<0)spike.pull=true;else if(!spike.pull)spike.tip=d>0?H[i]:L[i]}
  const m=ma(9,i)-ma(21,i),m0=ma(9,i-1)-ma(21,i-1);if(m*m0<0)put(6,i,Math.sign(m),C[i]-Math.sign(m)*atr[i]*1.5);
  fvg=fvg.slice(-12);ob=ob.slice(-8)}
 return{sig,marks,zones:[...ob.filter(z=>!z.dead).slice(-2).map(z=>({...z,n:'OB'})),...fvg.filter(z=>!z.dead&&!z.hit).slice(-2).map(z=>({...z,n:'FVG'}))],sh,sl,trend}}
// آزمون گذشته: ورود در بسته شدن کندل، حد ضرر اول فرض می‌شود، کارمزد ۰٫۱۲٪
function test(k,s,rr){let n=0,w=0,R=0,busy=0;for(const key in s){const i=+key;if(i<busy)continue;const{side,stop}=s[i],e=k[i][4],risk=Math.abs(e-stop),tp=e+side*risk*rr;
  for(let j=i+1;j<k.length;j++){const lost=side>0?k[j][3]<=stop:k[j][2]>=stop,won=side>0?k[j][2]>=tp:k[j][3]<=tp;if(lost||won){const r=(lost?-1:rr)-FEE*e/risk;n++;R+=r;if(r>0)w++;busy=j+1;break}}}return{n,w,R}}

const card=el_('div','','c'),head=el_('b','🏦 اسمارت مانی و SP2L'),body=el_('div'),rrs=el_('select'),show=el_('button','نمایش روی چارت');
body.style.cssText='white-space:pre-line;line-height:2;font-size:12px';body.hidden=true;head.style.cssText='display:block;line-height:2';
['1','1.5','2','3'].forEach(v=>rrs.append(new Option('سود به ضرر '+v+' به ۱',v)));rrs.value=localStorage.rr||'1.5';
const open_=el_('button','باز و بسته کردن تحلیل');open_.onclick=()=>{body.hidden=rrs.hidden=show.hidden=!body.hidden;run()};rrs.hidden=show.hidden=true;
let on_=localStorage.smc==='1',zones=[],res=null,lastSig='';
card.append(head,open_,rrs,show,body);document.querySelectorAll('section')[0].append(card);
function run(){if(!data||data.k.length<100)return;const k=data.k.map(r=>r.map(Number)).slice(0,-1),r=scan(k),rr=+rrs.value,p=price(),lines=[],active=[];
 r.sig.forEach((s,x)=>{const t=test(k,s,rr),last=Object.keys(s).map(Number).pop();
  lines.push((t.n>=8&&t.R>0?'🟢 ':t.n<8?'⚪ ':'🔴 ')+NAMES[x]+': '+t.n+' معامله | برد '+(t.n?Math.round(t.w*100/t.n):0)+'% | '+t.R.toFixed(1)+'R');
  if(last>=k.length-3){const{side,stop}=s[last],e=k[last][4];if(side*(p-stop)>0)active.push({x,side,stop,e,good:t.n>=8&&t.R>0})}});
 res=r;const good=active.filter(a=>a.good);
 head.textContent='🏦 اسمارت مانی — '+(good.length?good[0].side>0?'🟢 ستاپ لانگ':'🔴 ستاپ شورت':'🟡 ستاپ تأییدشده‌ای نیست');
 const range=r.sh&&r.sl?(p>(r.sh.p+r.sl.p)/2?'گران (Premium)':'ارزان (Discount)'):'—';
 body.textContent='ساختار: '+(r.trend>0?'صعودی':r.trend<0?'نزولی':'نامشخص')+' | قیمت در ناحیهٔ '+range+'\n\nستاپ‌های تازه:\n'+(active.map(a=>(a.side>0?'🟢 ':'🔴 ')+NAMES[a.x]+' | ورود '+f(a.e)+' | SL '+f(a.stop)+' | TP '+f(a.e+a.side*Math.abs(a.e-a.stop)*rr)+(a.good?'':' (سابقهٔ ضعیف)')).join('\n')||'فعلاً ستاپی نیست')+
  '\n\nنتیجهٔ گذشتهٔ همین ارز (R = یک واحد ریسک، با کارمزد):\n'+lines.join('\n')+'\nنمونه کوچک است و سود آینده را تضمین نمی‌کند.';
 const key=data.symbol+data.tf+good.map(a=>a.x+':'+a.side);if(good.length&&key!==lastSig){toast('🏦 '+NAMES[good[0].x]+(good[0].side>0?' لانگ':' شورت'));lastSig=key}draw()}
function draw(){if(!main||!C||!res||!data)return;zones.forEach(l=>C.removePriceLine(l));zones=[];if(!on_)return;
 const tz=new Date().getTimezoneOffset()*60;
 res.zones.forEach(z=>[z.lo,z.hi].forEach(price_=>zones.push(C.createPriceLine({price:price_,color:z.d>0?'#00e5a8':'#ff4d6d',title:z.n,lineStyle:1,lineWidth:1}))));
 const mine=res.marks.slice(-10).map(m=>({time:+data.k[m.i][0]/1000-tz,position:m.d>0?'belowBar':'aboveBar',color:'#ffe066',shape:'circle',text:m.t}));
 C.setMarkers([...(C.markers?C.markers()||[]:[]).filter(m=>m.shape!=='circle'),...mine].sort((a,b)=>a.time-b.time))}
show.onclick=()=>{on_=!on_;localStorage.smc=on_?'1':'0';show.textContent=on_?'پنهان کردن از چارت':'نمایش روی چارت';on_?draw():render()};
if(on_)show.textContent='پنهان کردن از چارت';
rrs.onchange=()=>{localStorage.rr=rrs.value;run()};
const r0=render;render=(...a)=>{r0(...a);draw()};
setInterval(()=>{if(!document.hidden&&vis(0))run()},5000);
globalThis.smcTest=()=>{body.hidden=false;run();return head.textContent+' '+body.textContent};
})();
