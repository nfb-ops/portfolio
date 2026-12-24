/* Переходы между страницами: обложка карточки вырастает в обложку кейса и возвращается назад.
   Страницу по-прежнему меняет route() из index.html — сюда его передаёт обработчик hashchange.
   Всё временное (имена, классы на <html>) снимается после перехода; в сохранённый HTML ничего не попадает. */
(function(){
  'use strict';
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)');
  var token=0,running=null,round=null,named=[],tweens=[],fall=null,last=null;
  var byEntry={},byView={},opener={},idx=0,shown=0;

  /* прокрутку возвращаем сами; перезагрузке оставляем браузерную */
  function manual(v){try{history.scrollRestoration=v?'manual':'auto'}catch(e){}}
  manual(true);
  window.addEventListener('pagehide',function(){manual(false)});
  window.addEventListener('pageshow',function(){manual(true)});
  function stamp(i){try{history.replaceState({go:i},'')}catch(e){}}
  function entry(){var s=history.state;return s&&typeof s.go==='number'?s.go:null}
  if(entry()===null)stamp(0);else idx=shown=entry();

  function curView(){return document.querySelector('main[id^="v-"]:not([hidden])')}
  function viewId(h){
    var v=h&&document.getElementById('v-'+h);if(v&&v.tagName==='MAIN')return v.id;
    /* ссылка на раздел внутри кейса (#teyca-posts) */
    var e=h&&document.getElementById(h),m=e&&e.closest('main[id^="v-"]');return m?m.id:'v-list';
  }
  /* у «Продукта» и «Графики» на общем списке своё место прокрутки */
  function place(view){return view.id==='v-list'?'v-list:'+(root.getAttribute('data-page')||''):view.id}
  function slugOf(view){return view.id==='v-list'?'':view.id.slice(2)}

  /* ---------- что растёт ---------- */
  /* носитель обложки для ссылки на кейс: карточка главного экрана, обложка в списке, «Следующий кейс» */
  function shareOf(a){
    if(a.classList.contains('hm-card'))return a;
    if(a.classList.contains('card'))return a.querySelector('.cover');
    var n=a.closest('.next');
    if(!n)return n;
    /* в плашке есть своя обложка — растёт она, нет (или спрятана) — вся плашка */
    var pics=n.querySelectorAll('[class*="cover"],picture img,img');
    for(var i=0;i<pics.length;i++)if(pics[i].getClientRects().length)return pics[i];
    return n;
  }
  function onScreen(el){
    if(!el||!el.getClientRects().length)return false;
    var r=el.getBoundingClientRect();
    var seen=Math.min(r.bottom,innerHeight)-Math.max(r.top,72);
    var side=Math.min(r.right,innerWidth)-Math.max(r.left,0);
    return seen>Math.min(r.height,innerHeight)*0.3&&side>r.width*0.5;
  }
  function find(view,slug,prefer){
    if(prefer&&view.contains(prefer)&&onScreen(prefer))return prefer;
    var list=view.querySelectorAll('.hm-card[href="#'+slug+'"],.card[href="#'+slug+'"],.next a[href="#'+slug+'"]');
    for(var i=0;i<list.length;i++){var s=shareOf(list[i]);if(onScreen(s))return s}
    return null;
  }
  function coverOf(view){var c=view.querySelector('.case-cover');return onScreen(c)?c:null}

  function name(el,n){el.style.viewTransitionName=n;named.push(el)}
  function unname(){
    named.forEach(function(el){el.style.viewTransitionName='';if(!el.getAttribute('style'))el.removeAttribute('style')});
    named=[];
  }
  function mode(m){root.classList.remove('go-shared','go-plain','go-fade','go-from-next','go-to-next','go-back','go-hm');if(m)root.classList.add('go-'+m)}
  /* подпись внутри карточки главного экрана — отдельный слой: гаснет сразу, а не растёт вместе с обложкой */
  function caption(el){
    if(!el.classList.contains('hm-card'))return;
    root.classList.add('go-hm');
    var t=el.querySelector('.hm-text');if(t)name(t,'go-cap');
  }
  /* в переходе участвует обложка кейса целиком: обе картинки кадрируем по центру, фон берём у неё */
  function anchor(el){
    if(!el)return;
    root.style.setProperty('--go-pos','50% 50%');
    /* светлую обложку с предметом на ровном фоне не кадрируем: картинка помещается целиком */
    root.style.setProperty('--go-fit',getComputedStyle(el).getPropertyValue('--fit').trim()||'cover');
    root.style.setProperty('--go-bg',getComputedStyle(el).backgroundColor);
  }
  function unanchor(){['--go-pos','--go-fit','--go-bg'].forEach(function(p){root.style.removeProperty(p)});if(!root.getAttribute('style'))root.removeAttribute('style')}

  /* ---------- согласование с входной анимацией страницы ---------- */
  function dropTweens(){
    var g=window.gsap;
    tweens.forEach(function(t){t.progress(1).kill()});
    if(g&&tweens.length)tweens.forEach(function(t){g.set(t.targets(),{clearProps:'transform,opacity'})});
    tweens=[];
  }
  /* общая обложка уже на месте: ей не нужно ни появляться, ни приближаться ещё раз */
  function still(el){
    var g=window.gsap;if(!g||!el)return;
    var all=[el].concat([].slice.call(el.querySelectorAll('img')));
    /* сначала довести до конца, потом снять: иначе отложенная первая отрисовка gEnter спрячет обложку заново */
    g.getTweensOf(all).forEach(function(t){t.progress(1).kill()});
    g.set(all,{clearProps:'transform,opacity,translate,rotate,scale'});
  }
  /* вернулись на прежнее место: всё уже видано, ничего не появляется заново */
  function settle(view){
    var g=window.gsap;if(!g)return;
    var words=view.querySelectorAll('h1 *,h2 *,.vis>.lbl *');
    g.getTweensOf(words).forEach(function(t){t.progress(1)});
    var els=view.querySelectorAll('.card,.pass,.block,.demo,.vis figcaption');
    if(els.length){g.killTweensOf(els);g.set(els,{opacity:1,y:0})}
    [].forEach.call(view.querySelectorAll('.card .cover img'),still);
    [].forEach.call(view.querySelectorAll('.vis figure.rv'),function(f){if(f.getBoundingClientRect().top<innerHeight)f.classList.remove('rv','rv-in')});
  }
  /* кейс открыт: коротко, каскадом — заголовок, потом текст */
  function cascade(view){
    var g=window.gsap;if(!g||view.id==='v-list')return;
    g.getTweensOf(view.querySelectorAll('h1 *')).forEach(function(t){t.duration(0.5).delay(0.18)});
    var items=[].filter.call(view.querySelectorAll('.pass .impact,.pass .meta>div'),function(el){
      return el.closest('.pass').getBoundingClientRect().top<=innerHeight*0.9&&el.getClientRects().length;
    });
    if(items.length)tweens.push(g.fromTo(items,{y:28,opacity:0},{y:0,opacity:1,duration:0.45,delay:0.26,stagger:0.05,ease:'power4.out',clearProps:'transform,opacity'}));
  }

  /* ---------- сам переход ---------- */
  function wait(p,ms){return Promise.race([p,new Promise(function(ok){setTimeout(ok,ms)})])}
  function reel(){return window.Reel}

  function nav(route){
    api.wired=true;
    var h=location.hash.replace('#','');
    var from=curView(),to=document.getElementById(viewId(h));
    var t=++token;

    /* позиция в истории: назад, вперёд или новый шаг */
    var st=entry(),back=st!==null&&st<idx,seen=st!==null&&st!==idx;
    var click=last&&Date.now()-last.time<1500&&last.href==='#'+h&&from.contains(last.a)?last:null;
    last=null;
    var y0=click?click.y:window.scrollY;
    byEntry[shown]=y0;byView[place(from)]=y0;
    if(st===null){idx++;stamp(idx)}else idx=st;

    var y=null;
    if(seen)y=byEntry[idx];
    else if(h==='cases'&&from!==to)y=byView['v-list:'+(root.getAttribute('data-page')||'')];
    var here=idx;

    if(running){running.skipTransition();running=null}
    if(fall){fall.cancel();fall=null}
    unname();unanchor();dropTweens();mode(null);
    if(round){round.cancel();round=null}

    function apply(){
      route();
      shown=here;
      if(y!=null)window.scrollTo({top:y,behavior:'instant'});
    }
    if(document.body.classList.contains('editing')||from===to){
      apply();if(reel())reel().start().then(function(){reel().release()});
      return;
    }

    /* что станет общей обложкой на старой странице */
    var fs=slugOf(from),ts=slugOf(to),src=null,dstOf=null,backward=false;
    var calm=reduce.matches;
    if(!calm){
      backward=ts===''||(back&&fs!=='');
      if(backward){
        if(fs){src=coverOf(from);dstOf=function(){return find(to,fs,opener[fs])}}
      }else{
        src=find(from,ts,click&&shareOf(click.a));
        if(src)opener[ts]=src;
        dstOf=function(){return coverOf(to)};
      }
    }

    var ready=null;
    function change(){
      apply();
      var dst=src&&dstOf?dstOf():null;
      still(dst);
      if(y!=null)settle(to);
      else if(!calm)cascade(to);
      if(calm)to.classList.remove('enter');
      ready=reel()?reel().start():null;
      return dst;
    }
    function done(){
      if(t!==token)return;
      running=null;unname();unanchor();mode(null);
      if(round){round.cancel();round=null}
      if(reel())reel().release();
    }

    if(!document.startViewTransition){plain(t,from,to,change,done,calm);return}

    var r0=src?getComputedStyle(src).borderTopLeftRadius:'0px',r1=r0;
    mode(calm?'fade':src?'shared':'plain');
    /* имя на переходе получает только ряд с меню: имя на всей шапке отрезало бы размытие от страницы под ним */
    var head=document.querySelector('header.top .wrap');
    if(head&&!calm)name(head,'go-head');
    if(src){
      name(src,'go-cover');caption(src);
      if(backward){root.classList.add('go-back');anchor(src)}
      if(src.classList.contains('next'))root.classList.add('go-from-next');
    }
    var vt=running=document.startViewTransition(function(){
      if(t!==token)return; /* уже кликнули дальше — страницу сменит следующий переход */
      named.forEach(function(el){if(el!==head)el.style.viewTransitionName=''});
      var dst=change();
      if(dst){
        r1=getComputedStyle(dst).borderTopLeftRadius;name(dst,'go-cover');caption(dst);
        if(!backward)anchor(dst);
        if(dst.classList.contains('next'))root.classList.add('go-to-next');
      }
      else if(src&&dstOf)mode('plain');
      /* даём ролику собрать первый кадр, но переход из-за него не задерживаем */
      return ready?wait(ready,180):undefined;
    });
    vt.ready.then(function(){
      if(t!==token||!src)return;
      var ease=getComputedStyle(root).getPropertyValue('--go-spring').trim();
      round=root.animate([{borderRadius:r0},{borderRadius:r1}],{duration:460,delay:80,easing:ease,fill:'both',pseudoElement:'::view-transition-group(go-cover)'});
    }).catch(function(){});
    vt.finished.then(done,done);
  }

  /* браузер без View Transitions: тот же смысл двумя короткими движениями */
  function plain(t,from,to,change,done,calm){
    function enter(){
      change();
      fall=to.animate(calm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(48px)'},{opacity:1,transform:'none'}],
        {duration:calm?150:420,easing:'cubic-bezier(.22,1,.36,1)'});
      fall.onfinish=function(){fall=null;done()};
    }
    if(calm){enter();return}
    fall=from.animate([{opacity:1,transform:'none'},{opacity:0.25,transform:'translateY(-20px)'}],{duration:130,easing:'ease-in',fill:'forwards'});
    var out=fall;
    out.onfinish=function(){out.cancel();if(t===token)enter()};
  }

  /* где были в момент клика (ссылка «#» прокручивает наверх ещё до смены страницы) */
  document.addEventListener('click',function(ev){
    var a=ev.target.closest&&ev.target.closest('a[href^="#"]');
    if(a)last={a:a,href:a.getAttribute('href'),y:window.scrollY,time:Date.now()};
  },true);
  /* картинки ролика грузим заранее, пока курсор на карточке */
  function warm(ev){
    var a=ev.target.closest&&ev.target.closest('a[href^="#"]');
    if(a&&reel()){var m=document.getElementById(viewId(a.getAttribute('href').slice(1))),r=m&&m.querySelector('.reel');if(r)reel().preload(r.dataset.reel)}
  }
  ['pointerover','touchstart','focusin'].forEach(function(e){document.addEventListener(e,warm,{passive:true})});

  var api=window.Go={nav:nav,wired:false};
})();
