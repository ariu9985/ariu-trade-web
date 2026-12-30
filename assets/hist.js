// تاریخچهٔ پیشرفته: فلش جزئیات، فیلتر سود و ضرر، آمار و گزارش امروز
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const host=document.querySelectorAll('section')[4];
const stats=el_('div','','c'),txt=el_('div'),filter=el_('select'),share=el_('button','📤 اشتراک گزارش امروز');txt.style.cssText='white-space:pre-line;line-height:2';
[['all','همهٔ رویدادها'],['win','فقط سودها'],['loss','فقط ضررها']].forEach(([v,t])=>filter.append(new Option(t,v)));filter.value='all';
stats.append(el_('b','📊 آمار پیشرفتهٔ ربات'),txt,filter,share);host.prepend(stats);
const pnl=t=>{if(!t.includes('خروج'))return null;const x=parseFloat(t.split('|').pop());return isNaN(x)?null:x};
const all_=()=>JSON.parse(app.history());
function summary(list){const a=list.map(pnl).filter(x=>x!==null);if(!a.length)return'هنوز معامله‌ای بسته نشده است';
 const w=a.filter(x=>x>0),l=a.filter(x=>x<=0),sum=v=>v.reduce((p,q)=>p+q,0);let run=0,worst=0;for(const x of a){run=x<=0?run+1:0;worst=Math.max(worst,run)}
 return'معاملات '+a.length+' | برد '+Math.round(w.length*100/a.length)+'%\nمیانگین سود '+(sum(w)/(w.length||1)).toFixed(2)+'% | میانگین ضرر '+(sum(l)/(l.length||1)).toFixed(2)+'%\nضریب سود '+(sum(l)?(sum(w)/-sum(l)).toFixed(2):'—')+' | بیشترین ضرر پیاپی '+worst+'\nجمع حرکت قیمت '+sum(a).toFixed(2)+'% (بدون اهرم و کارمزد)'}
const open_=new Set();
function row(t){const w=el_('div'),x=pnl(t),parts=t.split(' | '),head=el_('div','','row'),d=el_('div',parts.join('\n'),'c');d.style.cssText='white-space:pre-line;line-height:2;font-size:12px';d.hidden=!open_.has(t);
 const title=el_('span',parts[0]),v=el_('b',x===null?'':(x>0?'+':'')+x.toFixed(2)+'%');v.style.color=x>0?'#00e5a8':'#ff5c7a';const arrow=el_('span',d.hidden?'◀':'▼');head.append(arrow,title,v);
 head.onclick=()=>{open_.has(t)?open_.delete(t):open_.add(t);d.hidden=!open_.has(t);arrow.textContent=d.hidden?'◀':'▼'};w.append(head,d);return w}
history_=()=>{const list=all_(),f=filter.value,shown=list.filter(t=>f==='all'||(pnl(t)!==null&&(f==='win')===(pnl(t)>0)));
 txt.textContent=summary(list);$('hist').replaceChildren(...(shown.length?shown.map(row):[el_('div','موردی نیست','row')]))};
filter.onchange=()=>history_();
share.onclick=()=>{const n=new Date(),day=String(n.getMonth()+1).padStart(2,'0')+'/'+String(n.getDate()).padStart(2,'0'),today=all_().filter(t=>t.startsWith(day));
 app.share('گزارش امروز Ariu Trade\n'+summary(today)+'\nشامل معاملات آزمایشی و واقعی؛ توصیهٔ مالی نیست.')};
globalThis.histTest=()=>{history_();share.onclick()};
})();
