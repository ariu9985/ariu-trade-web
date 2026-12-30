// تمام‌صفحهٔ چرخان و ابزارهای چارت
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const btn=(t,fn)=>{const b=el_('button',t);b.onclick=fn;return b};
const get=(k,d)=>JSON.parse(localStorage[k]||d),put=(k,v)=>localStorage[k]=JSON.stringify(v);
const box=$('box'),mark=el_('span'),style=el_('style',`#box.full{z-index:12;overflow:hidden}#box.full>#full{display:none}#fbar{display:none}#box.full #fbar{display:flex;gap:4px;overflow-x:auto;direction:ltr}
#fbar button,.tools button{flex:none;width:auto;padding:6px 11px;margin:2px;font-size:12px}.tools{display:flex;overflow-x:auto;gap:2px}#box.full .tools{flex:none}
#strip{white-space:nowrap;overflow-x:auto;direction:ltr;font-size:12px;padding:4px 0}#strip span{display:inline-block;margin-right:14px}`);
document.body.append(style);
// تمام‌صفحه: کارت شیشه‌ای مانع fixed است، پس جعبه به body منتقل می‌شود
function setFull(v){if(v===box.classList.contains('full'))return;if(v){box.parentNode.insertBefore(mark,box);document.body.append(box)}else mark.parentNode.insertBefore(box,mark);
 box.classList.toggle('full',v);app.fullscreen(v);setTimeout(()=>{render();side()},350)}
globalThis.exitFull=()=>setFull(false);$('full').onclick=()=>setFull(true);
const fbar=el_('div');fbar.id='fbar';fbar.append(btn('✖',()=>setFull(false)),...['1m','5m','15m','1h','4h','1d'].map((t,i)=>btn(t,()=>$('tfs').children[i].click())));box.prepend(fbar);
document.querySelector('nav').children[0].addEventListener('click',()=>setTimeout(render,50));

let type=localStorage.ctype||'candle',mode='',first=null,extra=null,lines=[],trends=[],bound=false,o={grid:1,vol:1,mark:1,scale:0,inv:0,...get('copt','{}')};
const COLORS=[['#00d4a0','#ff5c7a'],['#26a69a','#ef5350'],['#2962ff','#ff6d00'],['#e0e0e0','#616161'],['#ffd700','#8e24aa']];
const tz=()=>new Date().getTimezoneOffset()*60,bars=()=>data.k.map(r=>({time:r[0]/1000-tz(),open:+r[1],high:+r[2],low:+r[3],close:+r[4]}));
function apply(){if(!main||!data)return;if(!bound){bound=true;main.subscribeClick(click)}
 const b=bars(),[up,down]=COLORS[+localStorage.ccol||0];
 if(extra){main.removeSeries(extra);extra=null}
 const plain=type==='candle'||type==='heikin';C.applyOptions({visible:plain,upColor:up,downColor:down,wickUpColor:up,wickDownColor:down});
 if(type==='heikin'){let po=b[0].open,pc=b[0].close;C.setData(b.map(x=>{const c=(x.open+x.high+x.low+x.close)/4,op=(po+pc)/2;po=op;pc=c;return{time:x.time,open:op,close:c,high:Math.max(x.high,op,c),low:Math.min(x.low,op,c)}}))}
 if(!plain){const add={line:'addLineSeries',area:'addAreaSeries',bar:'addBarSeries'}[type];extra=main[add]({color:'#4cc9f0',lineColor:'#4cc9f0',upColor:up,downColor:down,priceLineVisible:false,priceFormat:C.options().priceFormat});extra.setData(type==='bar'?b:b.map(x=>({time:x.time,value:x.close})))}
 main.applyOptions({grid:{vertLines:{visible:!!o.grid},horzLines:{visible:!!o.grid}},watermark:{visible:!!o.mark,text:data.symbol+' '+data.tf,color:'#ffffff14',fontSize:36}});
 main.priceScale('right').applyOptions({mode:o.scale,invertScale:!!o.inv});if(series.vol)series.vol[1].applyOptions({visible:!!o.vol});
 drawings(b)}
