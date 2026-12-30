// ظاهر تازه و داشبورد بالای صفحه
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const css=el_('style',`
body::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;animation:glow 9s ease-in-out infinite alternate;
 background:radial-gradient(420px 300px at 12% 8%,var(--x,#4f46e5),transparent 70%),radial-gradient(380px 320px at 92% 38%,var(--y,#0ea5e9),transparent 70%),radial-gradient(420px 340px at 30% 96%,#19f0c055,transparent 70%);opacity:.28}
@keyframes glow{to{opacity:.45}}
.c{position:relative;border-radius:24px;border:1px solid #ffffff1c;background:linear-gradient(160deg,#ffffff17,#ffffff05 60%,#ffffff0a);box-shadow:0 14px 34px #0007,inset 0 1px 0 #ffffff24}
.c::after{content:'';position:absolute;top:0;left:18%;right:18%;height:1px;background:linear-gradient(90deg,transparent,var(--y,#0ea5e9),transparent)}
section.on>*{animation:rise .35s ease both}section.on>*:nth-child(2){animation-delay:.05s}section.on>*:nth-child(3){animation-delay:.1s}section.on>*:nth-child(n+4){animation-delay:.14s}
@keyframes rise{from{opacity:0;translate:0 14px}}
button{border-radius:16px;font-weight:600;letter-spacing:.2px}button.go,button.sel{box-shadow:0 6px 20px -4px var(--x,#4f46e5),inset 0 1px 0 #ffffff55}
button.stop{box-shadow:0 6px 20px -4px #ff4d6d}input,select,textarea{background:#0000003d;border:1px solid #ffffff22}
.row{border-bottom:1px solid #ffffff12}.c>b:first-child{display:inline-block;font-size:15px;margin-bottom:6px}
#price{font-size:40px;background:linear-gradient(90deg,#fff,#9be7ff,#19f0c0);-webkit-background-clip:text;color:transparent;text-shadow:none}
#hero{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
#hero button{margin:0;padding:10px 4px;line-height:1.7;background:linear-gradient(160deg,#ffffff1f,#ffffff08);border:1px solid #ffffff22}
#hero small{display:block;opacity:.65;font-size:10px}#hero b{font-size:15px}
::-webkit-scrollbar{display:none}`);
document.body.append(css);
const hero=el_('div');hero.id='hero';
const tile=(label)=>{const b=el_('button'),v=el_('b','—');b.append(el_('small',label),v);b.onclick=()=>document.querySelector('nav').children[1].click();hero.append(b);return v};
const bot=tile('🤖 ربات'),money=tile('💰 حساب آزمایشی'),open_=tile('📡 معاملهٔ باز');
document.querySelector('header').after(hero);
function update(){const s=JSON.parse(app.status()),d=JSON.parse(app.demo());
 bot.textContent=s.running?'روشن 🟢':'خاموش ⚪';const g=d.bal-d.start;money.textContent='$'+d.bal.toFixed(2);money.style.color=g<0?'#ff7a93':g>0?'#19f0c0':'';
 open_.textContent=s.running?(s.pos||[]).length:'۰'}
setInterval(()=>{if(!document.hidden)update()},3000);update();
globalThis.uiTest=update;
})();
