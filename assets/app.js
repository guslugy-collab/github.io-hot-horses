(function(){
  "use strict";
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* ---------- PRELOADER (every page) ---------- */
  window.addEventListener('load',function(){
    setTimeout(function(){ var l=$('#loader'); if(l) l.classList.add('done'); },1200);
  });
  setTimeout(function(){ var l=$('#loader'); if(l) l.classList.add('done'); },3000);

  /* ---------- HERO SLIDESHOW (home only) ---------- */
  (function(){
    var slides=$$('.hero-slide'), dotsWrap=$('#heroDots');
    if(!slides.length||!dotsWrap) return;
    var cur=0, N=slides.length, timer=null;
    slides.forEach(function(_,i){
      var b=document.createElement('button'); b.setAttribute('aria-label','Кадр '+(i+1));
      if(i===0) b.className='active';
      b.addEventListener('click',function(){ go(i); restart(); });
      dotsWrap.appendChild(b);
    });
    var dots=$$('#heroDots button');
    function go(i){
      slides[cur].classList.remove('is-active'); dots[cur].classList.remove('active');
      cur=(i+N)%N;
      slides[cur].classList.add('is-active');
      void dots[cur].offsetWidth; dots[cur].classList.add('active');
    }
    function restart(){ if(timer) clearInterval(timer); if(!reduced) timer=setInterval(function(){go(cur+1)},6000); }
    restart();
  })();

  /* ---------- HEADER + PROGRESS ---------- */
  var header=$('#header'), progress=$('#progress');
  function onScroll(){
    var y=window.pageYOffset, h=document.documentElement.scrollHeight-window.innerHeight;
    if(progress) progress.style.width=(h>0?(y/h*100):0)+'%';
    if(header) header.classList.toggle('scrolled', y>40);
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* ---------- PARALLAX (hero / subhero) ---------- */
  if(!reduced){
    var hMedia=$('#heroMedia'), hInner=$('.hero-inner')||$('.subhero-inner'), vh=window.innerHeight;
    var ticking=false;
    window.addEventListener('resize',function(){ vh=window.innerHeight; });
    window.addEventListener('scroll',function(){
      if(ticking) return; ticking=true;
      requestAnimationFrame(function(){
        var y=window.pageYOffset;
        if(y<vh){
          if(hMedia) hMedia.style.transform='translateY('+(y*0.32)+'px)';
          if(hInner){ hInner.style.transform='translateY('+(y*0.14)+'px)'; hInner.style.opacity=Math.max(0,1-y/(vh*0.82)); }
        }
        ticking=false;
      });
    },{passive:true});
  }

  /* ---------- CURSOR GLOW ---------- */
  var glow=$('#glow');
  if(glow && matchMedia('(pointer:fine)').matches){
    window.addEventListener('mousemove',function(e){
      glow.style.left=e.clientX+'px'; glow.style.top=e.clientY+'px';
    });
  }

  /* ---------- REVEAL + COUNTERS ---------- */
  var io=new IntersectionObserver(function(ents){
    ents.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  },{threshold:0.12});
  $$('.reveal').forEach(function(el){ io.observe(el); });

  function animCount(el){
    var target=parseInt(el.dataset.count,10), suf=el.dataset.suffix||'', dur=1400, t0=null;
    function step(ts){ if(!t0)t0=ts; var p=Math.min((ts-t0)/dur,1); var e=1-Math.pow(1-p,3);
      el.textContent=Math.floor(e*target).toLocaleString('ru-RU')+suf; if(p<1)requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var cio=new IntersectionObserver(function(ents){
    ents.forEach(function(en){ if(en.isIntersecting){ animCount(en.target); cio.unobserve(en.target); } });
  },{threshold:0.5});
  $$('[data-count]').forEach(function(el){ cio.observe(el); });

  /* ---------- TOURS TABS (tours page) ---------- */
  var toursGrid=$('#toursGrid');
  if(toursGrid){
    var filterTours=function(f){
      $$('.tour',toursGrid).forEach(function(c,i){
        var ok=(f==='all'||c.dataset.cat===f);
        if(ok){ c.style.display=''; setTimeout(function(){c.classList.add('show')}, i*60); }
        else { c.classList.remove('show'); c.style.display='none'; }
      });
    };
    $$('#tourTabs .tab').forEach(function(t){
      t.addEventListener('click',function(){
        $$('#tourTabs .tab').forEach(function(x){x.classList.remove('active')});
        t.classList.add('active'); filterTours(t.dataset.f);
      });
    });
    var tio=new IntersectionObserver(function(ents){
      ents.forEach(function(en){ if(en.isIntersecting){ $$('.tour').forEach(function(c,i){ setTimeout(function(){c.classList.add('show')}, i*70); }); tio.disconnect(); } });
    },{threshold:0.05});
    tio.observe(toursGrid);
  }

  /* ---------- SCHEDULE (routes page) ---------- */
  var schedList=$('#schedList');
  if(schedList){
    var SCHED=[
      {d:'25.12 – 28.12',n:'Горнолыжный Архыз: 4 дня в сердце Кавказа',dur:'4 дня',cat:'winter',av:'free'},
      {d:'08.01 – 11.01',n:'Конный тур‑погружение «Зимний Архыз»',dur:'4 дня',cat:'winter',av:'free'},
      {d:'19.01 – 25.01',n:'Зимняя перезагрузка в горах Архыза',dur:'7 дней',cat:'winter',av:'last'},
      {d:'20.02 – 22.02',n:'Спокойный конный тур «Отдых в горах»',dur:'3 дня',cat:'winter',av:'free'},
      {d:'02.04 – 05.04',n:'Галопом по просторам Карачаево‑Черкесии',dur:'4 дня',cat:'summer',av:'free'},
      {d:'16.04 – 19.04',n:'Галопом по просторам (Предгорья + Архыз)',dur:'4 дня',cat:'summer',av:'last'},
      {d:'04.05 – 10.05',n:'Конный тур по Кавказским горам в Архызе',dur:'7 дней',cat:'summer',av:'free'},
      {d:'18.05 – 24.05',n:'Цветущая Джисса (Зеленчукская + Архыз)',dur:'7 дней',cat:'summer',av:'last'},
      {d:'13.07 – 18.07',n:'Контент‑тур «Дикие всадники»',dur:'6 дней',cat:'summer',av:'last'},
      {d:'23.07 – 26.07',n:'Тур‑разведка «Загеданское пятиозерье»',dur:'4 дня',cat:'summer',av:'last'},
      {d:'03.08 – 09.08',n:'Конный тур по Кавказским горам в Архызе',dur:'7 дней',cat:'summer',av:'free'},
      {d:'17.08 – 23.08',n:'Ожерелье озёр и Марухское ущелье',dur:'7 дней',cat:'summer',av:'none'},
      {d:'07.09 – 13.09',n:'Конный тур «По следам табуна»',dur:'7 дней',cat:'summer',av:'none'},
      {d:'01.10 – 04.10',n:'Яркая осень в Архызе',dur:'4 дня',cat:'summer',av:'free'},
      {d:'19.10 – 25.10',n:'Яркая осень в Архызе',dur:'7 дней',cat:'summer',av:'free'}
    ];
    var AVL={free:['Есть места','b-free'],last:['Мало мест','b-last'],none:['Мест нет','b-none']};
    var renderSched=function(f){
      schedList.innerHTML='';
      SCHED.filter(function(r){
        if(f==='all')return true; if(f==='winter')return r.cat==='winter';
        if(f==='summer')return r.cat==='summer'; if(f==='free')return r.av!=='none'; return true;
      }).forEach(function(r){
        var a=AVL[r.av];
        var row=document.createElement('div'); row.className='srow';
        row.innerHTML='<div class="sdate">'+r.d+' 2026</div><div class="sname">'+r.n+'</div><div class="sdur">'+r.dur+'</div><div class="sbadge '+a[1]+'">'+a[0]+'</div>';
        if(r.av!=='none') row.addEventListener('click',function(){ openModal(r.n); });
        else row.style.cursor='default';
        schedList.appendChild(row);
      });
    };
    $$('#schedFilters .sfil').forEach(function(b){
      b.addEventListener('click',function(){
        $$('#schedFilters .sfil').forEach(function(x){x.classList.remove('active')});
        b.classList.add('active'); renderSched(b.dataset.s);
      });
    });
    renderSched('all');
  }

  /* ---------- FAQ (about page) ---------- */
  var faqList=$('#faqList');
  if(faqList){
    var FAQ=[
      ['Подойдёт ли тур, если я новичок?','Да. У нас есть маршруты для любого уровня. Спокойные карачаевские кони, подробный инструктаж и инструкторы рядом — новички чувствуют себя уверенно уже к первому вечеру.'],
      ['А если я опытный всадник?','Для вас есть спецтуры с быстрыми аллюрами, новыми маршрутами, пиками и многодневными экспедициями с палатками. Скучать не придётся.'],
      ['Что если будет плохая погода?','Мы гибко подстраиваем программу под условия: заменяем маршруты, смещаем выезды. Безопасность гостей и лошадей всегда в приоритете.'],
      ['Я еду один — это нормально?','Абсолютно. Большинство наших гостей приезжают в одиночку и уезжают с новыми друзьями. Размещение и группа подбираются комфортно.'],
      ['Что включено в стоимость?','Трансфер из Минеральных Вод и обратно, проживание, питание, лошади, инструктаж, сопровождение и фото/видео на маршруте. Не входят только билеты до Минвод.'],
      ['Что взять с собой?','Удобную закрытую обувь, тёплые вещи (в горах прохладно даже летом), дождевик, головной убор и хорошее настроение. Полный список пришлём после брони.'],
      ['Безопасно ли на Кавказе?','Да. Регион спокойный и гостеприимный. Мы местные, знаем каждую тропу и людей вокруг — с нами вы под надёжным присмотром.'],
      ['Можно ли продлить пребывание?','Конечно. Расскажите о планах — организуем дополнительные дни, прогулки или проживание под ваш запрос.']
    ];
    FAQ.forEach(function(q,i){
      var el=document.createElement('div'); el.className='qa';
      el.innerHTML='<button class="qa-q">'+q[0]+'<span class="qa-icon"></span></button><div class="qa-a"><p>'+q[1]+'</p></div>';
      faqList.appendChild(el);
      var btn=$('.qa-q',el), ans=$('.qa-a',el);
      btn.addEventListener('click',function(){
        var open=el.classList.contains('open');
        $$('.qa',faqList).forEach(function(x){ x.classList.remove('open'); $('.qa-a',x).style.maxHeight=null; });
        if(!open){ el.classList.add('open'); ans.style.maxHeight=ans.scrollHeight+'px'; }
      });
    });
  }

  /* ---------- REVIEWS CAROUSEL (about page) ---------- */
  var track=$('#revTrack');
  if(track){
    var idx=0;
    var perView=function(){ return window.innerWidth<=720?1:(window.innerWidth<=1040?2:3); };
    var maxIdx=function(){ return Math.max(0, track.children.length-perView()); };
    var goRev=function(){
      idx=Math.max(0,Math.min(idx,maxIdx()));
      var card=track.children[0]; if(!card) return; var gap=24;
      var w=card.getBoundingClientRect().width+gap;
      track.style.transform='translateX('+(-idx*w)+'px)';
    };
    var rn=$('#revNext'), rp=$('#revPrev');
    if(rn) rn.addEventListener('click',function(){ idx=(idx>=maxIdx())?0:idx+1; goRev(); });
    if(rp) rp.addEventListener('click',function(){ idx=(idx<=0)?maxIdx():idx-1; goRev(); });
    window.addEventListener('resize',goRev);
    var revTimer=setInterval(function(){ idx=(idx>=maxIdx())?0:idx+1; goRev(); },5000);
    var revEl=$('.reviews'); if(revEl) revEl.addEventListener('mouseenter',function(){ clearInterval(revTimer); });
    goRev();
  }

  /* ---------- ROUTES EXPLORER (routes page) ---------- */
  var routesList=$('#routesList');
  if(routesList){
    var activateRoute=function(id){
      $$('#routesList .route-item').forEach(function(x){ x.classList.toggle('active', x.dataset.r===id); });
      $$('.map-pin').forEach(function(p){ p.classList.remove('on'); p.setAttribute('fill','#8FC6B9'); });
      $$('.rline').forEach(function(l){ l.classList.remove('on'); });
      $$('.map-label').forEach(function(l){ l.classList.remove('on'); });
      var pin=$('#p-'+id), lbl=$('#lbl-'+id), line=$('#line-'+id), halo=$('#mapHalo');
      if(pin){ pin.classList.add('on'); pin.setAttribute('fill','#C9A86A');
        if(halo){ halo.setAttribute('cx',pin.getAttribute('cx')); halo.setAttribute('cy',pin.getAttribute('cy')); halo.classList.add('on'); } }
      if(line) line.classList.add('on');
      if(lbl) lbl.classList.add('on');
    };
    $$('#routesList .route-item').forEach(function(it){
      it.addEventListener('mouseenter',function(){ activateRoute(it.dataset.r); });
      it.addEventListener('click',function(){ activateRoute(it.dataset.r); });
    });
  }

  /* ---------- MODAL (all pages) ---------- */
  var modal=$('#modal'), modalForm=$('#modalForm'), modalOk=$('#modalOk');
  function openModal(name){
    if(!modal) return;
    $('#modalTitle').textContent='Забронировать: '+(name||'тур');
    modalForm.style.display=''; modalOk.classList.remove('show'); modalForm.reset();
    modal.classList.add('open'); document.body.style.overflow='hidden';
  }
  window.__openModal = openModal;
  function closeModal(){ if(!modal) return; modal.classList.remove('open'); document.body.style.overflow=''; }
  $$('[data-book]').forEach(function(b){ b.addEventListener('click',function(){ openModal(b.dataset.book); }); });
  $$('[data-close]').forEach(function(b){ b.addEventListener('click',closeModal); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeModal(); });
  if(modalForm){
    modalForm.addEventListener('submit',function(e){
      e.preventDefault();
      if(!modalForm.name.value.trim()||!modalForm.phone.value.trim()){ return; }
      modalForm.style.display='none'; modalOk.classList.add('show');
      setTimeout(closeModal,2600);
    });
  }

  /* ---------- BOOKING FORM (contacts page) ---------- */
  var bookForm=$('#bookForm'), formOk=$('#formOk');
  if(bookForm){
    bookForm.addEventListener('submit',function(e){
      e.preventDefault();
      if(!bookForm.name.value.trim()||!bookForm.phone.value.trim()){
        [bookForm.name,bookForm.phone].forEach(function(f){ if(!f.value.trim()){ f.style.borderColor='#CE6E3C'; } });
        return;
      }
      bookForm.style.display='none'; formOk.classList.add('show');
    });
  }

  /* ---------- GALLERY LIGHTBOX (gallery page) ---------- */
  var ggrid=$('#ggrid'), lb=$('#lightbox'), lbImg=$('#lbImg');
  if(ggrid && lb){
    var gItems=$$('#ggrid .gitem'), gCur=0;
    var gSrcs=gItems.map(function(it){ return it.dataset.full; });
    var showLb=function(i){ gCur=(i+gSrcs.length)%gSrcs.length; lbImg.src=gSrcs[gCur]; };
    var openLb=function(i){ showLb(i); lb.classList.add('open'); document.body.style.overflow='hidden'; };
    var closeLb=function(){ lb.classList.remove('open'); document.body.style.overflow=''; };
    gItems.forEach(function(it,i){ it.addEventListener('click',function(){ openLb(i); }); });
    $$('[data-lbclose]').forEach(function(b){ b.addEventListener('click',closeLb); });
    var ln=$('#lbNext'), lp=$('#lbPrev');
    if(ln) ln.addEventListener('click',function(){ showLb(gCur+1); });
    if(lp) lp.addEventListener('click',function(){ showLb(gCur-1); });
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open')) return;
      if(e.key==='Escape') closeLb();
      if(e.key==='ArrowRight') showLb(gCur+1);
      if(e.key==='ArrowLeft') showLb(gCur-1);
    });
  }

  /* ---------- BURGER (all pages) ---------- */
  var burger=$('#burger'), menu=$('#menu');
  if(burger && menu){
    burger.addEventListener('click',function(){ burger.classList.toggle('open'); menu.classList.toggle('open'); });
    $$('#menu a').forEach(function(a){ a.addEventListener('click',function(){ burger.classList.remove('open'); menu.classList.remove('open'); }); });
  }

  /* ---------- MAGNETIC BUTTONS ---------- */
  if(matchMedia('(pointer:fine)').matches && !reduced){
    $$('.btn-gold,.nav-cta').forEach(function(b){
      b.addEventListener('mousemove',function(e){
        var r=b.getBoundingClientRect();
        var mx=(e.clientX-r.left-r.width/2)/r.width, my=(e.clientY-r.top-r.height/2)/r.height;
        b.style.transform='translate('+(mx*8)+'px,'+(my*8-2)+'px)';
      });
      b.addEventListener('mouseleave',function(){ b.style.transform=''; });
    });
  }
})();
