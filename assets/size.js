// مبلغ و اهرم ربات، همراه با اثر واقعی آن‌ها
(()=>{
const el_=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const card=el_('div','','c'),amount=el_('input'),lev=el_('input'),out=el_('div');out.style.cssText='white-space:pre-line;line-height:2.1';
amount.type=lev.type='number';amount.value=$('usdt').value;lev.value=$('lev').value;
function show(){const fut=!!$('mk').value,c=conf(),l=fut?+lev.value||1:1,n=+amount.value*l,win=n*(c.tp/100-.002),loss=n*(c.sl/100+.002);
 lev.disabled=!fut;if(!(n>0)){out.textContent='مبلغ را وارد کنید';return}
 out.textContent=(fut?'':'اهرم فقط در فیوچرز است؛ بازار را «فیوچرز» کنید.\n')+'حجم هر معامله: '+n.toFixed(2)+'$\n🟢 اگر به حد سود '+c.tp+'% برسد: حدود +'+win.toFixed(2)+'$\n🔴 اگر به حد ضرر '+c.sl+'% برسد: حدود −'+loss.toFixed(2)+'$\nبرای ضرر نکردن باید بیشتر از '+Math.round(loss*100/(win+loss))+'% معامله‌ها برنده باشند.'+
  (fut&&l*c.sl>50?'\n⛔ این اهرم با این حد ضرر بیش از حد است و ربات سفارش ثبت نمی‌کند.':fut&&l>10?'\n⚠️ اهرم بالا: چند ضرر پیاپی می‌تواند بیشتر پول را ببرد.':'')}
const save=()=>{$('usdt').value=localStorage.usdt=amount.value;$('lev').value=localStorage.lev=lev.value;show()};
amount.oninput=lev.oninput=save;
card.append(el_('b','💵 مبلغ هر معامله (مارجین، دلار)'),amount,el_('b','⚡ اهرم ربات (۱ تا ۲۵)'),lev,out,el_('small','بعد از تغییر، ربات را خاموش و روشن کنید.'));
document.querySelectorAll('section')[1].prepend(card);
const sm=el_('label','🧠 فیلتر هوشمند: فقط ارزی که گذشته‌اش سودده بوده','row'),sc=el_('input');sc.type='checkbox';sc.style.width='22px';sc.checked=app.smartFilter();sc.onchange=()=>app.setSmartFilter(sc.checked);sm.append(sc);card.prepend(sm);
setInterval(()=>{if(document.hidden||!vis(1))return;const a=document.activeElement;if(a!==amount)amount.value=$('usdt').value;if(a!==lev)lev.value=$('lev').value;show()},2000);
show();globalThis.sizeTest=()=>{amount.value=2;lev.value=10;$('mk').value='1';save();return out.textContent};
})();
