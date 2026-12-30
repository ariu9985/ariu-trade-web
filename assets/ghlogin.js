// ورود با GitHub
(()=>{
const CLIENT_ID='Ov23liQsyvPKtkK8cgt6'; // Client ID عمومی است و می‌تواند اینجا قرار بگیرد
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
let linking=false;const boxes=[];
function panel(label,link){const w=el_('div'),id=el_('input'),b=el_('button',label,'go'),msg=el_('div');id.placeholder='Client ID گیت‌هاب';id.dir='ltr';id.value=CLIENT_ID||localStorage.ghid||'';id.hidden=!!CLIENT_ID;msg.style.cssText='white-space:pre-line;line-height:2';
 b.onclick=()=>{const v=id.value.trim();if(!v){msg.textContent='Client ID را وارد کنید';return}localStorage.ghid=v;linking=link;msg.textContent='در حال اتصال به GitHub…';app.ghStart(v,link)};
 w.append(id,b,msg);boxes.push(msg);return w}
const say=t=>boxes.forEach(m=>m.textContent=t);
globalThis.onGhCode=c=>say('کد شما: '+c+'\nکد کپی شد. در صفحهٔ GitHub آن را بچسبانید، تأیید کنید و به اپ برگردید.');
globalThis.onGhErr=m=>say(m);
globalThis.onGh=u=>{say('✅ وارد شدید: '+u);if(!linking){localStorage.in=1;$('lock').style.display='none'}toast('خوش آمدید '+u)};
$('lock').append(panel('🐙 ورود با GitHub',false));
const card=el_('div','','c');card.append(el_('b','🐙 حساب GitHub'+(app.ghOwner()?': '+app.ghOwner():'')),panel('اتصال حساب GitHub',true));
document.querySelectorAll('section')[5].prepend(card);
$('lock').style.overflowY='auto';$('lock').style.paddingTop='12vh';
})();
