// سطح سخت‌گیری ورود: تنظیمی که ربات واقعاً از آن پیروی می‌کند
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const REQ=1<<5|1<<10|1<<13;
const LV=[['🛡️ تأیید سخت',{th:80,req:REQ,flt:3,fresh:true,cool:4}],['⚖️ متعادل',{th:70,req:0,flt:1,fresh:true,cool:1}],['🔥 پرریسک',{th:60,req:0,flt:0,fresh:false,cool:0}]];
const card=el_('div','','c'),btns=el_('div','','pre'),info=el_('div'),fresh=el_('input'),cool=el_('input'),why=el_('div');info.style.cssText=why.style.cssText='white-space:pre-line;line-height:2;font-size:13px';
const field=(t,i)=>{const r=el_('label',t,'row');i.style.width=i===fresh?'22px':'80px';r.append(i);return r};fresh.type='checkbox';cool.type='number';
function save(){app.setStrict(fresh.checked,+cool.value||0,50);refresh();show()}
function apply(i){const v=LV[i][1];if(v.req)app.setMask(app.mask()|v.req);app.setFilters(v.flt);app.setStrict(v.fresh,v.cool,50);localStorage.level=i;set({th:v.th,req:v.req});toast(LV[i][0]+' فعال شد')}
function show(){const s=JSON.parse(app.strict()),c=conf(),flt=app.filters();fresh.checked=s.fresh;cool.value=s.cool;
 const m=LV.findIndex(([,v])=>v.th===c.th&&v.req===c.req&&v.flt===flt&&v.fresh===s.fresh&&v.cool===s.cool);
 [...btns.children].forEach((b,i)=>b.className=i===m?'sel':'');
 info.textContent='سطح فعلی: '+(m<0?'سفارشی':LV[m][0])+'\nورود فقط با موافقت '+c.th+'% استراتژی‌ها'+(c.req?' + استراتژی‌های الزامی':'')+(flt&1?' + هم‌جهت با روند بلند':'')+(flt&2?' + بازار غیررنج':'')+(s.fresh?' + سیگنال تازه':'');
 check()}
// چرا روی ارز فعلی معامله باز می‌شود یا نمی‌شود
function check(){if(!data||data.pct<0){why.textContent='';return}const c=conf(),m=app.mask(),flt=app.filters(),up=data.pct>=50,need=up?data.pct>=c.th:data.pct<=100-c.th;
 const bad=names.filter((n,i)=>c.req>>i&1&&m>>i&1&&data.now[i]!==up),C=data.k.map(r=>+r[4]).slice(0,-1),e=C.reduce((a,v)=>a+(v-a)*2/201,C[0]),p=C.at(-1),path=C.slice(-30).reduce((a,v,i)=>a+Math.abs(v-C[C.length-31+i]),0)||1;
 const rows=[['قدرت '+(up?'خرید ':'فروش ')+(up?data.pct:100-data.pct)+'% از '+c.th+'%',need]];
 if(c.req)rows.push(['استراتژی‌های الزامی'+(bad.length?' (مخالف: '+bad.join('، ')+')':''),!bad.length]);
 if(flt&1)rows.push(['هم‌جهت با روند بلند',up?p>e:p<e]);if(flt&2)rows.push(['بازار رنج نیست',Math.abs(p-C.at(-31))/path>=.25]);
 why.textContent=data.symbol+' '+data.tf+' — وضعیت شرط‌ها:\n'+rows.map(([t,ok])=>(ok?'✅ ':'❌ ')+t).join('\n')+'\n'+(rows.every(x=>x[1])?(JSON.parse(app.strict()).fresh?'شرط‌ها برقرارند؛ ربات فقط اگر تازه برقرار شده باشند وارد می‌شود':'شرط‌های ورود برقرارند'):'ربات وارد نمی‌شود')+(!up&&!$('mk').value?'\n(در اسپات فروش استقراضی نیست)':'')}
LV.forEach(([t],i)=>{const b=el_('button',t);b.onclick=()=>apply(i);btns.append(b)});
fresh.onchange=cool.onchange=save;
card.append(el_('b','🎚️ سخت‌گیری ورود ربات'),btns,info,field('فقط سیگنال تازه',fresh),field('استراحت هر ارز بعد از بستن (ساعت)',cool),why,el_('small','تنظیم تازه بعد از خاموش و روشن کردن ربات کامل اعمال می‌شود.'));
document.querySelectorAll('section')[2].prepend(card);
// دکمه‌های قدیمی هم همین سطح‌ها را اعمال کنند
$('vip').onclick=()=>apply(0);[...($('pre').children||[])].forEach((b,i)=>b.onclick=()=>apply(i));
setInterval(()=>{if(!document.hidden&&vis(2)&&!/INPUT/.test(document.activeElement&&document.activeElement.tagName))show()},4000);
show();globalThis.strictTest=()=>{apply(0);show();return why.textContent+info.textContent};
})();
