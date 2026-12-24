/* Интерактивная схема user flow Last Bite в .flow[data-flow="lastbite"].
   Рисуется на лету и при повторном запуске на сохранённом HTML собирается заново (без дублей). */
(function(){
  'use strict';
  var root0=document.querySelectorAll('.flow[data-flow="lastbite"]');
  if(!root0.length)return;

  /* ---------- тексты: [ru, en] ---------- */
  var UI={
    buyer:['Покупатель','Buyer'],cafe:['Кафе','Café'],path:['Чей путь показать','Whose journey to show'],
    zin:['Приблизить','Zoom in'],zout:['Отдалить','Zoom out'],fit:['Показать целиком','Show all'],
    full:['На весь экран','Full screen'],all:['Вся схема','Full diagram'],close:['Закрыть','Close'],
    branches:['Вся схема с ветками','Full diagram with branches'],done:['Готово','Done'],legend:['Обозначения','Legend'],
    canvas:['Схема пути. Стрелки двигают, плюс и минус меняют масштаб, ноль показывает целиком.',
            'User flow diagram. Arrow keys move, plus and minus zoom, zero shows everything.']
  };
  var LEGEND=[['step','Шаг','Step'],['entry','Вход в раздел','Section entry'],['buyer','Цель покупателя','Buyer goal'],
    ['cafe','Цель кафе','Café goal'],['service','Цель сервиса','Service goal'],['ask','Вопрос','Question'],
    ['ext','Переход наружу','Leaves the app'],['later','На потом','Later']];
  var FILL={step:'#fff',list:'#fff',later:'#fff',ask:'#fff',entry:'#ff6200',buyer:'#1b7a43',cafe:'#0b7476',service:'#6a3fc8',ext:'#bfe4ff'};
  var STROKE={step:'#cbc6c3',list:'#cbc6c3',ask:'#8d8784',later:'#6f6966',ext:'#7cc4f5'};

  /* ---------- сетка ---------- */
  var NW,COL,NH=72,ROW,PAD=48,HEAD=112,GAP=64;
  var phone=window.matchMedia('(max-width:600px)');
  /* на компьютере сетка узкая, чтобы весь ряд главного пути помещался в блок;
     на телефоне зазоры между узлами примерно в 1,4 раза больше; LANE: коридор связей между разделами, левее узлов и заголовков; PX: боковые поля раздела */
  function grid(){var p=phone.matches;NW=p?160:150;COL=p?244:172;ROW=p?128:112;PX=p?48:32;LANE=p?-108:-NW/2-16}
  function X(c){return c*COL}
  function Y(top,r){return top+HEAD+NH/2+r*ROW}
  var LANE,PX,SX=242,SW=128; /* SX, SW: боковая колонка вертикальной раскладки на телефоне */

  /* ---------- сборка схемы ---------- */
  function Scheme(){
    var d={nodes:[],edges:[],labels:[],secs:[],notes:[]},cur;
    d.n=function(type,c,y,ru,en,h,w){
      var n={type:type,x:X(c),y:y,w:w||(type==='ask'?Math.min(176,NW):NW),h:h||(type==='ask'?96:NH),t:[ru,en]};
      n.l=n.x-n.w/2;n.r=n.x+n.w/2;n.t0=n.y-n.h/2;n.b=n.y+n.h/2;
      d.nodes.push(n);cur.items.push([n.l,n.r,n.b]);return n;
    };
    /* hop: [x,y] пересечения на горизонтальном отрезке, там рисуется дужка */
    d.e=function(pts,dashed,hop){d.edges.push({p:pts,dashed:dashed,hop:hop})};
    /* прямая связь сверху вниз */
    d.v=function(a,b){d.e([[a.x,a.b],[b.x,b.t0]])};
    /* прямая связь слева направо */
    d.h=function(a,b){d.e([[a.r,a.y],[b.l,b.y]])};
    /* ветки от одного узла через общую вертикаль */
    d.fan=function(a,list){list.forEach(function(b){
      var bx=a.x+COL/2;
      d.e(b.y===a.y?[[a.r,a.y],[b.l,b.y]]:[[a.r,a.y],[bx,a.y],[bx,b.y],[b.l,b.y]],b.type==='later');
    })};
    /* связь между разделами: из цели направо, вниз по зазору и в начало следующего */
    d.link=function(a,b,top){var vx=a.x+COL/2,my=top-GAP/2;
      d.e([[a.r,a.y],[vx,a.y],[vx,my],[LANE,my],[LANE,b.y],[b.l,b.y]])};
    d.lab=function(ru,en,x,y,align){d.labels.push({t:[ru,en],x:x,y:y,a:align||'l'});cur.items.push([x,x,y+20])};
    d.note=function(ru,en,x,y,w){d.notes.push({t:[ru,en],x:x,y:y,w:w});cur.items.push([x,x+w,y+40])};
    d.sec=function(ru,en,top){cur={t:[ru,en],y:top,items:[]};d.secs.push(cur);return cur};
    /* подложка по содержимому: по 48 со всех сторон; возвращает низ раздела */
    d.fit=function(sec){
      var l=Math.min.apply(null,sec.items.map(function(i){return i[0]})),r=Math.max.apply(null,sec.items.map(function(i){return i[1]}));
      sec.x=l-PX;sec.w=r-l+PX*2;sec.h=Math.max.apply(null,sec.items.map(function(i){return i[2]}))+PAD-sec.y;
      return sec.y+sec.h;
    };
    d.box=function(){
      var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
      d.secs.forEach(function(s){x0=Math.min(x0,s.x);y0=Math.min(y0,s.y);x1=Math.max(x1,s.x+s.w);y1=Math.max(y1,s.y+s.h)});
      return{x:x0,y:y0,w:x1-x0,h:y1-y0};
    };
    return d;
  }

  function buyer(){
    var d=Scheme(),T,n=d.n;
    /* регистрация */
    T=0;var r0=Y(T,0),r1=Y(T,1),r2=Y(T,2);
    var sign=d.sec('Регистрация','Sign-up',T);
    var reg=n('entry',0,r0,'Регистрация','Sign up'),
      hello=n('step',1,r0,'Приветственный экран','Welcome screen'),
      data=n('step',2,r0,'Ввод данных','Enter details'),
      mail=n('step',3,r0,'Подтверждение почты','Email confirmation'),
      done=n('buyer',4,r0,'Регистрация завершена','Sign-up complete'),
      skip=n('step',3,r1,'Можно пройти дальше без почты','You can continue without email'),
      later=n('step',3,r2,'В профиле можно подтвердить почту позже','Email can be confirmed later in the profile',96);
    d.h(reg,hello);d.h(hello,data);d.h(data,mail);d.h(mail,done);
    d.e([[data.x,data.b],[data.x,r1],[skip.l,r1]]);
    d.e([[skip.r,r1],[done.x,r1],[done.x,done.b]]);
    d.e([[skip.x,skip.b],[later.x,later.t0]]);

    var signEnd=d.fit(sign);

    /* аккаунт: правее, чтобы линия от регистрации была прямой */
    var ac=phone.matches?7.25:7.9;
    var account=d.sec('Аккаунт','Account',0);
    var acc=n('entry',ac,r0,'Аккаунт','Account'),
      me=n('step',ac+1,Y(0,0),'Личные данные','Personal details'),
      ops=n('step',ac+1,Y(0,1),'История операций','Transaction history'),
      set=n('step',ac+1,Y(0,2),'Настройки','Settings'),
      del=n('step',ac+1,Y(0,3),'Удалить аккаунт','Delete account'),
      out=n('step',ac+1,Y(0,4),'Выход','Log out');
    d.fan(acc,[me,ops,set,del,out]);
    d.fan(set,[n('step',ac+2,Y(0,1),'Правила сервиса','Terms of service'),n('step',ac+2,Y(0,2),'Смена языка','Change language'),n('step',ac+2,Y(0,3),'Вопросы и ответы','Questions and answers')]);
    d.h(done,acc);
    d.fit(account);

    /* поиск и бронь */
    T=signEnd+GAP;r0=Y(T,0);r1=Y(T,1);r2=Y(T,2);
    var search=d.sec('Поиск и бронь','Search and booking',T);
    var map,found,NOTE=['Поиск ограничен расстоянием, чтобы за едой ходили пешком','Search is limited by distance, so people walk to pick up food'];
    if(phone.matches){
      /* телефон: главный путь сверху вниз, вопросы сбоку */
      var side=SX/COL;
      map=n('entry',0,r0,'Карта','Map');
      var pick=n('step',0,r1,'Выбор продукта','Choose a product'),
        card=n('step',0,r2,'Карточка предложения','Offer details'),
        book=n('step',0,Y(T,3),'Бронирование и количество','Book and choose quantity'),
        pay=n('step',0,Y(T,4),'Способ оплаты','Payment method'),
        res=n('ask',0,Y(T,5),'Результат оплаты','Payment result');
      found=n('buyer',0,Y(T,6.4),'Нашёл товар','Found the food');
      var claim=n('ask',side,r2,'Жалоба?','Complaint?',0,SW),
        again=n('ask',side,res.y,'Повторить?','Try again?',0,SW);
      d.v(map,pick);d.v(pick,card);d.v(card,book);d.v(book,pay);d.v(pay,res);d.v(res,found);
      d.lab('Успех','Success',10,found.t0-32);
      d.h(card,claim);
      d.e([[claim.x,claim.t0],[claim.x,r1],[pick.r,r1]]);
      d.lab('Да','Yes',claim.x+10,r1+14);
      d.e([[claim.x,claim.b],[claim.x,book.y],[book.r,book.y]]);
      d.lab('Нет','No',claim.x+10,claim.b+10);
      d.h(res,again);
      d.lab('Ошибка','Failed',(res.r+again.l)/2,res.y-24,'c');
      d.e([[again.x,again.t0],[again.x,pay.y],[pay.r,pay.y]]);
      d.lab('Повтор','Retry',again.x+8,pay.y+22);
      var cy=again.b+26,lx=map.l-20;
      d.e([[again.x,again.b],[again.x,cy],[lx,cy],[lx,card.y],[card.l,card.y]],false,[0,cy]);
      d.lab('Отмена','Cancel',again.x-8,cy+5,'r');
      d.note(NOTE[0],NOTE[1],104,r0-30,200);
    }else{
      map=n('entry',0,r0,'Карта','Map');
      var pick=n('step',1,r0,'Выбор продукта','Choose a product'),
        card=n('step',2,r0,'Карточка предложения','Offer details'),
        book=n('step',3,r0,'Бронирование и количество','Book and choose quantity'),
        pay=n('step',4,r0,'Способ оплаты','Payment method'),
        res=n('ask',5,r0,'Результат оплаты','Payment result');
      found=n('buyer',6.3,r0,'Нашёл товар','Found the food');
      var again=n('ask',5,r2,'Повторить?','Try again?'),
        claim=n('ask',2,r1,'Жалоба?','Complaint?');
      d.h(map,pick);d.h(pick,card);d.h(card,book);d.h(book,pay);d.h(pay,res);d.h(res,found);
      d.lab('Успех','Success',(res.r+found.l)/2,r0-24,'c');
      d.v(res,again);
      d.lab('Ошибка','Failed',res.x+10,(res.b+again.t0)/2-10);
      d.e([[again.l,r2],[pay.x,r2],[pay.x,pay.b]]);
      d.lab('Повтор','Retry',again.l-8,r2-24,'r');
      var cy=again.b+24,vx=book.x-40,uy=card.b+20,ux=card.r-32;
      d.e([[again.x,again.b],[again.x,cy],[vx,cy],[vx,uy],[ux,uy],[ux,card.b]]);
      d.lab('Отмена','Cancel',again.x-NW/2,cy+6,'r');
      d.v(card,claim);
      d.e([[claim.r,r1],[book.x,r1],[book.x,book.b]],false,[vx,r1]);
      d.lab('Нет','No',claim.r+6,r1-24);
      d.e([[claim.l,r1],[pick.x,r1],[pick.x,pick.b]]);
      d.lab('Да','Yes',claim.l-8,r1-24,'r');
      d.note(NOTE[0],NOTE[1],map.l,r2+16,NW+COL);
    }
    d.start=map;d.startSec=search;d.main=[map,pick,card,book,pay,found];
    d.link(done,map,T);

    /* моя бронь */
    T=d.fit(search)+GAP;r0=Y(T,0);
    var booking=d.sec('Моя бронь','My booking',T);
    var list=n('entry',0,r0,'Брони и история','Bookings and history'),
      mine=n('step',1,r0,'Моя бронь','My booking'),
      cancel=n('step',2,Y(T,0),'Отменить бронь','Cancel booking'),
      call=n('step',2,Y(T,1),'Позвонить','Call'),
      route=n('step',2,Y(T,2),'Построить маршрут','Get directions'),
      qr=n('step',2,Y(T,3),'QR-код','QR code'),
      chat=n('later',2,Y(T,4),'Чат','Chat'),
      sure=n('ask',3,r0,'Вы уверены?','Are you sure?'),
      why=n('step',phone.matches?4:4.2,r0,'Список причин','List of reasons'),
      see=n('cafe',phone.matches?5:5.2,r0,'Кафе видит, почему отказались','The café sees why people cancelled');
    d.link(found,list,T);
    d.h(list,mine);d.fan(mine,[cancel,call,route,qr,chat]);
    d.h(cancel,sure);d.h(sure,why);d.h(why,see);
    d.lab('Да','Yes',(sure.r+why.l)/2-4,r0-24,'c');
    var ny=sure.t0-12;
    d.e([[sure.x,sure.t0],[sure.x,ny],[mine.x,ny],[mine.x,mine.t0]]);
    d.lab('Нет','No',sure.x+10,ny-10);
    d.h(call,n('ext',3,call.y,'Телефон','Phone'));
    d.h(route,n('ext',3,route.y,'Карты','Maps'));
    d.h(qr,n('buyer',3,qr.y,'Забрал товар','Picked up the food'));
    d.h(chat,n('service',3,chat.y,'Покупателю удобнее','Easier for the buyer'));
    d.fit(booking);
    return d;
  }

  function cafe(){
    var d=Scheme(),T=0,n=d.n,r0=Y(T,0),r1=Y(T,1);
    var sign=d.sec('Регистрация кафе','Café sign-up',T);
    var reg=n('entry',0,r0,'Регистрация кафе','Café sign-up'),
      has=n('step',1,r0,'Аккаунт уже есть','Already have an account'),
      nw=n('step',1,r1,'Новый пользователь','New user'),
      pw=n('step',2,r0,'Ввести пароль','Enter password'),
      np=n('step',2,r1,'Придумать пароль','Create password'),
      docs=n('step',3,r0,'Загрузка документов','Upload documents'),
      done=n('cafe',4,r0,'Регистрация завершена','Sign-up complete');
    d.fan(reg,[has,nw]);d.h(has,pw);d.h(nw,np);d.h(pw,docs);d.h(docs,done);
    d.e([[np.r,r1],[np.x+COL/2,r1],[np.x+COL/2,r0],[docs.l,r0]]);

    T=d.fit(sign)+GAP;r0=Y(T,0)+20;
    var offer=d.sec('Предложение','Offer',T);
    var make,told,FA=[['Заголовок','Описание','Время','Цена'],['Title','Description','Time','Price']],
      FB=[['Заголовок','Описание','Время: у покупателя минимум час','Количество','Старая и новая цена'],
        ['Title','Description','Time: the buyer gets at least an hour','Quantity','Old and new price']];
    make=n('entry',0,r0,'Создать предложение','Create an offer');
    d.start=make;d.startSec=offer;
    d.link(done,make,T);
    if(phone.matches){
      var side=SX/COL,pack=n('step',0,r0+128,'Пакет','Surprise bag'),
        custom=n('step',side,r0+128,'Кастом','Custom',0,150),
        f1=n('list',0,r0+260,FA[0],FA[1],112),
        f2=n('list',side,r0+304,FB[0],FB[1],200,150);
      told=n('cafe',0,f2.b+52,'Рассказало о продукте','Told people about the food');
      d.v(make,pack);d.e([[make.r,r0],[custom.x,r0],[custom.x,custom.t0]]);
      d.v(pack,f1);d.v(custom,f2);d.v(f1,told);
      d.e([[f2.x,f2.b],[f2.x,told.y],[told.r,told.y]]);
    }else{
      var pack=n('step',1,r0,'Пакет','Surprise bag'),
        custom=n('step',1,r0+184,'Кастом','Custom'),
        f1=n('list',2,r0,FA[0],FA[1],112),
        f2=n('list',2,r0+184,FB[0],FB[1],200);
      told=n('cafe',3,r0,'Рассказало о продукте','Told people about the food');
      d.fan(make,[pack,custom]);d.h(pack,f1);d.h(custom,f2);d.h(f1,told);
      d.e([[f2.r,f2.y],[told.x,f2.y],[told.x,told.b]]);
    }

    d.main=[make,f1,told];

    T=d.fit(offer)+GAP;r0=Y(T,0);
    var issue=d.sec('Выдача','Pick-up',T);
    var deals=n('entry',0,r0,'Сделки и история','Deals and history'),
      find=n('later',1,r0,'Поиск сделки по клиенту или товару','Find a deal by customer or item'),
      scan=n('step',2,r0,'Сканировать QR','Scan QR'),
      calm=n('cafe',3,r0,'Кассир почти не отвлекается','The cashier is barely distracted'),
      sold=n('cafe',4,r0,'Продало товар','Sold the food'),
      stop=n('step',1,Y(T,1),'Отменить сделку','Cancel deal'),
      why=n('step',2,Y(T,1),'Список причин','List of reasons'),
      his=n('step',1,Y(T,2),'История операций','Transaction history'),
      det=n('step',2,Y(T,2),'Детали операции','Transaction details');
    /* на телефоне справа в узел уже входит ветка, поэтому выходим снизу */
    if(phone.matches)d.e([[told.x,told.b],[told.x,T-GAP/2],[LANE,T-GAP/2],[LANE,deals.y],[deals.l,deals.y]]);
    else d.link(told,deals,T);
    d.fan(deals,[find,stop,his]);d.h(find,scan);d.h(scan,calm);d.h(calm,sold);d.h(stop,why);d.h(his,det);

    T=d.fit(issue)+GAP;r0=Y(T,0);
    var account=d.sec('Аккаунт кафе','Café account',T);
    var acc=n('entry',0,r0,'Аккаунт кафе','Café account'),
      staff=n('step',1,Y(T,0),'Сотрудники','Staff'),
      br=n('step',1,Y(T,1),'Филиалы','Branches'),
      set=n('step',1,Y(T,2),'Настройки','Settings'),
      an=n('later',1,Y(T,3),'Аналитика','Analytics'),
      out=n('step',1,Y(T,4),'Выход','Log out');
    d.fan(acc,[staff,br,set,an,out]);
    d.fan(set,[n('step',2,Y(T,2),'Правила сервиса','Terms of service'),n('step',2,Y(T,3),'Смена языка','Change language')]);
    d.fit(account);
    return d;
  }

  /* ---------- рисование ---------- */
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  function rounded(p,hop){
    var s='M'+p[0][0]+' '+p[0][1];
    function bridge(a,b){
      if(!hop||a[1]!==hop[1]||b[1]!==hop[1]||(a[0]-hop[0])*(b[0]-hop[0])>=0)return;
      var k=b[0]>a[0]?1:-1;
      s+=' L'+(hop[0]-8*k)+' '+hop[1]+' A8 8 0 0 '+(k>0?1:0)+' '+(hop[0]+8*k)+' '+hop[1];
    }
    for(var i=1;i<p.length-1;i++){
      bridge(p[i-1],p[i]);
      var a=p[i-1],b=p[i],c=p[i+1];
      var l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(10,l1/2,l2/2);
      s+=' L'+(b[0]-(b[0]-a[0])/l1*r)+' '+(b[1]-(b[1]-a[1])/l1*r)+' Q'+b[0]+' '+b[1]+' '+(b[0]+(c[0]-b[0])/l2*r)+' '+(b[1]+(c[1]-b[1])/l2*r);
    }
    var z=p[p.length-1];bridge(p[p.length-2],z);return s+' L'+z[0]+' '+z[1];
  }
  function arrow(p){
    var z=p[p.length-1],a=p[p.length-2],l=Math.hypot(z[0]-a[0],z[1]-a[1]),ux=(z[0]-a[0])/l,uy=(z[1]-a[1])/l;
    return'M'+(z[0]-ux*8-uy*5)+' '+(z[1]-uy*8+ux*5)+' L'+z[0]+' '+z[1]+' L'+(z[0]-ux*8+uy*5)+' '+(z[1]-uy*8-ux*5);
  }
  function shape(type,x,y,w,h){
    var a=' fill="'+FILL[type]+'"'+(STROKE[type]?' stroke="'+STROKE[type]+'" stroke-width="'+(type==='later'?2:1.5)+'"':'')+(type==='later'?' stroke-dasharray="6 5"':'');
    if(type==='ask')return'<path'+a+' stroke-linejoin="round" d="M'+x+' '+(y+h/2)+'L'+(x+w/2)+' '+y+'L'+(x+w)+' '+(y+h/2)+'L'+(x+w/2)+' '+(y+h)+'Z"/>';
    if(type==='ext'){var t=Math.min(20,w*.3);return'<path'+a+' stroke-linejoin="round" d="M'+x+' '+y+'H'+(x+w-t)+'L'+(x+w)+' '+(y+h/2)+'L'+(x+w-t)+' '+(y+h)+'H'+x+'Z"/>'}
    var r=(type==='buyer'||type==='cafe'||type==='service')?h/2:Math.min(12,h/3);
    return'<rect'+a+' x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  }
  function draw(d,i){
    var b=d.box(),h='';
    var svg='<svg aria-hidden="true" style="left:'+b.x+'px;top:'+b.y+'px" width="'+b.w+'" height="'+b.h+'" viewBox="'+b.x+' '+b.y+' '+b.w+' '+b.h+'">';
    d.secs.forEach(function(s){svg+='<rect x="'+s.x+'" y="'+s.y+'" width="'+s.w+'" height="'+s.h+'" rx="20" fill="#e9e6e3"/>'});
    /* пунктирные первыми: общий ствол веток остаётся сплошным */
    d.edges.slice().sort(function(a,b){return!!b.dashed-!!a.dashed}).forEach(function(e){
      svg+='<g fill="none" stroke="#5d5855" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="fl-edge" d="'+rounded(e.p,e.hop)+'"'+(e.dashed?' stroke-dasharray="6 6"':'')+'/><path d="'+arrow(e.p)+'"/></g>';
    });
    d.nodes.forEach(function(n){svg+=shape(n.type,n.l,n.t0,n.w,n.h)});
    h+=svg+'</svg>';
    d.secs.forEach(function(s){h+='<div class="fl-title" style="left:'+(s.x+PX)+'px;top:'+(s.y+PAD)+'px">'+esc(s.t[i])+'</div>'});
    d.nodes.forEach(function(n){
      var text=n.type==='list'?'<span>'+n.t[i].map(function(t){return'<span>'+esc(t)+'</span>'}).join('')+'</span>':'<span>'+esc(n.t[i])+'</span>';
      h+='<div class="fl-t fl-'+n.type+'" style="left:'+n.l+'px;top:'+n.t0+'px;width:'+n.w+'px;height:'+n.h+'px">'+text+'</div>';
    });
    d.labels.forEach(function(l){
      var shift=l.a==='r'?'translateX(-100%)':l.a==='c'?'translateX(-50%)':'none';
      h+='<div class="fl-lab" style="left:'+l.x+'px;top:'+l.y+'px;transform:'+shift+'">'+esc(l.t[i])+'</div>';
    });
    d.notes.forEach(function(o){h+='<div class="fl-note" style="left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px">'+esc(o.t[i])+'</div>'});
    return h;
  }

  function icon(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
  var ICON={zout:icon('<path d="M5 12h14"/>'),zin:icon('<path d="M5 12h14M12 5v14"/>'),
    fit:icon('<rect x="8" y="8" width="8" height="8" rx="1"/><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>'),
    full:icon('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>'),close:icon('<path d="M6 6l12 12M18 6L6 18"/>')};

  /* ---------- один блок ---------- */
  var RUBBER=.55,MINTEXT=.875,MAXS=2;
  function band(o,dim){return o*dim*RUBBER/(dim+RUBBER*o)}
  function unband(r,dim){r=Math.min(r,dim*.95);return r*dim/(RUBBER*(dim-r))}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

  function init(root){
    if(root.__flow)return;root.__flow=true;
    var still=window.matchMedia('(prefers-reduced-motion: reduce)');
    grid();
    var data={buyer:buyer(),cafe:cafe()},side='buyer';
    var x=0,y=0,s=1,vw=0,vh=0,raf=0,target=null,touched=false,full=false,saved=null;

    root.innerHTML='<div class="fl-box">'
      +'<div class="fl-head"><div class="fl-head-t"></div><button type="button" class="fl-done"></button></div>'
      +'<div class="fl-bar"><div class="fl-seg" role="group" data-v="buyer"><button type="button" data-side="buyer"></button><button type="button" data-side="cafe"></button></div>'
      +'<div class="fl-tools">'+['zout','zin','fit','full'].map(function(k){return'<button type="button" data-act="'+k+'">'+ICON[k]+'</button>'}).join('')+'</div></div>'
      +'<div class="fl-canvas"><div class="fl-view" tabindex="0" role="group"><div class="fl-world"></div></div></div>'
      +'<div class="fl-path"></div><button type="button" class="fl-more"></button>'
      +'<div class="fl-foot"><button type="button" class="fl-lbtn" aria-haspopup="dialog"></button></div>'
      +'<ul class="fl-legend"></ul></div>'
      +'<dialog class="fl-full"><button type="button" class="fl-close">'+ICON.close+'</button>'
      +'<div class="fl-wrap"><div class="fl-scrim"></div><div class="fl-sheet" role="dialog" aria-modal="true" tabindex="-1"><div class="fl-grab"></div><ul></ul></div></div></dialog>';
    function q(sel){return root.querySelector(sel)}
    var box=q('.fl-box'),view=q('.fl-view'),world=q('.fl-world'),seg=q('.fl-seg'),dlg=q('.fl-full'),
        legend=q('.fl-legend'),closeBtn=q('.fl-close'),fullBtn=q('[data-act="full"]'),moreBtn=q('.fl-more'),opener=fullBtn,
        path=q('.fl-path'),headT=q('.fl-head-t'),doneBtn=q('.fl-done'),legendBtn=q('.fl-lbtn'),
        wrap=q('.fl-wrap'),scrim=q('.fl-scrim'),sheet=q('.fl-sheet'),sheetList=q('.fl-sheet ul');

    function lang(){return document.documentElement.lang==='en'?1:0}
    function label(){
      var i=lang();
      seg.setAttribute('aria-label',UI.path[i]);
      seg.querySelectorAll('button').forEach(function(b){var k=b.getAttribute('data-side');b.textContent=UI[k][i];b.setAttribute('aria-pressed',k===side)});
      seg.setAttribute('data-v',side);
      ['zout','zin','fit','full'].forEach(function(k){var b=q('[data-act="'+k+'"]');b.setAttribute('aria-label',UI[k][i]);b.setAttribute('data-tip',UI[k][i])});
      fullBtn.hidden=full;fullBtn.style.display=full?'none':'';
      moreBtn.textContent=UI.branches[i];
      headT.textContent=UI.all[i];doneBtn.textContent=UI.done[i];legendBtn.textContent=UI.legend[i];
      sheet.setAttribute('aria-label',UI.legend[i]);
      closeBtn.setAttribute('aria-label',UI.close[i]);
      dlg.setAttribute('aria-label',UI.full[i]);
      view.setAttribute('aria-label',UI.canvas[i]);
      world.innerHTML=draw(data[side],i);
      drawPath(i);
      fillLegend();
    }
    /* телефон, на странице: только главный путь, подписи из данных схемы */
    function drawPath(i){
      var d=data[side],note=d.notes[0];
      path.innerHTML='<div class="fl-pin"><div class="fl-ph">'+esc(d.startSec.t[i])+'</div>'
        +(note?'<div class="fl-pn">'+esc(note.t[i])+'</div>':'')
        +'<div class="fl-steps" role="list">'+d.main.map(function(n){
          var list=n.type==='list',t=list?n.t[i].map(function(w,k){return k?w.toLowerCase():w}).join(', '):n.t[i];
          return'<div role="listitem" class="fl-n fl-n-'+(list?'step':n.type)+'">'+esc(t)+'</div>';
        }).join('')+'</div></div>';
    }
    /* высота пути разная у вкладок: меняем плавно от текущей, вкладки сверху стоят */
    function growPath(from){
      path.style.transition='none';path.style.height='';
      var to=path.offsetHeight;
      if(still.matches||from===to){path.style.transition='';return}
      path.style.height=from+'px';path.offsetHeight;
      path.style.transition='';path.style.height=to+'px';
    }
    path.addEventListener('transitionend',function(e){if(e.target===path)path.style.height=''});
    /* только типы открытой вкладки, образцы рисуются теми же фигурами, что узлы;
       на компьютере высота по большей из двух, чтобы блок не прыгал */
    function fillLegend(){
      var i=lang();
      function items(k){
        var has={};data[k].nodes.forEach(function(n){has[n.type==='list'?'step':n.type]=true});
        return LEGEND.filter(function(l){return has[l[0]]}).map(function(l){
          return'<li><svg viewBox="0 0 28 18" aria-hidden="true">'+shape(l[0],1,1,26,16)+'</svg>'+esc(l[i+1])+'</li>';
        }).join('');
      }
      sheetList.innerHTML=items(side);
      legend.style.minHeight='';
      legend.innerHTML=items(side==='buyer'?'cafe':'buyer');
      var h=legend.offsetHeight;
      legend.innerHTML=items(side);
      legend.style.minHeight=Math.max(h,legend.offsetHeight)+'px';
    }

    /* ----- камера ----- */
    function apply(){world.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'}
    function fitView(){
      var b=data[side].box(),f=Math.min((vw-32)/b.w,(vh-32)/b.h,1);
      return{s:f,x:(vw-b.w*f)/2-b.x*f,y:(vh-b.h*f)/2-b.y*f};
    }
    function minS(){return Math.min(fitView().s,MINTEXT)}
    function range(sc){
      var b=data[side].box(),m=24;
      function ax(v,start,len){
        if(len*sc+m*2<=v){var c=(v-len*sc)/2-start*sc;return[c,c]}
        return[v-(start+len)*sc-m,-start*sc+m];
      }
      return{x:ax(vw,b.x,b.w),y:ax(vh,b.y,b.h)};
    }
    function bounded(t){var r=range(t.s);return{s:t.s,x:clamp(t.x,r.x[0],r.x[1]),y:clamp(t.y,r.y[0],r.y[1])}}

    /* старт с главного раздела пути (поиск, предложение); сверху выглядывает предыдущий, чтобы тянули вверх */
    function startView(){
      var d=data[side],from=d.start,sec=d.startSec,sc;
      var f=fitView();
      if(f.s>=MINTEXT)return f;
      /* телефон: самый мелкий читаемый масштаб, раздел по центру, главный путь идёт сверху вниз */
      if(phone.matches){
        sc=MINTEXT;
        var l=from.l-20,pw=(sec.x+sec.w-PX-l)*sc;
        return{s:sc,x:Math.max(8,(vw-pw)/2)-l*sc,y:24-sec.y*sc};
      }
      /* на компьютере раздел целиком с полями от 24, по центру; в узком окне не мельче читаемого и от левого края */
      sc=clamp((vw-48)/sec.w,MINTEXT,1);
      return{s:sc,x:Math.max(24,(vw-sec.w*sc)/2)-sec.x*sc,y:Math.min(104*sc,Math.max(16,vh-sec.h*sc-16))-sec.y*sc};
    }
    function stop(){if(raf)cancelAnimationFrame(raf);raf=0;target=null}
    function set(t){x=t.x;y=t.y;s=t.s;apply()}
    /* критически демпфированная пружина от текущего положения; x,y идут вместе с масштабом, точка зума стоит на месте */
    function glide(t){
      stop();
      if(still.matches){set(t);return}
      var from={x:x,y:y,s:s},t0=performance.now(),w=2*Math.PI/.35;
      target=t;
      raf=requestAnimationFrame(function step(now){
        var dt=Math.max(0,now-t0)/1000,p=1-(1+w*dt)*Math.exp(-w*dt);
        if(p>.999){raf=0;target=null;set(t);return}
        s=from.s*Math.pow(t.s/from.s,p);
        var u=Math.abs(t.s-from.s)>1e-4?(s-from.s)/(t.s-from.s):p;
        x=from.x+(t.x-from.x)*u;y=from.y+(t.y-from.y)*u;
        apply();raf=requestAnimationFrame(step);
      });
    }
    /* инерция: затухание как у прокрутки, за краем пружина обратно с той же скоростью */
    function fling(vx,vy){
      stop();
      if(still.matches){set(bounded({x:x,y:y,s:s}));return}
      var v={x:vx,y:vy},last=performance.now(),w=2*Math.PI/.4;
      raf=requestAnimationFrame(function step(now){
        var dt=clamp((now-last)/1000,0,.032),r=range(s),p={x:x,y:y},rest=true;last=now;
        ['x','y'].forEach(function(a){
          var to=clamp(p[a],r[a][0],r[a][1]);
          if(to!==p[a]){v[a]+=(-w*w*(p[a]-to)-2*w*v[a])*dt;p[a]+=v[a]*dt;
            if(Math.abs(p[a]-to)<.5&&Math.abs(v[a])<10){p[a]=to;v[a]=0}else rest=false}
          else{v[a]*=Math.pow(.998,dt*1000);p[a]+=v[a]*dt;if(Math.abs(v[a])>10)rest=false;else v[a]=0}
        });
        x=p.x;y=p.y;apply();
        raf=rest?0:requestAnimationFrame(step);
      });
    }
    function zoomTarget(f,px,py,base){
      var ns=clamp(base.s*f,minS(),MAXS),k=ns/base.s;
      return bounded({s:ns,x:px-(px-base.x)*k,y:py-(py-base.y)*k});
    }
    function zoomNow(f,px,py){stop();touched=true;set(zoomTarget(f,px,py,{x:x,y:y,s:s}))}
    function zoomStep(f){touched=true;glide(zoomTarget(f,vw/2,vh/2,target||{x:x,y:y,s:s}))}
    function move(dx,dy){touched=true;var b=target||{x:x,y:y,s:s};glide(bounded({s:b.s,x:b.x+dx,y:b.y+dy}))}
    function showAll(){touched=true;glide(fitView())}

    /* ----- размеры: считаются, когда блок виден ----- */
    function measure(){
      var w=view.clientWidth,h=view.clientHeight;
      if(!w||!h||(w===vw&&h===vh))return;
      var first=!vw,cx=(vw/2-x)/s,cy=(vh/2-y)/s;
      stop();vw=w;vh=h;fillLegend();
      if(first||!touched)set(startView());
      else set(bounded({s:s,x:vw/2-cx*s,y:vh/2-cy*s}));
    }

    /* ----- жесты ----- */
    var pts=new Map(),drag=null,pinch=null,down=null,tap=null;
    function doubleTap(p){
      touched=true;
      var base={x:x,y:y,s:s},to=s>MINTEXT*1.3?MINTEXT:MINTEXT*1.8;
      glide(zoomTarget(to/s,p.x,p.y,base));
    }
    function local(e){var r=view.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
    function raw(){
      var r=range(s);
      function inv(v,a,dim){return v<a[0]?a[0]-unband(a[0]-v,dim):v>a[1]?a[1]+unband(v-a[1],dim):v}
      return{x:inv(x,r.x,vw),y:inv(y,r.y,vh)};
    }
    function startDrag(p,claimed){
      var o=raw();
      drag={px:p.x,py:p.y,ox:o.x,oy:o.y,claimed:claimed,hist:[{x:p.x,y:p.y,t:performance.now()}]};
      if(claimed)view.classList.add('fl-drag');
    }
    function startPinch(){
      var a=Array.from(pts.values()),mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;
      pinch={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,s:s,wx:(mx-x)/s,wy:(my-y)/s};
      drag=null;
    }
    view.addEventListener('pointerdown',function(e){
      if(e.pointerType==='mouse'&&e.button!==0)return;
      stop();
      var p=local(e);pts.set(e.pointerId,p);
      down=full&&e.pointerType==='touch'&&pts.size===1?{x:p.x,y:p.y,t:performance.now()}:null;
      if(pts.size===2){
        touched=true;startPinch();
        pts.forEach(function(v,id){try{view.setPointerCapture(id)}catch(_){}});
      }else if(pts.size===1){
        /* палец на странице сначала может листать: захватываем только горизонтальное движение */
        var free=e.pointerType!=='touch'||full;
        startDrag(p,free);
        if(free)try{view.setPointerCapture(e.pointerId)}catch(_){}
      }
    });
    view.addEventListener('pointermove',function(e){
      if(!pts.has(e.pointerId))return;
      var p=local(e);pts.set(e.pointerId,p);
      if(pinch&&pts.size>=2){
        var a=Array.from(pts.values()),mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;
        var ns=pinch.s*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/pinch.d,lo=minS();
        if(ns>MAXS)ns=MAXS*Math.pow(ns/MAXS,.3);if(ns<lo)ns=lo*Math.pow(ns/lo,.3);
        s=ns;x=mx-pinch.wx*s;y=my-pinch.wy*s;apply();return;
      }
      if(!drag)return;
      var dx=p.x-drag.px,dy=p.y-drag.py;
      if(!drag.claimed){
        if(Math.hypot(dx,dy)<8)return;
        if(Math.abs(dy)>Math.abs(dx)){drag=null;return}
        drag.claimed=true;view.classList.add('fl-drag');
        try{view.setPointerCapture(e.pointerId)}catch(_){}
      }
      touched=true;
      var r=range(s),nx=drag.ox+dx,ny=drag.oy+dy;
      function edge(v,a,dim){return v<a[0]?a[0]-band(a[0]-v,dim):v>a[1]?a[1]+band(v-a[1],dim):v}
      x=edge(nx,r.x,vw);y=edge(ny,r.y,vh);apply();
      var now=performance.now();
      drag.hist.push({x:p.x,y:p.y,t:now});
      while(drag.hist.length>2&&now-drag.hist[0].t>100)drag.hist.shift();
    });
    function up(e){
      if(!pts.delete(e.pointerId))return;
      if(pinch){
        if(pts.size>=2){startPinch();return}
        pinch=null;
        if(pts.size===1){startDrag(Array.from(pts.values())[0],true);return}
        glide(bounded({s:clamp(s,minS(),MAXS),x:x,y:y}));return;
      }
      view.classList.remove('fl-drag');
      var vx=0,vy=0;
      if(drag&&drag.claimed&&e.type==='pointerup'){
        var h=drag.hist,a=h[0],z=h[h.length-1],dt=(z.t-a.t)/1000;
        if(dt>0&&performance.now()-z.t<80){vx=clamp((z.x-a.x)/dt,-4000,4000);vy=clamp((z.y-a.y)/dt,-4000,4000)}
      }
      drag=null;fling(vx,vy);
      if(down&&e.type==='pointerup'){
        var p=local(e),now=performance.now();
        if(now-down.t<250&&Math.hypot(p.x-down.x,p.y-down.y)<10){
          if(tap&&now-tap.t<350&&Math.hypot(p.x-tap.x,p.y-tap.y)<32){tap=null;doubleTap(p)}
          else tap={x:p.x,y:p.y,t:now};
        }
      }
    }
    view.addEventListener('pointerup',up);
    view.addEventListener('pointercancel',up);
    view.addEventListener('lostpointercapture',function(e){if(pts.has(e.pointerId)&&e.target===view&&!view.hasPointerCapture(e.pointerId))up(e)});
    view.addEventListener('dragstart',function(e){e.preventDefault()});
    view.addEventListener('touchmove',function(e){if(e.cancelable&&(e.touches.length>1||(drag&&drag.claimed)))e.preventDefault()},{passive:false});
    /* обычное колесо не трогаем; щипок тачпада приходит как колесо с ctrlKey */
    view.addEventListener('wheel',function(e){
      if(!e.ctrlKey&&!e.metaKey)return;
      e.preventDefault();
      var p=local(e),d=e.deltaY*(e.deltaMode===1?16:1);
      zoomNow(Math.exp(-clamp(d,-40,40)*.01),p.x,p.y);
    },{passive:false});
    /* щипок тачпада в Safari */
    var gs=1;
    view.addEventListener('gesturestart',function(e){e.preventDefault();gs=1});
    view.addEventListener('gesturechange',function(e){
      e.preventDefault();if(pts.size)return;
      var p=local(e);zoomNow(e.scale/gs,p.x,p.y);gs=e.scale;
    });
    view.addEventListener('keydown',function(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      var k=e.key,step=80;
      if(k==='ArrowLeft')move(step,0);else if(k==='ArrowRight')move(-step,0);
      else if(k==='ArrowUp')move(0,step);else if(k==='ArrowDown')move(0,-step);
      else if(k==='+'||k==='=')zoomStep(1.25);else if(k==='-'||k==='_')zoomStep(.8);
      else if(k==='0')showAll();else return;
      e.preventDefault();e.stopPropagation();
    });
    /* фокус клавиатурой не должен прокручивать содержимое холста */
    view.addEventListener('scroll',function(){view.scrollLeft=view.scrollTop=0});

    /* ----- кнопки ----- */
    seg.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||b.getAttribute('data-side')===side)return;
      var h=path.offsetHeight;
      stop();side=b.getAttribute('data-side');touched=false;label();
      if(h&&!full)growPath(h);
      if(vw)set(startView());
    });
    q('.fl-tools').addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      var a=b.getAttribute('data-act');
      if(a==='zin')zoomStep(1.25);else if(a==='zout')zoomStep(.8);else if(a==='fit')showAll();else open(fullBtn);
    });
    moreBtn.addEventListener('click',function(){open(moreBtn)});
    var lock='',anim=null,closing=false;
    /* телефон: экран выезжает снизу и уходит туда же, с текущего положения, если его перехватили */
    function slide(show,done){
      if(!phone.matches||still.matches||!dlg.animate){done();return}
      var from=anim?getComputedStyle(dlg).transform:'translateY('+(show?'100%':'0')+')';
      if(anim)anim.cancel();
      var a=anim=dlg.animate([{transform:from},{transform:'translateY('+(show?'0':'100%')+')'}],{duration:420,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'});
      a.onfinish=function(){if(anim!==a)return;anim=null;done();a.cancel()};
    }
    function open(from){
      if(full||!dlg.showModal)return;
      opener=from;closing=false;
      stop();saved={x:x,y:y,s:s,vw:vw,vh:vh,touched:touched};
      /* на телефоне полный экран начинается с начала пути */
      if(phone.matches){touched=false;vw=0}
      root.style.minHeight=root.offsetHeight+'px';
      path.style.height='';
      full=true;dlg.insertBefore(box,wrap);label();
      lock=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
      dlg.showModal();measure();view.focus({preventScroll:true});
      slide(true,function(){});
    }
    function finish(){
      if(!full)return;
      stop();full=false;closing=false;pts.clear();drag=pinch=null;
      if(anim){anim.cancel();anim=null}
      hideSheet();
      if(dlg.open)dlg.close();
      root.insertBefore(box,dlg);root.style.minHeight='';
      document.documentElement.style.overflow=lock;
      label();
      vw=view.clientWidth;vh=view.clientHeight;touched=saved.touched;
      if(vw===saved.vw)set(saved);else{vw=0;measure()}
      opener.focus({preventScroll:true});
    }
    function close(){
      if(!full||closing)return;
      closing=true;slide(false,finish);
    }

    /* ----- лист с обозначениями ----- */
    var sy=0,sraf=0,sdrag=null,sheetOn=false;
    function sheetSet(v){
      sy=v;var h=sheet.offsetHeight||1;
      sheet.style.transform='translateY('+v+'px)';
      scrim.style.opacity=clamp(1-v/h,0,1);
    }
    /* критически демпфированная пружина с начальной скоростью пальца */
    function sheetSpring(to,v,done){
      cancelAnimationFrame(sraf);
      if(still.matches){sheetSet(to);if(done)done();return}
      var w=2*Math.PI/.3,x0=sy-to,c=v+w*x0,t0=performance.now();
      sraf=requestAnimationFrame(function step(now){
        var t=Math.max(0,now-t0)/1000,d=(x0+c*t)*Math.exp(-w*t);
        if(t>.1&&Math.abs(d)<.5){sheetSet(to);if(done)done();return}
        sheetSet(to+d);sraf=requestAnimationFrame(step);
      });
    }
    function showSheet(){
      sheetOn=true;wrap.classList.add('fl-on');box.inert=true;
      sheetSet(still.matches?0:sheet.offsetHeight);sheetSpring(0,0);
      sheet.focus({preventScroll:true});
    }
    function hideSheet(){
      cancelAnimationFrame(sraf);sheetOn=false;sdrag=null;wrap.classList.remove('fl-on');box.inert=false;
    }
    function dropSheet(v){
      if(!sheetOn)return;
      sheetOn=false;
      sheetSpring(sheet.offsetHeight,v||0,function(){hideSheet();legendBtn.focus({preventScroll:true})});
    }
    legendBtn.addEventListener('click',showSheet);
    scrim.addEventListener('click',function(){dropSheet(0)});
    sheet.addEventListener('pointerdown',function(e){
      cancelAnimationFrame(sraf);sheetOn=true;
      sdrag={from:e.clientY-sy,hist:[{y:e.clientY,t:performance.now()}]};
      try{sheet.setPointerCapture(e.pointerId)}catch(_){}
    });
    sheet.addEventListener('pointermove',function(e){
      if(!sdrag)return;
      var v=e.clientY-sdrag.from,now=performance.now();
      sheetSet(v<0?-band(-v,sheet.offsetHeight):v);
      sdrag.hist.push({y:e.clientY,t:now});
      while(sdrag.hist.length>2&&now-sdrag.hist[0].t>100)sdrag.hist.shift();
    });
    function sheetUp(e){
      if(!sdrag)return;
      var h=sdrag.hist,a=h[0],z=h[h.length-1],dt=(z.t-a.t)/1000,v=0;
      if(e.type==='pointerup'&&dt>0&&performance.now()-z.t<80)v=clamp((z.y-a.y)/dt,-4000,4000);
      sdrag=null;
      /* куда долетит по инерции: ближе к низу — закрываем */
      if(sy+v*.2>sheet.offsetHeight*.4)dropSheet(v);else sheetSpring(0,v);
    }
    sheet.addEventListener('pointerup',sheetUp);
    sheet.addEventListener('pointercancel',sheetUp);

    function back(){if(wrap.classList.contains('fl-on'))dropSheet(0);else close()}
    moreBtn.addEventListener('click',function(){open(moreBtn)});
    closeBtn.addEventListener('click',close);
    doneBtn.addEventListener('click',close);
    dlg.addEventListener('cancel',function(e){e.preventDefault();back()});
    dlg.addEventListener('close',finish);
    dlg.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back()}});
    window.addEventListener('hashchange',finish);

    /* смена телефон/компьютер: другая сетка, собираем заново */
    function regrid(){finish();grid();data={buyer:buyer(),cafe:cafe()};stop();touched=false;vw=0;label();measure()}
    if(phone.addEventListener)phone.addEventListener('change',regrid);else phone.addListener(regrid);
    label();
    if(document.fonts)document.fonts.ready.then(fillLegend);
    new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if(window.ResizeObserver)new ResizeObserver(measure).observe(view);
    else window.addEventListener('resize',measure);
    measure();
  }

  root0.forEach(init);
})();
