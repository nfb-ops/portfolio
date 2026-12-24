/* зум на мерче: .shot[data-zoom] — крупный кадр, data-at — где он лежит в рамке, data-nat — ширина рамки в его пикселях */
(function(){
var d=document,calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
var LENS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg>';
var X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function en(){return d.documentElement.lang==='en'}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
/* кратность без мыла: не больше, чем хватает пикселей экрана */
function room(shot,w,max){return clamp(+shot.dataset.nat/(w*Math.min(window.devicePixelRatio||1,2)),1.5,max)}
function full(shot){var i=shot.querySelector('img');return i.currentSrc||i.src}
function layer(shot){var at=shot.dataset.at.split(','),l=d.createElement('i');
  l.style.left=at[0]+'%';l.style.top=at[1]+'%';l.style.width=at[2]+'%';l.style.height=at[3]+'%';
  var p=new Image(),src=shot.dataset.zoom;p.onload=function(){l.style.backgroundImage='url("'+src+'")'};p.src=src;return l}
function label(shot){var i=shot.querySelector('img'),t=en()?i.getAttribute('data-alt-en'):i.getAttribute('data-alt-ru')||i.alt;
  shot.setAttribute('aria-label',(en()?'Zoom in: ':'Рассмотреть: ')+(t||i.alt))}

var dlg,pic,bg,shut,from,s=1,x=0,y=0,max=2.4,pts={},start=null,lastTap=0,drag=0;
function paint(){pic.style.transform='translate('+x+'px,'+(y+drag)+'px) scale('+s+')';pic.classList.toggle('zoomed',s>1.01);
  bg.style.opacity=drag?clamp(1-Math.abs(drag)/320,.25,1):''}
function bound(){var mx=Math.max(0,(pic.offsetWidth*s-dlg.clientWidth)/2),my=Math.max(0,(pic.offsetHeight*s-dlg.clientHeight)/2);x=clamp(x,-mx,mx);y=clamp(y,-my,my)}
/* приблизить так, чтобы точка под пальцем осталась на месте */
function to(n,cx,cy){n=clamp(n,1,max);var ox=cx-dlg.clientWidth/2,oy=cy-dlg.clientHeight/2;x=ox-(ox-x)*n/s;y=oy-(oy-y)*n/s;s=n;if(s===1){x=0;y=0}bound();paint()}
function toggle(cx,cy){to(s>1.01?1:max,cx,cy)}
function reset(){s=1;x=0;y=0;drag=0;pts={};start=null}
function fit(){if(!from)return;var i=from.querySelector('img'),r=(i.naturalWidth/i.naturalHeight)||1,w=Math.min(dlg.clientWidth,dlg.clientHeight*r);
  pic.style.width=w+'px';pic.style.height=w/r+'px';max=room(from,w,3);reset();paint()}
function build(){
  dlg=d.createElement('dialog');dlg.className='zv';
  dlg.innerHTML='<div class="zv-bg"></div><button type="button" class="zv-x">'+X+'</button><div class="zv-pic" tabindex="0" role="img"></div>';
  d.body.appendChild(dlg);bg=dlg.querySelector('.zv-bg');shut=dlg.querySelector('.zv-x');pic=dlg.querySelector('.zv-pic');
  shut.addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('close',function(){d.documentElement.style.overflow='';if(from)from.focus({preventScroll:true});from=null});
  dlg.addEventListener('keydown',function(e){e.stopPropagation();
    var step={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];
    if(step&&s>1){e.preventDefault();x+=step[0];y+=step[1];bound();paint()}
    else if((e.key==='Enter'||e.key===' ')&&e.target===pic){e.preventDefault();toggle(dlg.clientWidth/2,dlg.clientHeight/2)}});
  dlg.addEventListener('wheel',function(e){e.preventDefault();to(s*Math.exp(-e.deltaY/300),e.clientX,e.clientY)},{passive:false});
  dlg.addEventListener('pointerdown',function(e){e.stopPropagation();if(e.target===shut||e.button>0)return;
    pts[e.pointerId]={x:e.clientX,y:e.clientY};try{dlg.setPointerCapture(e.pointerId)}catch(_){}
    pic.classList.add('live');var k=Object.keys(pts);
    if(k.length===1)start={x:e.clientX,y:e.clientY,px:x,py:y,on:e.target,moved:false,pinch:false};
    else if(k.length===2&&start){start.pinch=start.moved=true;drag=0;var a=pts[k[0]],b=pts[k[1]];start.d=Math.hypot(a.x-b.x,a.y-b.y);start.s=s;start.mx=(a.x+b.x)/2;start.my=(a.y+b.y)/2}});
  dlg.addEventListener('pointermove',function(e){var p=pts[e.pointerId];if(!p||!start)return;p.x=e.clientX;p.y=e.clientY;
    var k=Object.keys(pts);
    if(k.length>1){var a=pts[k[0]],b=pts[k[1]],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;x+=mx-start.mx;y+=my-start.my;start.mx=mx;start.my=my;to(start.s*Math.hypot(a.x-b.x,a.y-b.y)/start.d,mx,my);return}
    var dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)>8)start.moved=true;
    if(start.pinch||!start.moved)return;
    if(s>1.01){x=start.px+dx;y=start.py+dy;bound()}else drag=Math.max(0,dy);paint()});
  function up(e){if(!pts[e.pointerId])return;delete pts[e.pointerId];
    var k=Object.keys(pts);
    if(k.length){if(start){var p=pts[k[0]];start.x=p.x;start.y=p.y;start.px=x;start.py=y}return}
    pic.classList.remove('live');if(!start)return;var st=start;start=null;
    if(drag>90&&e.type==='pointerup'){dlg.close();return}
    drag=0;paint();
    if(st.moved||e.type!=='pointerup')return;
    if(st.on!==pic&&!pic.contains(st.on)){dlg.close();return}
    var now=Date.now();
    /* палец: двойное касание; мышь: один щелчок */
    if(e.pointerType==='mouse')toggle(e.clientX,e.clientY);
    else if(now-lastTap<320){toggle(e.clientX,e.clientY);now=0}
    lastTap=now}
  dlg.addEventListener('pointerup',up);dlg.addEventListener('pointercancel',up);
  ['touchstart','touchmove','touchend','click'].forEach(function(t){dlg.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
  addEventListener('resize',function(){if(dlg.open)fit()});
  addEventListener('hashchange',function(){if(dlg.open)dlg.close()});
}
function open(shot){
  if(!dlg)build();if(dlg.open)return;from=shot;out(shot);
  pic.innerHTML='';pic.style.backgroundImage='url("'+full(shot)+'")';pic.appendChild(layer(shot));
  pic.setAttribute('aria-label',shot.getAttribute('aria-label'));shut.setAttribute('aria-label',en()?'Close':'Закрыть');
  d.documentElement.style.overflow='hidden';dlg.showModal();fit();pic.focus({preventScroll:true})}

function out(shot){shot.classList.remove('zooming');var z=shot.querySelector('.zs');if(z)z.style.transform=''}
function move(shot,e){
  if(e.pointerType!=='mouse'||calm.matches||!fine.matches)return;
  var z=shot.querySelector('.zs'),r=shot.getBoundingClientRect();
  if(!z){z=d.createElement('span');z.className='zs';z.setAttribute('aria-hidden','true');z.style.backgroundImage='url("'+full(shot)+'")';z.appendChild(layer(shot));shot.insertBefore(z,shot.querySelector('.zm'))}
  z.style.transformOrigin=clamp((e.clientX-r.left)/r.width*100,0,100)+'% '+clamp((e.clientY-r.top)/r.height*100,0,100)+'%';
  if(!shot.classList.contains('zooming')){z.offsetWidth;shot.classList.add('zooming')}
  z.style.transform='scale('+room(shot,r.width,2.4)+')'}

[].forEach.call(d.querySelectorAll('.shot[data-zoom]'),function(shot){
  shot.tabIndex=0;shot.setAttribute('role','button');label(shot);
  var b=d.createElement('span');b.className='zm';b.innerHTML=LENS;shot.appendChild(b);
  shot.addEventListener('pointerenter',function(e){move(shot,e)});
  shot.addEventListener('pointermove',function(e){move(shot,e)});
  shot.addEventListener('pointerleave',function(){out(shot)});
  shot.addEventListener('click',function(){if(!d.body.classList.contains('editing'))open(shot)});
  shot.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(shot)}})});
new MutationObserver(function(){[].forEach.call(d.querySelectorAll('.shot[data-zoom]'),label)}).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
})();
