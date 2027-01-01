(function(){
  var $ = function(s,c){ return (c||document).querySelector(s); };
  var $$ = function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  var intro = $('#intro'), site = $('#site'), nav = $('.nav');

  // Hero entrance: watch the intro, without touching its code.
  function arrive(){
    var gone = !intro || intro.classList.contains('hidden') || intro.classList.contains('fading');
    site.classList.toggle('site-in', gone);
  }
  if(intro) new MutationObserver(arrive).observe(intro, {attributes:true, attributeFilter:['class']});
  arrive();

  // Navigation
  var burger = $('.burger'), menu = $('.menu'), links = $$('.menu a');
  function setMenu(open){
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function(){ setMenu(!menu.classList.contains('open')); });
  links.concat($('.mark')).forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && menu.classList.contains('open')){ setMenu(false); burger.focus(); } });
  document.addEventListener('click', function(e){ if(!nav.contains(e.target)) setMenu(false); });

  var sections = $$('main section[id]');
  function onScroll(){
    nav.classList.toggle('solid', window.scrollY > 30);
    var id = sections[0].id, mark = window.innerHeight*.45;
    sections.forEach(function(s){ if(s.getBoundingClientRect().top <= mark) id = s.id; });
    if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = sections[sections.length-1].id;
    links.forEach(function(a){
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if(on) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Scroll reveals
  var targets = $$('.reveal, .line');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:.06, rootMargin:'0px 0px -6% 0px'});
    targets.forEach(function(t){ io.observe(t); });
  } else targets.forEach(function(t){ t.classList.add('in'); });

  // Project tabs
  var tabs = $$('.card');
  function select(i, focus){
    tabs.forEach(function(t,n){
      t.setAttribute('aria-selected', n === i);
      t.tabIndex = n === i ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = n !== i;
    });
    if(focus) tabs[i].focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click', function(){ select(i); });
    t.addEventListener('keydown', function(e){
      var step = {ArrowRight:1, ArrowLeft:-1}[e.key];
      if(step){ e.preventDefault(); select((i+step+tabs.length)%tabs.length, true); }
    });
  });
  select(0);

  // Skills: show where each one appears in the projects
  var list = $('.skills'), used = $('.used'), rest = used.textContent, pinned = null;
  function show(b){
    list.classList.toggle('picking', !!b);
    $$('.skill').forEach(function(s){ s.classList.toggle('on', s === b); });
    used.textContent = b ? b.textContent + ' — ' + (b.dataset.used || 'listed on my résumé.') : rest;
  }
  $$('.skill').forEach(function(b){
    b.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') show(b); });
    b.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse') show(pinned); });
    b.addEventListener('focus', function(){ show(b); });
    b.addEventListener('click', function(){ pinned = pinned === b ? null : b; b.setAttribute('aria-pressed', !!pinned); show(pinned); });
  });

  // Copy email
  var copy = $('#copyMail');
  copy.addEventListener('click', function(){
    var mail = copy.dataset.mail;
    function done(msg){ copy.textContent = msg; setTimeout(function(){ copy.textContent = 'Copy email'; }, 2200); }
    if(navigator.clipboard) navigator.clipboard.writeText(mail).then(function(){ done('Copied'); }, function(){ done('Select the address above'); });
    else done('Select the address above');
  });
})();
