(function(){
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- Language toggle ---------- */
  var langButtons = document.querySelectorAll('[data-set-lang]');
  var allLangEls = document.querySelectorAll('[data-lang]');

  function applyLang(lang){
    allLangEls.forEach(function(el){
      // Clear any inline override first, then hide only the non-matching language.
      // Clearing (rather than guessing a display value) always restores each
      // element's correct natural display (block, inline, flex item, table-cell, etc).
      el.style.display = '';
      if(el.getAttribute('data-lang') !== lang){
        el.style.display = 'none';
      }
    });
    document.documentElement.setAttribute('data-active-lang', lang);
    langButtons.forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-set-lang') === lang);
    });
  }

  langButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var lang = btn.getAttribute('data-set-lang');
      applyLang(lang);
      try{ localStorage.setItem('uc_lang', lang); }catch(e){}
    });
  });

  var initialLang = 'mk';
  try{
    var saved = localStorage.getItem('uc_lang');
    if(saved === 'en' || saved === 'mk'){ initialLang = saved; }
  }catch(e){}
  applyLang(initialLang);

  /* ---------- Header scroll state ---------- */
  var header = document.getElementById('site-header');
  var lastY = 0;
  function onScrollHeader(){
    header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScrollHeader, {passive:true});
  onScrollHeader();

  /* ---------- Barrel scroll gauge ---------- */
  var fillRect = document.getElementById('fillRect');
  function onScrollGauge(){
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    var totalH = 200;
    var newH = totalH * pct;
    fillRect.setAttribute('y', totalH - newH);
    fillRect.setAttribute('height', newH);
  }
  window.addEventListener('scroll', onScrollGauge, {passive:true});
  onScrollGauge();

  /* ---------- Mobile drawer ---------- */
  var burger = document.getElementById('burgerBtn');
  var drawer = document.getElementById('mobileDrawer');
  var closeDrawer = document.getElementById('closeDrawer');
  if(burger){
    burger.addEventListener('click', function(){ drawer.classList.add('open'); });
  }
  if(closeDrawer){
    closeDrawer.addEventListener('click', function(){ drawer.classList.remove('open'); });
  }
  drawer.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ drawer.classList.remove('open'); });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- Menu tabs ---------- */
  var tabs = document.querySelectorAll('.menu-tab');
  var panels = {
    cocktails: document.getElementById('panel-cocktails'),
    beer: document.getElementById('panel-beer'),
    food: document.getElementById('panel-food')
  };
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      var key = tab.getAttribute('data-tab');
      tabs.forEach(function(t){
        if(t.getAttribute('data-tab') === key){ t.classList.add('active'); }
        else { t.classList.remove('active'); }
      });
      Object.keys(panels).forEach(function(k){
        panels[k].classList.toggle('active', k === key);
      });
    });
  });

  /* ---------- Reservation form (client-side only, hardened) ---------- */
  var form = document.getElementById('reserveForm');
  var msg = document.getElementById('formMsg');

  function sanitize(str){
    return String(str).replace(/[<>]/g, '').trim().slice(0, 500);
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    msg.classList.remove('error');

    // Honeypot check — bots fill hidden fields, humans never do
    var honeypot = form.querySelector('#company').value;
    if(honeypot){
      msg.textContent = '';
      return; // silently drop likely-bot submissions
    }

    var name = sanitize(form.name.value);
    var phone = sanitize(form.phone.value);
    var date = form.date.value;
    var guests = parseInt(form.guests.value, 10);

    if(!name || name.length < 2){
      msg.textContent = 'Внеси го твоето име. / Please enter your name.';
      msg.classList.add('error');
      return;
    }
    if(!/^[0-9+\-\s]{6,20}$/.test(phone)){
      msg.textContent = 'Внеси валиден телефонски број. / Please enter a valid phone number.';
      msg.classList.add('error');
      return;
    }
    if(!date){
      msg.textContent = 'Одбери датум. / Please choose a date.';
      msg.classList.add('error');
      return;
    }
    if(!guests || guests < 1 || guests > 40){
      msg.textContent = 'Внеси број на гости (1–40). / Please enter number of guests (1–40).';
      msg.classList.add('error');
      return;
    }

    // Demo-mode confirmation (no backend wired yet — connect to email/CRM before launch)
    msg.textContent = 'Демо формулар — потребно е поврзување со е-пошта/CRM пред објавување. / Demo form — needs email/CRM integration before launch.';
    form.reset();
  });

  /* ---------- Smooth in-page nav focus handling ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(ev){
      var id = a.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if(target){
        ev.preventDefault();
        target.scrollIntoView({behavior:'smooth', block:'start'});
        history.pushState(null, '', '#' + id);
      }
    });
  });
})();