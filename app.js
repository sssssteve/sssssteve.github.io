/* Dongchen Zheng — homepage interactions */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- theme ---------------------------------------------------- */
  var themeMeta = $('meta[name="theme-color"]');
  function applyTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem('dz-theme', theme); } catch (e) {}
    var en = root.lang === 'en';
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
      btn.setAttribute('aria-label', en
        ? (theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
        : (theme === 'dark' ? '切换到日光模式' : '切换到夜间模式'));
    });
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#161817' : '#f9f9f6');
  }

  function switchTheme(theme, origin) {
    if (!document.startViewTransition || reduceMotion || !origin) {
      applyTheme(theme);
      return;
    }
    var rect = origin.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    try {
      var transition = document.startViewTransition(function () { applyTheme(theme); });
      transition.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 680, easing: 'cubic-bezier(.22,.61,.36,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
    } catch (e) {
      applyTheme(theme);
    }
  }

  applyTheme(root.dataset.theme || 'light');
  $$('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', btn);
    });
  });

  /* ---------- stagger indices ------------------------------------------ */
  $$('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, index) {
      child.style.setProperty('--i', String(index));
    });
  });
  $$('.menu-list a').forEach(function (link, index) {
    link.style.setProperty('--i', String(index));
  });

  /* ---------- language link keeps the current anchor ------------------ */
  var langLink = $('a.lang');
  if (langLink) {
    langLink.addEventListener('click', function () { langLink.hash = location.hash; });
  }

  /* ---------- header, progress, parallax, active section --------------- */
  var head = $('#site-head');
  var progress = $('#progress-bar');
  var progressDot = $('.progress-dot');
  var hero = $('.hero');
  var sections = ['work', 'papers', 'interests', 'experience'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var navLinks = $$('.nav a');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docH > 0 ? Math.min(y / docH, 1) : 0;
    if (head) head.dataset.scrolled = y > 8 ? 'true' : 'false';
    if (progress) progress.style.setProperty('--p', ratio);
    if (progressDot) progressDot.style.left = (ratio * 100) + '%';
    if (hero && !reduceMotion) hero.style.setProperty('--sy', Math.min(y, 700) + 'px');

    var current = '';
    sections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.42) current = sec.id;
    });
    navLinks.forEach(function (link) {
      var isCurrent = link.getAttribute('href') === '#' + current;
      if (isCurrent) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    ticking = false;
  }
  function requestScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();

  /* ---------- reveal --------------------------------------------------- */
  var revealItems = $$('[data-reveal], [data-stagger]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- metric count-up ------------------------------------------ */
  function formatNumber(n) { return Math.round(n).toLocaleString('en-US'); }
  function runCount(el) {
    var target = Number(el.dataset.count || 0);
    var prefix = el.dataset.prefix || '';
    var start = null;
    var duration = 1400;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 4);
      el.textContent = prefix + formatNumber(target * eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counters = $$('[data-count]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    counters.forEach(function (el) {
      el.textContent = (el.dataset.prefix || '') + formatNumber(Number(el.dataset.count || 0));
    });
  } else {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- pointer richness ----------------------------------------- */
  if (finePointer && !reduceMotion) {
    // cards: spotlight follows the pointer
    $$('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var box = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((event.clientX - box.left) / box.width * 100) + '%');
        card.style.setProperty('--my', ((event.clientY - box.top) / box.height * 100) + '%');
      });
    });

    // robots: glare + image parallax
    $$('[data-robot]').forEach(function (button) {
      var glare = document.createElement('span');
      glare.className = 'robot-glare';
      glare.setAttribute('aria-hidden', 'true');
      button.appendChild(glare);
      var pending = false;
      var lastX = 0, lastY = 0;
      button.addEventListener('pointermove', function (event) {
        lastX = event.clientX; lastY = event.clientY;
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () {
          var box = button.getBoundingClientRect();
          var x = (lastX - box.left) / box.width - 0.5;
          var y = (lastY - box.top) / box.height - 0.5;
          button.style.setProperty('--mx', ((x + 0.5) * 100) + '%');
          button.style.setProperty('--my', ((y + 0.5) * 100) + '%');
          button.style.setProperty('--px', (x * 9).toFixed(1) + 'px');
          button.style.setProperty('--py', (y * 7).toFixed(1) + 'px');
          pending = false;
        });
      });
      button.addEventListener('pointerleave', function () {
        button.style.setProperty('--px', '0px');
        button.style.setProperty('--py', '0px');
      });
    });

    // magnetic buttons and links
    $$('[data-magnetic]').forEach(function (el) {
      var pendingMagnet = false;
      var pointerX = 0, pointerY = 0;
      el.addEventListener('pointermove', function (event) {
        pointerX = event.clientX; pointerY = event.clientY;
        if (pendingMagnet) return;
        pendingMagnet = true;
        requestAnimationFrame(function () {
          var box = el.getBoundingClientRect();
          var dx = Math.max(-1, Math.min(1, (pointerX - (box.left + box.width / 2)) / (box.width / 2)));
          var dy = Math.max(-1, Math.min(1, (pointerY - (box.top + box.height / 2)) / (box.height / 2)));
          el.style.setProperty('--mgx', (dx * 6).toFixed(1) + 'px');
          el.style.setProperty('--mgy', (dy * 4).toFixed(1) + 'px');
          pendingMagnet = false;
        });
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mgx', '0px');
        el.style.setProperty('--mgy', '0px');
      });
    });
  }

  /* ---------- robot viewer --------------------------------------------- */
  var robotButtons = $$('[data-robot]');
  var viewer = $('#viewer');
  if (viewer && robotButtons.length) {
    var viewerImg = $('.viewer-image', viewer);
    var viewerName = $('#robot-name');
    var viewerIndex = $('#robot-index');
    var selected = 0;

    function selectRobot(index) {
      selected = (index + robotButtons.length) % robotButtons.length;
      var button = robotButtons[selected];
      var img = $('img', button);
      viewerImg.src = img.getAttribute('src');
      viewerImg.alt = img.getAttribute('alt');
      var label = $('.robot-foot b', button);
      viewerName.textContent = label ? label.textContent.trim() : 'Robot';
      if (viewerIndex) viewerIndex.textContent = String(selected + 1).padStart(2, '0');
    }
    robotButtons.forEach(function (button, index) {
      button.addEventListener('click', function () {
        selectRobot(index);
        viewer.showModal();
      });
    });
    $('.viewer-close', viewer).addEventListener('click', function () { viewer.close(); });
    $('.prev', viewer).addEventListener('click', function () { selectRobot(selected - 1); });
    $('.next', viewer).addEventListener('click', function () { selectRobot(selected + 1); });
    viewer.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') selectRobot(selected - 1);
      if (event.key === 'ArrowRight') selectRobot(selected + 1);
    });
    viewer.addEventListener('click', function (event) {
      if (event.target !== viewer) return;
      var box = viewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
    });
  }

  /* ---------- mobile menu ---------------------------------------------- */
  var menu = $('#menu');
  var menuOpen = $('[data-menu-open]');
  var menuClose = $('[data-menu-close]');
  if (menu && menuOpen) {
    menu.inert = true;
    function setMenu(open) {
      menu.dataset.open = open ? 'true' : 'false';
      menu.setAttribute('aria-hidden', String(!open));
      menu.inert = !open;
      menuOpen.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        var first = $('a', menu);
        if (first) first.focus({ preventScroll: true });
      } else {
        menuOpen.focus({ preventScroll: true });
      }
    }
    menuOpen.addEventListener('click', function () { setMenu(true); });
    if (menuClose) menuClose.addEventListener('click', function () { setMenu(false); });
    $$('a', menu).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.dataset.open === 'true') setMenu(false);
    });
  }

  /* ---------- pointer glow --------------------------------------------- */
  if (hero && finePointer && !reduceMotion) {
    var glowTick = false;
    hero.addEventListener('pointermove', function (event) {
      if (glowTick) return;
      glowTick = true;
      requestAnimationFrame(function () {
        var box = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((event.clientX - box.left) / box.width * 100) + '%');
        hero.style.setProperty('--my', ((event.clientY - box.top) / box.height * 100) + '%');
        hero.dataset.pointer = 'on';
        glowTick = false;
      });
    });
    hero.addEventListener('pointerleave', function () { hero.dataset.pointer = 'off'; });
  }

  /* ---------- Hong Kong clock ------------------------------------------ */
  var clock = $('#clock');
  if (clock) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) { fmt = null; }
    function tickClock() {
      if (!fmt) return;
      clock.textContent = 'HKT ' + fmt.format(new Date());
    }
    tickClock();
    setInterval(tickClock, 20000);
  }
})();
