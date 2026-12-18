/* ============================================================
   Shared interaction and motion layer for Gaurab Bhattarai
   Deliberate motion only. Everything degrades for reduced-motion.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';

  function onScroll(fn) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () { fn(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.documentElement.classList.add('page-ready');

    /* --- existing: nav underline micro-interaction --- */
    document.querySelectorAll('.nav-link').forEach(function (l) {
      var u = document.createElement('span');
      u.className = 'absolute -bottom-1 left-0 h-px w-full bg-orange-300 origin-left scale-x-0 transition-transform duration-300';
      l.appendChild(u);
      l.addEventListener('mouseenter', function () { u.style.transform = 'scaleX(1)'; });
      l.addEventListener('mouseleave', function () { u.style.transform = 'scaleX(0)'; });
    });

    /* --- existing: cross-page transition --- */
    document.querySelectorAll('a[data-page-link]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (!href || link.target === '_blank' || link.hasAttribute('download')) return;
        e.preventDefault();
        document.documentElement.classList.add('page-leaving');
        setTimeout(function () { window.location.href = href; }, reduced ? 0 : 280);
      });
    });

    /* --- existing: scroll indicator --- */
    var scrollBtn = document.getElementById('scroll-indicator');
    if (scrollBtn) {
      scrollBtn.addEventListener('click', function () {
        var next = document.getElementById(scrollBtn.dataset.target || 'cards');
        if (next) next.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    }

    /* --- existing: mobile menu --- */
    var menuBtn = document.getElementById('menu-btn');
    var menu = document.getElementById('mobile-menu');
    if (menuBtn && menu) {
      menuBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        menu.classList.toggle('open');
      });
      document.addEventListener('click', function (e) {
        if (menu.classList.contains('open') && !menu.contains(e.target)) {
          menu.classList.remove('open');
        }
      });
    }

    /* --- existing: accordion timeline --- */
    document.querySelectorAll('.tl-trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var item = trigger.closest('.tl-item');
        var wasOpen = item.classList.contains('open');
        item.parentElement.querySelectorAll('.tl-item.open').forEach(function (el) {
          el.classList.remove('open');
          el.querySelector('.tl-trigger').setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* ============ MOTION LAYER ============ */
    initProgress();
    initAmbient();
    initNavState();
    initLineHover();
    initTilt();
    initCounters();
    initTypewriter();
    initMagnetic();
    initBackToTop();
    initOrbit();
  });

  /* Scroll progress + nav state in one passive listener */
  function initProgress() {
    if (!document.getElementById('fx-progress')) {
      var bar = document.createElement('div');
      bar.id = 'fx-progress';
      document.body.appendChild(bar);
    }
    var nav = document.getElementById('nav');
    onScroll(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      var bar = document.getElementById('fx-progress');
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (nav) nav.classList.toggle('fx-nav-scrolled', window.scrollY > 30);
      var top = document.getElementById('fx-to-top');
      if (top) top.classList.toggle('show', window.scrollY > 520);
    });
  }

  /* Ambient light only. No cursor-following circles. */
  function initAmbient() {
    document.documentElement.style.setProperty('--fx-x', (window.innerWidth * .5) + 'px');
    document.documentElement.style.setProperty('--fx-y', (window.innerHeight * .3) + 'px');

    if (!reduced) {
      var grain = document.createElement('div');
      grain.id = 'fx-grain';
      document.body.appendChild(grain);

      var spot = document.createElement('div');
      spot.id = 'fx-spotlight';
      document.body.appendChild(spot);
    }

    window.addEventListener('pointermove', function (e) {
      document.documentElement.style.setProperty('--fx-x', e.clientX + 'px');
      document.documentElement.style.setProperty('--fx-y', e.clientY + 'px');
    }, { passive: true });
  }

  /* Active nav highlight */
  function initNavState() {
    var current = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (!current) current = 'index.html';
    document.querySelectorAll('.nav-link').forEach(function (link) {
      var href = (link.getAttribute('href') || '').split('/').pop().toLowerCase();
      if (href === current) link.classList.add('fx-nav-active');
    });
  }

  /* A clean line reveal on hover, no circular pointer effects */
  function initLineHover() {
    var cards = document.querySelectorAll(
      '.edu-card, .sk-el.rounded-2xl, .contact-el, .cert-img, .proj-card, .fx-stat'
    );
    cards.forEach(function (card) { card.classList.add('fx-line'); });
  }

  /* Subtle tilt for elements that opt in (not GSAP-animated) */
  function initTilt() {
    if (reduced || !finePointer) return;
    var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-fx-tilt]'));
    if (!tiles.length) return;
    window.addEventListener('pointermove', function (e) {
      tiles.forEach(function (tile) {
        var r = tile.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var px = (e.clientX - r.left) / r.width - .5;
        var py = (e.clientY - r.top) / r.height - .5;
        tile.style.setProperty('--fx-rx', (-py * 7).toFixed(2) + 'deg');
        tile.style.setProperty('--fx-ry', (px * 7).toFixed(2) + 'deg');
      });
    }, { passive: true });
    tiles.forEach(function (tile) {
      tile.addEventListener('pointerleave', function () {
        tile.style.setProperty('--fx-rx', '0deg');
        tile.style.setProperty('--fx-ry', '0deg');
      });
    });
  }

  /* Count-up figures */
  function initCounters() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    if (!nodes.length) return;
    nodes.forEach(function (node) {
      var target = parseFloat(node.getAttribute('data-count')) || 0;
      var suffix = node.getAttribute('data-suffix') || '';
      if (reduced) { node.textContent = target + suffix; return; }
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        node.textContent = Math.round(target * eased) + suffix;
        if (p < 1) window.requestAnimationFrame(step);
      }
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { io.disconnect(); window.requestAnimationFrame(step); }
      }, { threshold: .4 });
      io.observe(node);
    });
  }

  /* Typewriter role line */
  function initTypewriter() {
    var el = document.getElementById('hero-role');
    if (!el) return;
    var phrases = [
      'ASPIRING IT STUDENT',
      'NETWORKING ENTHUSIAST',
      'FRESHER, OPEN TO INTERNSHIPS'
    ];
    var i = 0, c = 0, deleting = false;
    if (reduced) { el.textContent = phrases[0]; return; }
    function tick() {
      var text = phrases[i];
      if (!deleting) {
        c++;
        el.textContent = text.slice(0, c);
        if (c === text.length) { deleting = true; return setTimeout(tick, 1900); }
        return setTimeout(tick, 78);
      }
      c--;
      el.textContent = text.slice(0, c);
      if (c === 0) { deleting = false; i = (i + 1) % phrases.length; return setTimeout(tick, 320); }
      setTimeout(tick, 42);
    }
    setTimeout(tick, 1500);
  }

  /* Magnetic CTA buttons */
  function initMagnetic() {
    if (reduced || !finePointer) return;
    document.querySelectorAll('.fx-magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * .22;
        var y = (e.clientY - r.top - r.height / 2) * .28;
        if (hasGsap) gsap.to(el, { x: x, y: y, duration: .35, ease: 'power2.out', overwrite: 'auto' });
        else el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        if (hasGsap) gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,0.4)', overwrite: 'auto' });
        else el.style.transform = '';
      });
    });
  }

  /* Back to top */
  function initBackToTop() {
    var btn = document.createElement('button');
    btn.id = 'fx-to-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(btn);
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* Counter-rotating orbit around hero portrait */
  function initOrbit() {
    var torus = document.getElementById('torus');
    if (!torus || reduced) return;
    var orbit = document.createElement('span');
    orbit.className = 'fx-orbit';
    orbit.setAttribute('aria-hidden', 'true');
    torus.appendChild(orbit);
  }
})();