function drawings(b){const d=get('dr_'+data.symbol,'{"h":[],"t":[]}'),times=new Set(b.map(x=>x.time));
 lines.forEach(l=>C.removePriceLine(l));lines=d.h.map(price=>C.createPriceLine({price,color:'#ff9f1c',title:'خط من',lineWidth:2,lineStyle:0}));
 trends.forEach(s=>main.removeSeries(s));trends=d.t.filter(t=>times.has(t[0])&&times.has(t[2])).map(t=>{const s=main.addLineSeries({color:'#ffe066',lineWidth:2,priceLineVisible:false,lastValueVisible:false,priceFormat:C.options().priceFormat});s.setData([{time:t[0],value:t[1]},{time:t[2],value:t[3]}]);return s})}
function click(e){if(!mode||!e.point||!e.time)return;const price_=+C.coordinateToPrice(e.point.y).toPrecision(7),key='dr_'+data.symbol,d=get(key,'{"h":[],"t":[]}');
 if(mode==='h'){d.h.push(price_);put(key,d);mode='';return apply()}
 if(!first){first=[e.time,price_];return toast('حالا نقطهٔ دوم را بزنید')}
 if(e.time===first[0])return toast('نقطهٔ دوم باید روی کندل دیگری باشد');
 const[a,z]=[first,[e.time,price_]].sort((x,y)=>x[0]-y[0]);
 if(mode==='t'){d.t.push([...a,...z]);put(key,d);apply()}else{const t=bars().map(x=>x.time);toast('تغییر '+((price_/first[1]-1)*100).toFixed(2)+'% | '+Math.abs(t.indexOf(e.time)-t.indexOf(first[0]))+' کندل | اختلاف '+(+(price_-first[1]).toPrecision(5)))}
 mode='';first=null}
const r0=render;render=(...a)=>{r0(...a);apply()};
const tool=(m,msg)=>()=>{mode=m;first=null;toast(msg)},flip=k=>()=>{o[k]=o[k]?0:1;put('copt',o);apply()};
const step=d=>{const f=favs(),i=f.indexOf($('sym').value),s=f[(i+d+f.length)%f.length];if(!s)return;if(![...$('sym').options].some(x=>x.value===s))fill(all);$('sym').value=s;refresh()};
const tools=el_('div','','tools'),kind=el_('select');kind.style.cssText='width:auto;flex:none;padding:6px';
[['candle','شمعی'],['heikin','هیکن آشی'],['line','خطی'],['area','ناحیه‌ای'],['bar','میله‌ای']].forEach(([v,t])=>kind.append(new Option(t,v)));kind.value=type;kind.onchange=()=>{type=localStorage.ctype=kind.value;render()};
tools.append(kind,btn('➖ خط افقی',tool('h','روی قیمت دلخواه بزنید')),btn('📈 خط روند',tool('t','نقطهٔ اول را بزنید')),btn('📏 اندازه‌گیری',tool('m','نقطهٔ اول را بزنید')),
 btn('🗑 پاک کردن خط‌ها',()=>{if(data){delete localStorage['dr_'+data.symbol];apply()}}),btn('▦ شبکه',flip('grid')),btn('📊 حجم',flip('vol')),btn('🔤 نام پس‌زمینه',flip('mark')),
 btn('% مقیاس درصدی',()=>{o.scale=o.scale===2?0:2;put('copt',o);apply()}),btn('🙃 وارونه',flip('inv')),btn('🎨 رنگ شمع',()=>{localStorage.ccol=((+localStorage.ccol||0)+1)%COLORS.length;apply()}),
 btn('◀ ارز قبل',()=>step(-1)),btn('ارز بعد ▶',()=>step(1)),btn('↺ تنظیم دوباره',()=>{fresh=1;render()}));
box.insertBefore(tools,$('wrap'));
// نوار قیمت زندهٔ علاقه‌مندی‌ها
const strip=el_('div');strip.id='strip';$('price').parentNode.prepend(strip);
setInterval(()=>{if(document.hidden||!vis(0)||!all.length)return;const f=favs();app.quotes(JSON.stringify(f));
 strip.replaceChildren(...f.map(s=>{const x=el_('span',s.split(/-|USDT/)[0]+' '+(px[s]||'…'));x.onclick=()=>{fill(all);$('sym').value=s;refresh()};return x}))},5000);
globalThis.chartTest=()=>{for(const t of['candle','heikin','line','area','bar']){type=t;apply()}setFull(true);setFull(false);step(1)};
})();
