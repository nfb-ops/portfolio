// Прототип экрана оплаты Тейки: состояние, расчёт, отрисовка
// язык: ?lang=ru|en, по умолчанию ru; на лету — postMessage {type:'lang',lang}
let LANG = new URLSearchParams(location.search).get('lang')==='en' ? 'en' : 'ru';
const t = (ru,en) => LANG==='en' ? en : ru;
// английские версии статичных строк разметки (ключ — русская строка из index.html)
const EN = {
  'Оплата Тейки':'Teyca Billing','Свернуть всё':'Collapse all','Меню':'Menu',
  'Приглашайте друзей':'Invite friends','и получайте скидку':'and get a discount',
  'Тариф':'Plan','Оплата':'Billing','Документы':'Documents','База знаний':'Help center','К':'K','Камиль':'Kamil','Администратор':'Admin',
  'Оплачивайте текущий тариф для продления доступа к сервису, пополняйте баланс для звонков и SMS с кодами подтверждения номера телефона, а также подключайте дополнительные услуги для настройки и поддержки вашей программы лояльности.':'Pay for your plan to keep access to the service, top up the balance for calls and SMS with phone verification codes, and add services to set up and support your loyalty program.',
  'Оплата текущего тарифа для продления подписки на сервис':'Pay for your current plan to extend your subscription',
  'Оплатить помесячно':'Billing period','Ввести сумму':'Enter amount','Есть промокод?':'Have a promo code?','Отмена':'Cancel',
  'Ввести промокод':'Promo code','Например: Promo2145':'E.g. Promo2145','Применить':'Apply','Тариф «Профессионал»':'Professional plan',
  'Оферта на оказание услуг':'Service agreement','Тарифная сетка':'Pricing','Остаток на балансе':'Balance','Итого за тариф':'Plan total',
  'Способ оплаты тарифа':'Plan payment method','Счёт':'Invoice','Карта':'Card',
  'Сервисные сообщения и звонки':'Service messages and calls','Оплата отправки кодов подтверждения номера телефона и списания бонусов':'Verification codes for phone numbers and bonus redemption',
  'Звонок':'Call','1,8 ₽':'1.8 ₽','на номера РФ':'to Russian numbers','Тарифы на звонки за рубеж':'International call rates',
  'Подробнее':'Learn more','Стоимость 1 кода подтверждения через Telegram Gateway':'Price of 1 verification code via Telegram Gateway',
  'Сумма пополнения':'Top-up amount','Итого за сервисные сообщения и звонки':'Messages and calls total','Способ оплаты сообщений':'Messages payment method',
  'Дополнительные пакеты и услуги':'Add-ons and services','Начните вводить наименование услуги':'Start typing a service name','Услуга':'Service',
  'Итого за дополнительные услуги':'Add-ons total','Оплатить по карте':'Pay by card','Оплатить по счёту':'Pay by invoice',
  'При оплате заказа банковской картой, обработка платежа (включая ввод номера карты) происходит на защищенной странице процессинговой системы, которая прошла международную сертификацию. Это значит, что Ваши конфиденциальные данные (реквизиты карты, регистрационные данные и др.) не поступают в интернет-магазин, их обработка полностью защищена и никто, в том числе наш сервис, не может получить персональные и банковские данные клиента. При работе с карточными данными применяется стандарт защиты информации, разработанный международными платёжными системами Visa и MasterCard — Payment Card Industry Data Security Standard (PCI DSS), что обеспечивает безопасную обработку реквизитов Банковской карты Держателя. Применяемая технология передачи данных гарантирует безопасность по сделкам с Банковскими картами путем использования протоколов TLS (Transport Layer Security), Verified by Visa, Secure Code, MIR Accept и закрытых банковских сетей, имеющих высшую степень защиты. В случае возврата, денежные средства возвращаются на ту же карту, с которой производилась оплата.':'When you pay by bank card, the payment (including card number entry) is processed on a secure page of an internationally certified processing system. Your confidential data (card details, account data and so on) never reaches the merchant: it is fully protected, and no one, including our service, can access your personal or banking details. Card data is handled under the Payment Card Industry Data Security Standard (PCI DSS), developed by the Visa and MasterCard payment systems, which keeps the cardholder’s details safe. Card transactions are secured with TLS (Transport Layer Security), Verified by Visa, Secure Code, MIR Accept and closed banking networks with the highest level of protection. Refunds go back to the card used for the payment.',
  'Демо-состояния':'Demo states','Демо-состояния прототипа':'Prototype demo states','Баланс тарифа':'Plan balance','2 450 ₽':'2,450 ₽','40 000 ₽':'40,000 ₽',
  'привязана':'saved','нет':'none','Автосписание':'Auto-charge','прошло':'passed','не прошло':'failed','Автопополнение':'Auto top-up','работает':'on','ошибка':'error','лимит':'limit',
  'Отключить':'Turn off'
};
// собираем статичные тексты и атрибуты до того, как скрипт что-то дорисует
const STATIC = [];
(function(){
  const add=(ru,set)=>{ const k=ru.trim(); if(Object.prototype.hasOwnProperty.call(EN,k)) STATIC.push(()=>set(t(ru, ru.replace(k,()=>EN[k])))); };
  const w=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  for(let n; (n=w.nextNode());) { const node=n; add(node.nodeValue, v=>{node.nodeValue=v;}); }
  document.querySelectorAll('[aria-label],[placeholder]').forEach(el=>['aria-label','placeholder'].forEach(a=>{ if(el.hasAttribute(a)) add(el.getAttribute(a), v=>el.setAttribute(a,v)); }));
})();
function applyStatic(){ document.documentElement.lang=LANG; STATIC.forEach(f=>f()); }
applyStatic();
const I = window.ICONS;
const $ = id => document.getElementById(id);
const ic = k => I[k] || '';
I.errKit = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2C14.4183 2 18 5.58172 18 10C17.9999 14.4182 14.4182 18 10 18C5.58176 18 2.00007 14.4182 2 10C2 5.58172 5.58172 2 10 2ZM9.95801 12.5352C9.40572 12.5352 8.95801 12.9829 8.95801 13.5352C8.95821 14.0873 9.40585 14.5352 9.95801 14.5352C10.5099 14.5349 10.9578 14.0871 10.958 13.5352C10.958 12.983 10.5101 12.5354 9.95801 12.5352ZM10 5.4248C9.44776 5.4248 9.00007 5.87258 9 6.4248V10.3838C9.00007 10.936 9.44776 11.3838 10 11.3838C10.5522 11.3838 10.9999 10.936 11 10.3838V6.4248C10.9999 5.87258 10.5522 5.4248 10 5.4248Z" fill="#FF7D52"/></svg>'; // кит: Icons / Feedback / Circle Status / Error
I.infoKit = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path transform="matrix(1 0 0 -1 0 20)" d="M10 2C14.4183 2 18 5.58172 18 10C17.9999 14.4182 14.4182 18 10 18C5.58176 18 2.00007 14.4182 2 10C2 5.58172 5.58172 2 10 2ZM9.95801 12.5352C9.40572 12.5352 8.95801 12.9829 8.95801 13.5352C8.95821 14.0873 9.40585 14.5352 9.95801 14.5352C10.5099 14.5349 10.9578 14.0871 10.958 13.5352C10.958 12.983 10.5101 12.5354 9.95801 12.5352ZM10 5.4248C9.44776 5.4248 9.00007 5.87258 9 6.4248V10.3838C9.00007 10.936 9.44776 11.3838 10 11.3838C10.5522 11.3838 10.9999 10.936 11 10.3838V6.4248C10.9999 5.87258 10.5522 5.4248 10 5.4248Z" fill="#4285F4"/></svg>'; // кит: Circle Status, Info — синий, «i» = перевёрнутый «!»
// анимации: появление блоков, «тик» у меняющихся цифр, бегунок у переключателей
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
function anim(el,cls){ if(RM||!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
const HANIM=new Set(['tPayBody','sPayBody','tSummary','sSummary']);
function setHTML(el,html){ if(el._h===html) return; const first=el._h===undefined; el._h=html;
  if(first||RM||!HANIM.has(el.id)||el.offsetParent===null){ el.innerHTML=html; if(!first) anim(el,'enter'); return; }
  const h0=el.getBoundingClientRect().height; el.innerHTML=html; anim(el,'enter');
  const h1=el.scrollHeight; if(Math.abs(h1-h0)<1) return;
  clearTimeout(el._ht); el.style.overflow='hidden'; el.style.height=h0+'px'; el.style.transition='height .24s cubic-bezier(.3,.7,.2,1)';
  void el.offsetHeight; el.style.height=h1+'px';
  const done=()=>{ el.style.height=''; el.style.overflow=''; el.style.transition=''; el.removeEventListener('transitionend',done); };
  el.addEventListener('transitionend',done); el._ht=setTimeout(done,300); }
function setNum(el,txt){ if(el.textContent===txt) return; const first=!el.textContent; el.textContent=txt; if(!first) anim(el,'tick'); }
function show(el,vis){ const was=el.hidden; el.hidden=!vis; if(was&&vis) anim(el,'enter'); }
function placeThumbs(){ document.querySelectorAll('.tabset.seg, .demo .tabset').forEach(g=>{
  let th=g.querySelector('.thumb'); if(!th){ th=document.createElement('span'); th.className='thumb'; g.prepend(th); }
  const b=g.querySelector('button[aria-pressed="true"]'); if(!b){ th.style.opacity=0; return; }
  th.style.opacity=1; th.style.width=b.offsetWidth+'px'; th.style.height=b.offsetHeight+'px'; th.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`; }); }
addEventListener('resize', placeThumbs);
// меню
const CFG = window.PAYCFG || {}; // публичная страница pay.teyca.ru подставляет свои данные
if($('logo')){ $('logo').innerHTML = ic('logo'); $('fold').innerHTML = ic('collapse'); $('refi').innerHTML = ic('ref'); }
const MENU = [['Клиенты','Customers','menuClients'],['Аналитика','Analytics','menuAnalytics'],['Сегментация','Segments','menuSegment'],['Акции','Promotions','menuPromo'],['Триггеры','Triggers','menuTriggers'],['Интеграция','Integrations','menuIntegr'],['Сбор отзывов','Reviews','menuReviews']];
function renderMenu(){ if($('mlist')) $('mlist').innerHTML = MENU.map(([ru,en,k])=>`<a class="mi" href="#" onclick="return false">${ic(k)}<span>${t(ru,en)}</span>${ic('drop')}</a>`).join('') +
  `<div><a class="mi on" href="#" onclick="return false">${ic('menuSub')}<span>${t('Подписка','Subscription')}</span><i class="up">${ic('drop')}</i></a>
   <div class="sub"><a href="#"><i>•</i>${t('Тариф','Plan')}</a><a href="#" class="on"><i>•</i>${t('Оплата','Billing')}</a><a href="#"><i>•</i>${t('Документы','Documents')}</a></div></div>`; }
renderMenu();
function fillIcons(root=document){ root.querySelectorAll('[data-ic]').forEach(el=>{ if(!el.firstChild) el.innerHTML = ic(el.dataset.ic); }); }

const S = {seen:false,hintShown:false,autoM:6,bindNew:true,fail:false,modal:null,m:6,mode:'period',sum:0,promo:null,promoOpen:false,balT:CFG.balT??2450,card:true,auto:true,confirm:false,tM:'card',tInvoice:null,mail:true,balS:CFG.balS??2450,amount:500,inv:1234,sM:'card',sInvoice:null,sAuto:true};
const PRICE=CFG.price??10980, POINT=CFG.point??990, POINTS=CFG.points??5, MONTH=PRICE+POINT*POINTS;
const CARD={n:'Visa •••• 387', exp:'10/33'};
// логотип платёжной системы перед названием карты
const LOGO={
  visa:'<svg viewBox="0 0 32 20" aria-hidden="true"><rect x=".5" y=".5" width="31" height="19" rx="3" fill="#fff" stroke="#cccccc"/><text x="16" y="14" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="9.5" font-weight="900" font-style="italic" fill="#1A1F71" letter-spacing=".3">VISA</text></svg>',
  mc:'<svg viewBox="0 0 32 20" aria-hidden="true"><rect x=".5" y=".5" width="31" height="19" rx="3" fill="#fff" stroke="#cccccc"/><circle cx="12.5" cy="10" r="6" fill="#EB001B"/><circle cx="19.5" cy="10" r="6" fill="#F79E1B"/><path d="M16 5.13a6 6 0 0 1 0 9.74a6 6 0 0 1 0-9.74z" fill="#FF5F00"/></svg>'};
const cardLogo = n => n.startsWith('Visa')?LOGO.visa:n.startsWith('Master')?LOGO.mc:ic('card');
const cardH = (n,noLogo) => `<span class="cardn">${noLogo?'':cardLogo(n)}${n}</span>`;

const rub = n => (n<0?'−':'') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,t(' ',',')) + ' ₽';
const bal = n => rub(n).replace(' ₽',t(',00 ₽','.00 ₽'));
const num = s => parseInt(String(s).replace(/\D/g,''))||0;
const MM = ['01','02','03','04','05','06','07','08','09','10','11','12'];
function until(m){ let mm=12+m, y=2026; while(mm>12){mm-=12;y++;} return '15.'+MM[mm-1]+'.'+y; }
let tt, toastMsg; function toast(msg){ const el=$('toast'); toastMsg=msg; el.textContent=msg(); el.hidden=false; anim(el,'pop'); clearTimeout(tt); tt=setTimeout(()=>{ if(RM){el.hidden=true;return;} el.classList.add('out'); setTimeout(()=>{el.hidden=true; el.classList.remove('out');},200); },3400); }
function press(g,v){ g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.v===String(v)))); }
const chk = (id,on,label) => `<label class="chk"><input type="checkbox" id="${id}" ${on?'checked':''}><i class="on">${ic('chkOn')}</i><i class="off">${ic('chkOff')}</i><span>${label}</span></label>`;
const sw = (id,on,label) => `<label class="sw"><input type="checkbox" role="switch" id="${id}" ${on?'checked':''}><i class="trk" aria-hidden="true"></i><span>${label}</span></label>`;
const tip = txt => `<span class="tip" tabindex="0" role="button" aria-label="${t('Подробнее','Learn more')}">${ic('info')}<span class="tip-b" role="tooltip">${txt}</span></span>`;
const line = (l,r,cls='') => `<div class="sumrow ${cls}"><span>${l}</span><span class="num">${r}</span></div>`;
const mon = m => t(m===1?'1 месяц':m<5?m+' месяца':m+' месяцев', m===1?'1 month':m+' months');

const on = (id,fn) => $(id).onclick = e => { const b=e.target.closest('button'); if(b) fn(b.dataset.v); };
on('tMethod', v=>{S.tM=v;S.tInvoice=null;render();});
on('demoBal', v=>{S.balT=+v;S.tInvoice=null;render();});
on('demoCard', v=>{S.card=v==='1';S.confirm=false;if(S.card)S.auto=true;else S.fail=false;defMethods();render();});
on('demoFail', v=>{S.fail=v==='1';if(S.fail){S.card=true;S.auto=true;}defMethods();render();});
let promoText=null;
const promoSay = f => { promoText=f; $('promoMsg').textContent = f?f():''; };
$('promoBtn').onclick=()=>{ const el=$('promo'), v=el.value.trim().toUpperCase(), m=$('promoMsg');
  if(S.promo){ S.promo=null; S.promoOpen=false; el.value=''; promoSay(null); S.tInvoice=null; render(); return; }
  if(v==='TEYKA10'){ S.promo={code:v,pct:10}; m.className='ok'; promoSay(()=>t('Скидка 10% применена','10% off applied')); el.classList.remove('bad'); S.tInvoice=null; render(); return; }
  m.className='err'; el.classList.add('bad'); promoSay(()=> v ? t('Такого промокода нет. Для демо подойдёт TEYKA10','No such promo code. For the demo, try TEYKA10') : t('Введите промокод. Для демо подойдёт TEYKA10','Enter a promo code. For the demo, try TEYKA10')); };
$('promo').addEventListener('keydown',e=>{ if(e.key==='Enter') $('promoBtn').click(); });
document.querySelectorAll('.promoLink').forEach(b=>b.onclick=()=>{ S.promoOpen=true; render(); $('promo').focus(); });
$('promoCancel').onclick=()=>{ S.promoOpen=false; if(!S.promo){ $('promo').value=''; promoSay(null); $('promo').classList.remove('bad'); } render(); };
const MINSUM = () => PRICE; // бэк: своя сумма не ниже базовой цены тарифа без доп. точек
const DISC=CFG.disc||{1:0,3:5,6:10,12:15};
const perTxt = m => mon(m)+(DISC[m]?`<span class="chip">${t(`Скидка ${DISC[m]}%`,`${DISC[m]}% off`)}</span>`:'');
function renderDD(){ $('ddList').innerHTML=[1,3,6,12].map(m=>`<button role="option" data-m="${m}">${perTxt(m)}</button>`).join(''); }
renderDD();
$('ddBtn').onclick=e=>{ e.stopPropagation(); const o=$('ddList').hidden; $('ddList').hidden=!o; $('ddBtn').setAttribute('aria-expanded',String(o)); };
$('ddList').onclick=e=>{ const b=e.target.closest('[data-m]'); if(!b) return; S.m=+b.dataset.m; $('ddList').hidden=true; $('ddBtn').setAttribute('aria-expanded','false'); S.tInvoice=null; render(); };
document.addEventListener('click',e=>{ if(!e.target.closest('#dd')){ $('ddList').hidden=true; $('ddBtn').setAttribute('aria-expanded','false'); } });
$('sumOpen').onclick=()=>{ S.mode='sum'; if(!S.sum) S.sum=MINSUM(); $('tsum').value=rub(S.sum); S.tInvoice=null; render(); $('tsum').focus(); };
$('tsum').addEventListener('input',()=>{ S.sum=num($('tsum').value); S.tInvoice=null; render(false); });
$('tsum').addEventListener('blur',()=>{ $('tsum').value = S.sum ? rub(S.sum) : ''; });
$('tsumReset').onclick=()=>{ S.mode='period'; S.tInvoice=null; render(); };
$('amount').addEventListener('input',()=>{ S.amount=num($('amount').value); S.sInvoice=null; render(false); if(AP.mode==='bind') apRevalidate(); });
$('amount').addEventListener('blur',()=>{ $('amount').value = S.amount ? rub(S.amount) : ''; });
on('demoAP', v=>{ AP.mode=null; if(v==='none'){AP.card=null;} else { AP.card=AP.card||'Mastercard •••• 512'; AP.st=v; AP.on=v!=='fail'; AP.used = v==='limit'?AP.lim:12000; } defMethods(); render(); });
on('sMethod', v=>{S.sM=v;S.sInvoice=null;render();});
const SMIN = () => S.sM==='inv'?500:100;
const SMAX = 10000; // потолок разового пополнения картой (CloudPayments)
// автопополнение SMS-баланса: своя карта; сумма = сумма оплаты-привязки (500–10 000), порог 100…сумма/2, лимит сумма…300 000 в месяц
const AP = {card:'Mastercard •••• 512', on:true, sum:1000, min:300, lim:20000, used:12000, st:'ok', mode:null, draft:null, decline:()=>t('Недостаточно средств на карте','Insufficient funds')};
const MONTH_NAME=()=>t('ноябре','November'), NEXT_1=()=>t('01.12','1 Dec');
const apSum = () => AP.mode==='bind' ? S.amount : AP.sum;
const apMinPh = s => s>=200 ? '100 – '+rub(Math.floor(s/2)) : t('от 100 ₽','from 100 ₽');
const apRaw = d => { const s=apSum(); return {
  min: d.min<100||d.min>Math.floor(s/2) ? t('От 100 ₽ до ','From 100 ₽ to ')+rub(Math.max(100,Math.floor(s/2))) : '',
  lim: d.lim<s||d.lim>300000 ? t('От ','From ')+rub(s)+t(' до 300 000 ₽',' to 300,000 ₽') : '' }; };
const apBar = () => { const p=Math.min(100,Math.round(AP.used/AP.lim*100)); return `<div class="apbar" role="progressbar" aria-valuemin="0" aria-valuemax="${AP.lim}" aria-valuenow="${AP.used}" aria-label="${t('Расход месячного лимита','Monthly limit used')}"><i style="width:${p}%"${p>=100?' class="full"':p>=80?' class="warn"':''}></i></div>`; };
const apLimit = () => { const lim=AP.st==='limit';
  return `<div class="aplim"><span>${lim?t(`Лимит до ${NEXT_1()} исчерпан`,`Limit reached until ${NEXT_1()}`):t(`Лимит в ${MONTH_NAME()}`,`${MONTH_NAME()} limit`)}: <b>${rub(AP.used)} ${t('из','of')} ${rub(AP.lim)}</b></span>${apBar()}</div>`; };
const apErr = d => { const r=apRaw({min:d.min||0,lim:d.lim||0}); for(const k in r) if(d[k]==null) r[k]=''; return r; };
const apSumBad = () => AP.mode==='bind' && (S.amount<500||S.amount>SMAX);
const apBad = d => d.min==null||d.lim==null || apSumBad() || Object.values(apRaw(d)).some(Boolean);
function apForm(){ const d=AP.draft, e=apErr(d);
  const f=(k,l)=>`<div class="field"><label class="b" for="ap_${k}">${l}</label><input class="input${e[k]?' bad':''}" id="ap_${k}" inputmode="numeric" placeholder="${k==='min'?apMinPh(apSum()):t('до 300 000 ₽','up to 300,000 ₽')}" value="${d[k]==null?'':rub(d[k])}"><span class="b err" id="ap_${k}_m"${e[k]?'':' hidden'}>${e[k]}</span></div>`;
  return `<div class="apform"><div class="pp3">${f('min',t('Когда баланс ниже','When balance drops below'))}${f('lim',t('Лимит в месяц','Monthly limit'))}</div>
    <div class="apnote"><i class="cic">${ic('infoKit')}</i><p id="apNote">${apNote()}</p></div></div>`; }
const apSetupReady = () => AP.mode==='bind' && S.sM==='card' && !apBad(AP.draft);
const apNote = () => AP.mode==='edit' ? (apBad(AP.draft) ? t('Поправьте поля — без этого не сохранить','Fix the fields to save') : apSumTxt(AP.sum)) : apSumBad() ? t('Сумма пополнения выше — от 500 до 10 000 ₽, на неё и будем пополнять','Set the top-up amount above from 500 to 10,000 ₽: that’s what we’ll add each time')
  : apBad(AP.draft) ? t('Заполните поля — карта привяжется, когда оплатите пополнение','Fill in the fields: the card is saved once you pay the top-up')
  : apSumTxt(S.amount);
const apSumTxt = sum => t(`Когда останется <b>${rub(AP.draft.min)}</b> или меньше, пополним на <b>${rub(sum)}</b>. Лимит — <b>${rub(AP.draft.lim)}</b> в месяц.`,
  `When the balance hits <b>${rub(AP.draft.min)}</b> or less, we’ll add <b>${rub(sum)}</b>. Limit: <b>${rub(AP.draft.lim)}</b> a month.`);
const sPayLabel = () => S.sM==='inv' ? t('Выставить счёт на ','Get invoice for ')+rub(S.amount) : t('Оплатить ','Pay ')+rub(S.amount)+(apSetupReady()?(AP.card&&AP.st!=='fail'?t(' и обновить автопополнение',' and update auto top-up'):t(' и подключить автопополнение',' and turn on auto top-up')):'');
function apSync(){ const n=$('apNote'); if(n) n.innerHTML=apNote(); const t=$('apSumTxt'); if(t) t.textContent=rub(S.amount); const b=$('sPay'); if(b) b.textContent=sPayLabel(); }
function sAutoHTML(){
  if(S.sM==='inv' && !(AP.card && AP.st==='fail')) return `<div class="autoline muted">${ic('card')}<span class="al-t">${t('Автопополнение доступно только при оплате картой','Auto top-up works with card payments only')}</span></div>`;
  if(S.sM==='inv') return '';
  const on=AP.mode==='bind', bound=AP.card && AP.st!=='fail';
  const label = AP.card&&AP.st==='fail' ? t('Привязать карту для автопополнения заново','Save a card for auto top-up again') : bound ? t('Обновить автопополнение с этой оплатой','Update auto top-up with this payment') : t('Привязать карту для автопополнения','Save card for auto top-up');
  const note = on ? '' : t(' Без галочки — разовое пополнение.',' Unchecked means a one-time top-up.');
  return `<div class="bindchk"><span class="swrow autoline">${chk('apChk',on,`<b>${label}</b>${apTip()}${note}`)}</span>${on?apForm():''}</div>`;
}
// под кнопкой: информация о карте автопополнения
function sInfoHTML(){
  if(!AP.card || (S.sM==='inv' && AP.st!=='fail')) return '';
  if(AP.st==='fail') return `<div class="failbox callout"><div class="crow"><i class="cic">${ic('errKit')}</i><p class="ct">${t(`<b>Банк отклонил автопополнение с ${cardH(AP.card)}: ${AP.decline()}.</b> Автопополнение остановлено. Чтобы возобновить, оплатите пополнение с галочкой «Привязать карту» — можно другой картой.`,`<b>The bank declined auto top-up from ${cardH(AP.card)}: ${AP.decline()}.</b> Auto top-up is off. To resume, pay a top-up with “Save card” checked. A different card works too.`)}</p></div>
      <div class="flex" style="gap:12px 24px"><button class="btn csec" id="apRebind">${t('Оплатить и привязать заново','Pay and save card again')}</button></div></div>`;
  return `<div class="autoline apline"><span class="cico logo on">${cardLogo(AP.card)}</span><div class="al-t"><b class="atitle aok">${t('Автопополнение активно','Auto top-up is on')}</b><span><span id="sAutoLine">${sAutoLine()}</span><button class="link ml12" id="apUnbind">${t('Отвязать карту','Remove card')}</button></span>${apLimit()}</div></div>`;
}
const AP_HOW=()=>t('Баланс пополнится сам, когда опустится до выбранной суммы. Проверяем каждый час, деньги приходят чуть позже списания: ненадолго баланс может быть ниже порога — это не ошибка. Поменять порог, лимит или сумму можно новой оплатой с галочкой, отвязать карту — в любой момент.',
  'Your balance tops up on its own when it drops to the amount you pick. We check every hour, and money lands a bit after the charge, so the balance may briefly dip below the threshold. That’s not an error. To change the threshold, limit or amount, pay again with the box checked. Remove the card any time.');
const apTip = () => `<span class="tip" tabindex="0" role="button" aria-label="${t('Как работает автопополнение','How auto top-up works')}"><i>${ic('info')}</i><span class="tip-b" role="tooltip">${AP_HOW()}</span></span>`;
const sAutoLine = () => `<b>${cardH(AP.card,1)}</b> · <b>${rub(AP.sum)}</b>${t(', когда останется ',' when balance hits ')}<b>${rub(AP.min)}</b>${t(' или меньше',' or less')}`;

function apRevalidate(){ if(!AP.draft) return; const e=apErr(AP.draft);
  ['min','lim'].forEach(q=>{ const m=$('ap_'+q+'_m'), i=$('ap_'+q); if(!i) return; i.classList.toggle('bad',!!e[q]); m.hidden=!e[q]; m.textContent=e[q]; });
  const mi=$('ap_min'); if(mi) mi.placeholder=apMinPh(apSum()); apSync(); }
function calc(){
  if(S.mode==='sum'){ const gross=S.sum||0, disc=S.promo?Math.round(gross*S.promo.pct/100):0; return {gross,per:0,disc,pay:gross-disc}; }
  const gross=MONTH*S.m, per=Math.round(gross*DISC[S.m]/100), disc=S.promo?Math.round((gross-per)*S.promo.pct/100):0; return {gross,per,disc,pay:Math.max(0,gross-per-disc-S.balT)}; }
const months = () => Math.floor(((S.sum||0)+S.balT)/MONTH);
const NEXT_M=3, nextSum = () => rub(Math.max(0,MONTH*NEXT_M-S.balT));
function issued(no,sum){ return `<div class="status"><div class="col4"><span class="b">${t(`Счёт № ${no} на ${rub(sum)} выставлен`,`Invoice #${no} for ${rub(sum)} issued`)}</span><span>${S.mail?t('Отправили на email@email.ru, ждём оплату','Sent to email@email.ru, awaiting payment'):t('Скачайте PDF и передайте бухгалтеру — счёт также лежит в «Документах»','Download the PDF for your accountant. It’s also in Documents')}</span></div>
  <div class="flex"><button class="link" data-act="pdf">${t('Скачать PDF','Download PDF')}</button><button class="link" data-act="cancel">${t('Отменить счёт','Cancel invoice')}</button></div></div>`; }

// блок под кнопкой: автоплатёж. Бэк: галочка = recurrent; паузы у тарифа нет, только «отвязать»
const PAY_UNTIL=()=>t('16.12.2026','16 Dec 2026'), nextDate = () => t('13.12.2026','13 Dec 2026'); // next_charge_at = pay − 3 дня
const every = m => m===1?t('каждый месяц','every month'):t('каждые ','every ')+mon(m);
const DECLINE=()=>t('Недостаточно средств на карте','Insufficient funds');
const recur = () => rub(Math.round(MONTH*S.m*(100-DISC[S.m])/100)); // сумма автосписания по тарифу, без баланса и промо
function bindChk(){
  const bound = S.card && !S.fail; // галочка есть всегда: сняли — разовая оплата, привязанная карта и автоплатёж не меняются
  const note = S.bindNew ? t(`${every(S.m)[0].toUpperCase()+every(S.m).slice(1)} спишем <b>${recur()}</b> за 3 дня до конца оплаченного периода. Отвязать карту можно в любой момент.`, `We’ll charge <b>${recur()}</b> ${every(S.m)}, 3 days before the paid period ends. Remove the card any time.`) : (bound ? t(`Разовая оплата — автоплатёж с ${CARD.n} не изменится.`,`One-time payment: autopay from ${CARD.n} stays as is.`) : t('Разовая оплата — без автоплатежа.','One-time payment, no autopay.'));
  const tip = needSeen() && S.hintShown ? `<div class="hint" role="tooltip"><p>${t('Автоплатёж включён по умолчанию — дальше будем продлевать тариф сами с этой карты. Если хотите оплатить один раз, снимите галочку.','Autopay is on by default: we’ll renew your plan from this card. To pay just once, uncheck the box.')}</p><button class="link hl" id="seenAuto">${t('Понятно','Got it')}</button></div>` : '';
  return `<div class="bindchk">${tip}${chk('bindNew',S.bindNew,`<b>${S.card&&S.fail?t('Привязать карту для автоплатежа заново','Save a card for autopay again'):t('Привязать карту для автоплатежа','Save card for autopay')}.</b> <span id="bindNote">${note}</span>`)}</div>`; }
// первый раз: включённый по умолчанию автоплатёж надо подтвердить «Понятно», до этого оплата недоступна
// подсказка всплывает, как только кнопка «Оплатить» целиком видна на экране
const hintIO = new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ hintIO.disconnect(); S.hintShown=true; render(); } },{threshold:1});
const needSeen = () => !S.seen && S.tM==='card' && S.mode==='period' && S.bindNew && (!S.card || S.fail);
function autoHTML(){
  const failInv = S.tM==='inv' && S.card && S.fail;
  if(S.tM==='inv' && !failInv) return '';
  const cardLine = !S.card ? '' : S.fail
    ? `<div class="failbox callout"><div class="crow"><i class="cic">${ic('errKit')}</i><p class="ct">${t(`<b>Банк отклонил автосписание с ${cardH(CARD.n)}: ${DECLINE()}.</b> Автосписание остановлено. Чтобы возобновить, оплатите с галочкой «Привязать карту» — можно другой картой.`,`<b>The bank declined the auto-charge from ${cardH(CARD.n)}: ${DECLINE()}.</b> Autopay is off. To resume, pay with “Save card” checked. A different card works too.`)}</p></div>${failInv?`<div><button class="btn csec" id="toCard">${t('Оплатить картой','Pay by card')}</button></div>`:''}</div>`
    : `<div class="autoline apline"><span class="cico logo on">${cardLogo(CARD.n)}</span><div class="al-t"><b class="atitle aok">${t('Автоплатёж активен','Autopay is on')}</b><span><span id="autoLine">${autoLine()}</span><button class="link ml12" id="askUnlink">${t('Отвязать карту','Remove card')}</button></span></div></div>`;
  return cardLine;
}
function autoTop(){
  if(S.tM==='inv') return (S.card && S.fail) ? '' : `<div class="autoline muted">${ic('card')}<span class="al-t">${t('Автоплатёж доступен только при оплате картой','Autopay works with card payments only')}</span></div>`;
  if(S.mode==='sum') return `<div class="autoline muted"><span class="al-t">${t('Своя сумма — разовая оплата','Custom amount is a one-time payment')}${S.card&&!S.fail?t(', автоплатёж не изменится',', autopay stays as is'):''}</span></div>`;
  return bindChk();
}
const autoLine = () => `<b>${cardH(CARD.n,1)}</b> · ${every(S.autoM)} · ${t('спишем','next charge')} <b>${nextDate()}</b>`;
// предупреждение о смене цикла — под выбором периода
function cycleWarn(){
  if(!(S.card && !S.fail && S.bindNew && S.tM==='card' && S.mode==='period' && S.m!==S.autoM)) return '';
  const was=DISC[S.autoM], now=DISC[S.m];
  const tail = now<was ? (now ? t(`, скидка станет ${now}% вместо ${was}%`,`, discount drops from ${was}% to ${now}%`) : t(`, скидка ${was}% пропадёт`,`, you lose the ${was}% discount`)) : now>was ? t(`, скидка станет ${now}%`,`, discount becomes ${now}%`) : '';
  return `<div class="autowarn">${ic('info')}<span>${t(`Сейчас автоплатёж ${every(S.autoM)}. Оплатите ${mon(S.m)} — будет <b>${every(S.m)}</b>${tail}`,`Autopay now runs ${every(S.autoM)}. Pay for ${mon(S.m)} and it’ll run <b>${every(S.m)}</b>${tail}`)}</span></div>`; }
let modalOk=null, modalTxt=null;
function fillModal(){ if(!modalTxt) return; $('mT').textContent=modalTxt.title(); $('mP').textContent=modalTxt.text(); $('mOk').textContent=modalTxt.ok(); }
function openModal(title,text,ok,fn){ modalTxt={title,text,ok}; fillModal(); modalOk=fn; const m=$('modal'); m.hidden=false; anim(m.querySelector('.mbox'),'enter'); $('mOk').focus(); }
function closeModal(){ $('modal').hidden=true; }

const mailLabel = () => t('Отправлять счета на почту: email@email.ru','Email invoices to email@email.ru');
function render(full=true){
  press($('tMethod'),S.tM); press($('demoBal'),S.balT); press($('demoCard'),S.card?1:0); press($('demoFail'),S.fail?1:0);
  const po=S.promoOpen||!!S.promo; show($('promoWrap'), po); document.querySelectorAll('.promoLink').forEach(b=>b.hidden=po); $('promoCancel').hidden=!!S.promo; $('promoBtn').textContent=S.promo?t('Убрать','Remove'):t('Применить','Apply'); $('promo').disabled=!!S.promo;
  show($('periodWrap'), S.mode==='period'); show($('sumWrap'), S.mode==='sum'); $('ddVal').innerHTML=perTxt(S.m); $('ddList').querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.m===S.m)));
  const c = calc();
  show($('mailWrap'), S.tM==='inv' && c.pay>0);
  if(full) setHTML($('mailWrap'), sw('mail',S.mail,mailLabel()));
  $('tsumMin').innerHTML = t('Мин. сумма платежа: ','Minimum payment: ')+'<span class="err">'+rub(MINSUM())+'</span>'; $('tsum').classList.toggle('bad', S.sum>0 && S.sum<MINSUM());
  show($('tMethodWrap'), c.pay>0);
  // строки по ТЗ: тариф с точками за месяц → ссылки → остаток → итого (без скидки перечёркнуто)
  setHTML($('discRow'), ''); show($('discRow'), false);
  $('tPlan').textContent = rub(MONTH)+t('/мес.','/mo'); $('tPtsL').textContent = CFG.ptsText || t(`${POINTS+1} точек продаж`,`${POINTS+1} locations`); // 1 в тарифе + доп. точки; расчёт — в тарифной сетке // сумма тарифа с точками — одной цифрой справа
  const sale = S.mode==='period' && (c.per||c.disc), noSale=Math.max(0,c.gross-S.balT);
  $('tTotalL').textContent = S.mode==='sum' ? t('Итого — своя сумма','Total: custom amount') : t(`Итого за ${mon(S.m)}`,`Total for ${mon(S.m)}`)+(c.per&&S.promo?t(` со скидкой ${DISC[S.m]}% и промокодом`,`, ${DISC[S.m]}% off + promo code`):c.per?t(` со скидкой ${DISC[S.m]}%`,`, ${DISC[S.m]}% off`):S.promo?t(' с промокодом',' with promo code'):'');
  $('tOld').hidden = !sale; $('tOld').textContent = sale ? rub(noSale) : '';
  $('tBal').textContent = bal(S.balT); $('tTotal').textContent = rub(c.pay);
  setHTML($('tAction'), (S.tInvoice && S.tM==='inv' && c.pay>0) ? issued(S.tInvoice,c.pay)
    : `<button class="btn i" id="tPay">${S.tM==='inv'?t('Выставить счёт на ','Get invoice for ')+rub(c.pay):t('Оплатить ','Pay ')+rub(c.pay)}</button>`);
  if(full){ const a=autoTop(), b=autoHTML(); setHTML($('autoBlk'), a); show($('autoBlk'), !!a); setHTML($('autoInfo'), b); show($('autoInfo'), !!b); }
  setHTML($('cycleWarn'), cycleWarn()); show($('cycleWarn'), !!cycleWarn());
  // сообщения (как в V3)
  press($('sMethod'),S.sM); press($('demoAP'), AP.card?AP.st:'none');
  $('sBal').textContent = bal(S.balS); $('sTotal').textContent = rub(S.amount);
  const sOver = S.sM==='card' && S.amount>SMAX;
  const sBad = S.amount<SMIN()||sOver; // красным — только когда сумма вне границ
  $('sMin').innerHTML = S.sM==='inv' ? t('Мин. сумма по счёту: ','Minimum by invoice: ')+'<b>'+rub(SMIN())+'</b>' : t('Картой: от ','By card: ')+'<b>'+rub(SMIN())+'</b>'+t(' до ',' to ')+'<b>'+rub(SMAX)+'</b>'; $('sMin').classList.toggle('err', sBad); $('amount').classList.toggle('bad', sBad);
  show($('sMailWrap'), S.sM==='inv');
  if(full) setHTML($('sMailWrap'), sw('sMail',S.mail,mailLabel()));
  setHTML($('sAction'), (S.sInvoice && S.sM==='inv') ? issued(S.sInvoice,S.amount).replace('data-act="cancel"','data-act="scancel"')
    : `<button class="btn i" id="sPay">${sPayLabel()}</button>`);
  if(full){ const a=sAutoHTML(), b=sInfoHTML(); setHTML($('sAutoBlk'), a); show($('sAutoBlk'), !!a); setHTML($('sAutoInfo'), b); show($('sAutoInfo'), !!b); }
  bind(); fillIcons(); placeThumbs();
}
function bind(){
  const set=(id,fn)=>{ const el=$(id); if(el) el.onclick=fn; };
  set('promoDel',()=>{ S.promo=null; $('promo').value=''; promoSay(null); S.tInvoice=null; render(); });
  set('askUnlink',()=>openModal(()=>t('Отвязать карту?','Remove card?'),()=>t(`Автосписания прекратятся. Доступ действует до ${PAY_UNTIL()}, оплаченное не сгорает. Вернуть автоплатёж можно в любой момент — оплатите с галочкой «Привязать карту».`,`Auto-charges will stop. You keep access until ${PAY_UNTIL()}, and nothing you’ve paid is lost. To bring autopay back, pay with “Save card” checked.`),()=>t('Отвязать','Remove'),()=>{ S.card=false; S.fail=false; S.bindNew=true; render(); toast(()=>t('Карта отвязана. Автосписаний больше не будет','Card removed. No more auto-charges')); }));
  const m=$('mail'); if(m) m.onchange=()=>{ S.mail=m.checked; $('mailWrap')._h=sw('mail',S.mail,mailLabel()); toast(()=>S.mail?t('Счета будут приходить на email@email.ru','Invoices will go to email@email.ru'):t('Счета на почту больше не отправляем','We’ll stop emailing invoices')); };
  set('seenAuto',()=>{ S.seen=true; render(); });
  const tp=$('tPay'); if(tp && needSeen() && !S.hintShown){ hintIO.disconnect(); hintIO.observe(tp); }
  const bn=$('bindNew'); if(bn) bn.onchange=()=>{ S.bindNew=bn.checked; render(); };
  set('tPay',()=>{ const c=calc();
    if(S.mode==='sum' && S.sum<MINSUM()){ toast(()=>t('Своя сумма — от ','Custom amount: from ')+rub(MINSUM())); return; }
    if(needSeen()){ S.hintShown=true; render(); toast(()=>t('Подтвердите, что увидели включённый автоплатёж','Confirm you’ve seen that autopay is on')); const h=document.querySelector('.hint'); if(h) anim(h,'pop'); return; }
    if(S.tM==='inv'){ const no=S.tInvoice=S.inv++; render(); toast(()=>t('Счёт № '+no+' выставлен','Invoice #'+no+' issued')); return; }
    toast(()=>t('Открываем страницу банка для оплаты ','Opening the bank page to pay ')+rub(c.pay));
    setTimeout(()=>{ if(S.mode==='period' && S.bindNew){ const was=S.card&&!S.fail; S.card=true; S.fail=false; S.autoM=S.m; render(); const m=S.m; toast(()=>was?t('Оплачено. Автоплатёж ','Paid. Autopay ')+every(m):t('Оплачено, карта привязана: автоплатёж ','Paid, card saved: autopay ')+every(m)); } else { render(); toast(()=>t('Оплачено','Paid')); } },900); });
  set('sPay',()=>{ if(S.amount<SMIN()){ toast(()=>t('Сумма пополнения — от ','Top-up amount: from ')+rub(SMIN())); return; } if(S.sM==='card' && S.amount>SMAX){ toast(()=>t('Картой — до ','By card: up to ')+rub(SMAX)+t('. Больше — по счёту','. For more, use an invoice')); return; } if(S.sM==='inv'){ const no=S.sInvoice=S.inv++; render(); toast(()=>t('Счёт № '+no+' выставлен','Invoice #'+no+' issued')); return; } if(AP.mode==='bind' && apBad(AP.draft)){ const badSum=apSumBad(); toast(()=>badSum?t('Для автопополнения сумма — от 500 до 10 000 ₽','Auto top-up amount: 500 to 10,000 ₽'):t('Заполните порог и лимит — или снимите галочку','Fill in threshold and limit, or uncheck the box')); return; } const ap=apSetupReady(); const paySum=S.amount; toast(()=>t('Открываем страницу банка для оплаты ','Opening the bank page to pay ')+rub(paySum));
    setTimeout(()=>{ S.balS+=S.amount; if(ap){ Object.assign(AP,AP.draft,{mode:null,sum:S.amount,card:AP.card||'Mastercard •••• 512',on:true,st:AP.used>=AP.draft.lim?'limit':'ok'}); } render(); const added=S.amount; toast(()=>ap?t('Оплачено. Автопополнение работает с новыми настройками','Paid. Auto top-up is on with the new settings'):t('Баланс пополнен на ','Balance topped up by ')+rub(added)); },900); });
  const apOpen=(mode,fid='ap_min')=>{ AP.mode=mode; AP.draft= AP.card ? {min:AP.min,lim:AP.lim} : {min:null,lim:null}; if(mode==='bind' && AP.card){ S.amount=AP.sum; $('amount').value=rub(S.amount); } render(); const f=$(fid); if(f){ f.focus({preventScroll:true}); f.scrollIntoView({block:'center',behavior:'smooth'}); } };
  set('toCard',()=>{ S.tM='card'; S.bindNew=true; render(); });
  // настройки автопополнения меняются только новой оплатой: ссылки ставят галочку и ведут к полям
  set('apRebind',()=>{ S.sM='card'; apOpen('bind'); });
  const ac=$('apChk'); if(ac) ac.onchange=()=>{ if(ac.checked) apOpen('bind'); else { AP.mode=null; render(); } };
  set('apUnbind',()=>openModal(()=>t('Отвязать карту автопополнения?','Remove auto top-up card?'),()=>t('Автопополнения прекратятся, баланс сообщений останется. Подключить снова можно в любой момент — оплатой с привязкой карты.','Auto top-ups will stop, your message balance stays. Turn it back on any time by paying and saving a card.'),()=>t('Отвязать','Remove'),()=>{ AP.card=null; AP.mode=null; render(); toast(()=>t('Карта автопополнения отвязана','Auto top-up card removed')); }));
  ['min','lim'].forEach(k=>{ const el=$('ap_'+k); if(!el) return;
    el.oninput=()=>{ AP.draft[k]= el.value.replace(/\D/g,'') ? num(el.value) : null; apRevalidate(); };
    el.onblur=()=>{ el.value= AP.draft[k]==null ? '' : rub(AP.draft[k]); }; });
  const sm=$('sMail'); if(sm) sm.onchange=()=>{ S.mail=sm.checked; render(); };
  document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ if(b.dataset.act==='pdf'){ toast(()=>t('В рабочей версии здесь скачается PDF счёта','The live version downloads the invoice PDF here')); return; } if(b.dataset.act==='scancel') S.sInvoice=null; else S.tInvoice=null; render(); toast(()=>t('Счёт отменён','Invoice canceled')); });
}
$('mOk').onclick=()=>{ closeModal(); if(modalOk) modalOk(); };
$('mCancel').onclick=closeModal;
$('modal').addEventListener('click',e=>{ if(e.target.id==='modal') closeModal(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && !$('modal').hidden) closeModal(); });
document.addEventListener('click',e=>{ if(e.target.closest('.tip') && e.target.closest('label')) e.preventDefault(); },true);
// по умолчанию счёт; если автоплатёж/автопополнение включены — карта
function defMethods(){ S.tM = (S.card&&S.auto)?'card':'inv'; S.sM = (AP.card&&AP.on&&AP.st!=='fail')?'card':'inv'; S.tInvoice=null; S.sInvoice=null; }
defMethods(); fillIcons(); render();
requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('ready')));
if(document.fonts) document.fonts.ready.then(placeThumbs);
function setLang(l){
  if(l===LANG) return; LANG=l;
  applyStatic(); renderMenu(); renderDD(); fillModal(); promoSay(promoText);
  if(!$('toast').hidden && toastMsg) $('toast').textContent=toastMsg();
  $('amount').value = S.amount ? rub(S.amount) : ''; $('tsum').value = S.sum ? rub(S.sum) : '';
  // сбрасываем кэш setHTML: блоки перерисуются без анимации
  ['mailWrap','autoBlk','autoInfo','cycleWarn','discRow','tAction','sMailWrap','sAutoBlk','sAutoInfo','sAction'].forEach(id=>{ $(id)._h=undefined; });
  render();
}
addEventListener('message', e=>{ const d=e.data; if(d && d.type==='lang' && (d.lang==='ru'||d.lang==='en')) setLang(d.lang); });
