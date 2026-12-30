// صدای معامله، کشیدن بین تب‌ها، اشتراک معامله‌های باز و تم خودکار
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const check=(text,key,fn)=>{const r=el_('label',text,'row'),c=el_('input');c.type='checkbox';c.style.width='22px';c.checked=localStorage[key]==='1';c.onchange=()=>{localStorage[key]=c.checked?'1':'0';fn&&fn()};r.append(c);return r};
const beep=up=>{try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=up?880:330;g.gain.value=.2;o.connect(g);g.connect(a.destination);o.start();setTimeout(()=>{o.stop();a.close()},350)}catch(e){}};
// ۱) صدا هنگام باز و بسته شدن معامله (وقتی اپ باز است)
let known=null;
setInterval(()=>{const s=JSON.parse(app.status());if(!s.running){known=null;return}const now=(s.pos||[]).map(x=>x.s);
 if(known&&localStorage.sound==='1'){if(now.some(x=>!known.includes(x)))beep(true);else if(known.some(x=>!now.includes(x)))beep(false)}known=now},4000);
// ۲) کشیدن افقی برای رفتن به تب کناری (بیرون از چارت)
let from=null;
document.addEventListener('touchstart',e=>{const t=e.target;from=localStorage.swipe==='1'&&e.touches.length===1&&!t.closest('#box,nav,input,select,textarea,#bar,.tools,#strip,#help,#lab,#lock')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!from)return;const x=e.changedTouches[0].clientX-from[0],y=e.changedTouches[0].clientY-from[1];from=null;if(Math.abs(x)<110||Math.abs(y)>60)return;
 const tabs=[...document.querySelector('nav').children].filter(b=>b.style.display!=='none').sort((a,b)=>(+a.style.order||0)-(+b.style.order||0)),i=tabs.findIndex(b=>b.className==='sel'),next=tabs[i+(x>0?1:-1)];
 if(next){next.click();next.scrollIntoView({inline:'center',block:'nearest'});scrollTo(0,0)}},{passive:true});
// ۳) تم روشن‌تر در روز و مشکی در شب
function autoTheme(){if(localStorage.autotheme!=='1')return;const h=new Date().getHours(),b=$('themes').children[h>=7&&h<19?0:6];if(b)b.click()}
const card=el_('div','','c');card.append(el_('b','⚙️ راحتی'),check('🔊 صدای باز و بسته شدن معامله','sound',()=>localStorage.sound==='1'&&beep(true)),check('👆 کشیدن بین تب‌ها','swipe'),check('🌗 تم خودکار شب و روز','autotheme',autoTheme));
document.querySelectorAll('section')[5].prepend(card);
// ۴) اشتراک معامله‌های باز
const share=el_('button','📤 اشتراک معامله‌های باز ربات');
share.onclick=()=>{const p=JSON.parse(app.status()).pos||[];if(!p.length)return toast('معاملهٔ بازی نیست');
 app.share(p.map(x=>x.s+(x.dir>0?' لانگ':' شورت')+' | ورود '+(+x.e.toPrecision(6))+' | '+(x.dir*(x.p/x.e-1)*100).toFixed(2)+'%').join('\n')+'\nتوصیهٔ مالی نیست.')};
document.querySelectorAll('section')[1].append(share);
setInterval(autoTheme,6e5);autoTheme();
})();
