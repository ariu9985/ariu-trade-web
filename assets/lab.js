// آزمایشگاه: ۲۰ ابزار تحلیلی روی کندل‌های چارت (توصیهٔ مالی نیست)
(()=>{
const f=x=>Number.isFinite(x)?+x.toPrecision(6):'—',pc=x=>(x*100).toFixed(2)+'%';
const sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>sum(a)/(a.length||1),sd=a=>{const m=avg(a);return Math.sqrt(avg(a.map(v=>(v-m)**2)))};
const hi=a=>Math.max(...a),lo=a=>Math.min(...a);
const ret=c=>c.slice(1).map((v,i)=>v/c[i]-1);
const atr=(d,n)=>avg(d.k.slice(-n).map((r,i)=>{const p=d.C[d.C.length-n+i-1];return Math.max(r[2]-r[3],Math.abs(r[2]-p),Math.abs(r[3]-p))}));
const reg=y=>{const n=y.length,mx=(n-1)/2,my=avg(y);let a=0,b=0;y.forEach((v,i)=>{a+=(i-mx)*(v-my);b+=(i-mx)**2});const s=a/b,res=y.map((v,i)=>v-(my+s*(i-mx)));return{s,end:my+s*mx,sd:sd(res),r2:1-sum(res.map(x=>x*x))/(sum(y.map(v=>(v-my)**2))||1)}};
const swings=d=>{const H=[],L=[];for(let i=5;i<d.k.length-5;i++){if(d.H[i]===hi(d.H.slice(i-5,i+6)))H.push(d.H[i]);if(d.L[i]===lo(d.L.slice(i-5,i+6)))L.push(d.L[i])}return{H,L}};
const corr=(a,b)=>{const x=avg(a),y=avg(b);return sum(a.map((v,i)=>(v-x)*(b[i]-y)))/((sd(a)*sd(b)*a.length)||1)};

const T=[
['🧭','رژیم بازار',d=>{const c=d.C.slice(-50),e=Math.abs(c[49]-c[0])/(sum(ret(c).map((r,i)=>Math.abs(c[i+1]-c[i])))||1);return(e>.4?'روندی قوی':e>.2?'روند ضعیف':'رنج و بی‌جهت')+' | کارایی حرکت '+pc(e)}],
['📐','قدرت روند',d=>{const g=reg(d.C.slice(-100));return(g.s>0?'شیب صعودی':'شیب نزولی')+' '+pc(g.s/d.p)+' در هر کندل | نظم روند '+pc(g.r2)}],
['🛤️','کانال رگرسیون',d=>{const g=reg(d.C.slice(-100));return'سقف '+f(g.end+2*g.sd)+' | وسط '+f(g.end)+' | کف '+f(g.end-2*g.sd)}],
['🎯','کشیدگی قیمت',d=>{const c=d.C.slice(-50),z=(d.p-avg(c))/(sd(c)||1);return'Z = '+z.toFixed(2)+(Math.abs(z)>2?' | خیلی دور از میانگین':' | محدودهٔ معمول')}],
['🛡️','ارزش در خطر',d=>{const r=ret(d.C).sort((a,b)=>a-b),v=r[Math.floor(r.length*.05)];return'در ۹۵٪ کندل‌های گذشته ریزش بیشتر از '+pc(-v)+' نبوده است'}],
['🕳️','بزرگ‌ترین ریزش',d=>{let p=0,m=0;for(const c of d.C){p=Math.max(p,c);m=Math.max(m,1-c/p)}return'بیشترین افت از سقف در این بازه: '+pc(m)}],
['🧬','الگوهای مشابه گذشته',d=>{const now=ret(d.C.slice(-21)),a=[];for(let i=0;i<d.C.length-52;i++)a.push({c:corr(now,ret(d.C.slice(i,i+21))),n:d.C[i+30]/d.C[i+20]-1});const t=a.sort((x,y)=>y.c-x.c).slice(0,10);return'۱۰ نمونهٔ شبیه: بعد از ۱۰ کندل '+t.filter(x=>x.n>0).length+' بار بالا رفته | میانگین '+pc(avg(t.map(x=>x.n)))+' (نمونه کم است)'}],
['🏁','هدف یا حد ضرر؟',d=>{const c=conf();let w=0,l=0;for(let i=0;i<d.C.length-1;i++)for(let j=i+1;j<d.C.length;j++){if(d.L[j]<=d.C[i]*(1-c.sl/100)){l++;break}if(d.H[j]>=d.C[i]*(1+c.tp/100)){w++;break}}return w+l?'خرید در کندل‌های گذشته: در '+pc(w/(w+l))+' موارد اول به حد سود '+c.tp+'% رسیده، نه ضرر '+c.sl+'%':'داده کافی نیست'}],
['🕯️','هیکن آشی',d=>{let o=d.O[0],run=0;d.k.forEach(r=>{const c=(r[1]+r[2]+r[3]+r[4])/4,up=c>=o?1:-1;run=run*up>0?run+up:up;o=(o+c)/2});return Math.abs(run)+' کندل پیاپی '+(run>0?'صعودی':'نزولی')}],
['🧱','آجرهای رنکو',d=>{const s=atr(d,14);let base=d.C[0],run=0;for(const c of d.C)while(Math.abs(c-base)>=s){const u=c>base?1:-1;base+=u*s;run=run*u>0?run+u:u}return Math.abs(run)+' آجر '+(run>0?'سبز':'قرمز')+' | اندازهٔ آجر '+f(s)}],
['⚡','شکاف ارزش (FVG)',d=>{const g=[];for(let i=d.k.length-2;i>1&&g.length<3;i--){const up=d.L[i]>d.H[i-2],a=up?d.H[i-2]:d.H[i],b=up?d.L[i]:d.L[i-2];if(a<b&&!d.k.slice(i+1).some(r=>up?r[3]<=a:r[2]>=b))g.push((up?'🟢 ':'🔴 ')+f(a)+' تا '+f(b))}return g.join(' | ')||'شکاف پرنشده‌ای نیست'}],
['🪞','سقف و کف دوقلو',d=>{const{H,L}=swings(d),s=atr(d,14)*.3,tw=a=>{for(let i=a.length-1;i>0;i--)if(Math.abs(a[i]-a[i-1])<s)return f(a[i])};return'سقف دوقلو: '+(tw(H)||'—')+' | کف دوقلو: '+(tw(L)||'—')}],
['🗜️','فشردگی نوسان',d=>{const c=d.C.slice(-20);return 2*sd(c)<1.5*atr(d,20)?'🔥 بازار فشرده است؛ احتمال حرکت تند (جهت نامعلوم)':'فشردگی دیده نمی‌شود'}],
['🕯','خروج شاندلیه',d=>'حد خروج لانگ '+f(hi(d.H.slice(-22))-3*atr(d,22))+' | شورت '+f(lo(d.L.slice(-22))+3*atr(d,22))],
['⚓','VWAP لنگرشده',d=>{const i=d.L.indexOf(lo(d.L));let a=0,b=0;d.k.slice(i).forEach(r=>{a+=(r[2]+r[3]+r[4])/3*r[5];b+=r[5]});return'از کف بازه: '+f(a/b)+' | قیمت '+(d.p>a/b?'بالاتر':'پایین‌تر')+' است'}],
['📅','روزهای هفته',d=>{const o={};d.k.forEach(r=>{const n=new Date(r[0]).toLocaleDateString('fa-IR',{weekday:'long'});(o[n]=o[n]||[]).push(r[4]/r[1]-1)});return Object.keys(o).length<5?'تایم‌فریم 4h یا 1d را انتخاب کنید':Object.entries(o).map(([n,a])=>n+' '+pc(avg(a))).join(' | ')}],
['🏗️','ساختار بازار',d=>{const{H,L}=swings(d);if(H.length<2||L.length<2)return'داده کافی نیست';const h=H.at(-1)>H.at(-2),l=L.at(-1)>L.at(-2);return h&&l?'سقف و کف بالاتر (صعودی)':!h&&!l?'سقف و کف پایین‌تر (نزولی)':'ساختار مختلط'}],
['🌧️','زنجیرهٔ ضرر محتمل',d=>{const q=data.trades?1-data.wins/data.trades:0;return q>0&&q<1?'با این نرخ برد، در ۱۰۰ معامله حدود '+Math.round(Math.log(100*(1-q))/-Math.log(q))+' ضرر پیاپی عادی است':'آزمون گذشته نمونهٔ کافی ندارد'}],
['🚀','شتاب قیمت',d=>{const n=d.C.length,a=d.p/d.C[n-11]-1,b=d.C[n-11]/d.C[n-21]-1;return'۱۰ کندل اخیر '+pc(a)+' | قبل از آن '+pc(b)+' | '+(Math.abs(a)>Math.abs(b)?'حرکت تندتر شده':'حرکت کندتر شده')}],
['📋','گزارش کامل و اشتراک',d=>{const t=[0,1,3,4,16].map(i=>T[i][1]+': '+T[i][2](d)).join('\n'),all=data.symbol+' '+data.tf+'\n'+t+'\nتوصیهٔ مالی نیست.';app.share(all);return all}]];
globalThis.LAB=T;

const read=()=>{const k=data.k.map(r=>r.map(Number)),col=i=>k.map(r=>r[i]);return{k,O:col(1),H:col(2),L:col(3),C:col(4),p:k[k.length-1][4]}};
const node=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const st_=node('style',`#lab{position:fixed;inset:0;z-index:16;overflow-y:auto;padding:14px;display:none;background:radial-gradient(circle at 20% 0,var(--y,#0ea5e9),var(--b,#070a16) 40%) var(--b,#070a16)}
#labfab{position:fixed;left:14px;bottom:172px;z-index:8;width:52px;height:52px;border-radius:50%;padding:0;font-size:24px;background:linear-gradient(135deg,#ffc857,#ff4d6d);box-shadow:0 0 22px #ffc85799}
#lab .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#lab .g button{min-height:86px;font-size:12px;white-space:pre-line;line-height:2}#labout{position:sticky;top:0;white-space:pre-line;line-height:2;background:#0d1330f2;min-height:60px}`);
const lab=node('div');lab.id='lab';const out=node('div','یک ابزار را انتخاب کنید.','c');out.id='labout';
const grid=node('div','','g'),x=node('button','✖ بستن');x.onclick=()=>lab.style.display='none';
T.forEach(([icon,name,fn])=>{const b=node('button',icon+'\n'+name);b.onclick=()=>{if(!data||data.k.length<100){out.textContent='هنوز دادهٔ کافی نرسیده؛ اول چارت را باز کنید.';return}
 try{out.textContent=name+' — '+data.symbol+' '+data.tf+'\n'+fn(read())}catch(e){out.textContent='خطا: '+e.message}};grid.append(b)});
lab.append(node('h2','⚡ آزمایشگاه'),x,out,grid,node('small','این‌ها آمار گذشته‌اند، نه پیش‌بینی قیمت.'));
const fab=node('button','⚡');fab.id='labfab';fab.onclick=()=>lab.style.display='block';
document.body.append(st_,lab,fab);
})();
