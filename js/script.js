(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const root = document.documentElement;

  /* ---------- Counters ---------- */
  const countUp = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const target = +el.dataset.count, prefix = el.dataset.prefix || '';
    if (reduce) { el.textContent = prefix + target; return; }
    const dur = 1800, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + Math.round(target * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Preloader ---------- */
  const body = document.body;
  const pre = $('#preloader');
  const bar = $('#preBar'), fill = $('#preFill'), num = $('#preCount');
  body.classList.add('is-loading');
  let revealed = false;

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.stop();
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { duration: 1.4, easing: (x) => 1 - Math.pow(1 - x, 4) });
    }));
  }

  const startSite = () => {
    if (revealed) return;
    revealed = true;
    pre.classList.add('done');
    root.classList.add('is-ready');
    setTimeout(() => {
      body.classList.remove("is-loading");
      if (lenis) lenis.start();
      $('#hero').classList.add('go');
      $$('.hero-stats [data-count]').forEach(countUp);
    }, 650);
    setTimeout(() => pre.remove(), 1800);
  };

  const runPreloader = () => {
    const minTime = reduce ? 200 : 2200;
    const t0 = performance.now();
    const loaded = new Promise((res) => {
      const hero = $('.hero-media img');
      const done = () => res();
      if (hero.complete) done(); else { hero.addEventListener('load', done); hero.addEventListener('error', done); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
    });
    let ready = false;
    loaded.then(() => (ready = true));
    setTimeout(() => (ready = true), 5000); // failsafe

    const frame = (t) => {
      const timeP = Math.min((t - t0) / minTime, 1);
      const eased = 1 - Math.pow(1 - timeP, 3);
      const p = ready ? eased : Math.min(eased, 0.9);
      const v = Math.round(p * 100);
      num.textContent = String(v).padStart(3, '0');
      bar.style.transform = `scaleX(${p})`;
      fill.style.clipPath = `inset(${100 - p * 100}% 0 0 0)`;
      if (p >= 1) setTimeout(startSite, 350); else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  runPreloader();

  /* ---------- Header ---------- */
  const header = $('#header');
  const progress = $('#progress');
  const fab = $('.fab');
  let lastY = 0, ticking = false;

  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 60);
    const menuOpen = $('#mobileMenu').classList.contains('open');
    header.classList.toggle('hide', y > 500 && y > lastY && !menuOpen);
    lastY = y;
    progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    fab.classList.toggle('show', y > innerHeight * 0.7);
    updateSteps();
    parallax();
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger'), menu = $('#mobileMenu');
  const toggleMenu = (open) => {
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
    header.classList.remove('hide');
  };
  burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

  /* ---------- Active nav ---------- */
  const navLinks = $$('.nav a');
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => secObs.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      $$('[data-count]', el).forEach(countUp);
      if (el.hasAttribute('data-count')) countUp(el);
      revObs.unobserve(el);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal-up, .reveal-clip').forEach((el) => {
    if (el.closest('.hero')) return; // hero is choreographed by the preloader
    if (el.style) el.style.setProperty('--d', el.dataset.d || 0);
    revObs.observe(el);
  });
  $$('.hero .reveal-up').forEach((el) => el.style.setProperty('--d', el.dataset.d || 0));
  // counters elsewhere that are not inside reveal blocks
  const cntObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); cntObs.unobserve(e.target); } }), { threshold: 0.6 });
  $$('[data-count]').forEach((el) => { if (!el.closest('.hero')) cntObs.observe(el); });

  /* ---------- Parallax ---------- */
  const pItems = $$('[data-parallax]');
  function parallax() {
    if (reduce) return;
    pItems.forEach((img) => {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -100 || box.top > innerHeight + 100) return;
      const center = box.top + box.height / 2 - innerHeight / 2;
      const k = parseFloat(img.dataset.parallax);
      img.style.transform = `translate3d(0, ${(-center * k).toFixed(1)}px, 0)`;
    });
    const heroImg = $('.hero-media img');
    if (scrollY < innerHeight * 1.2 && root.classList.contains('is-ready')) {
      heroImg.style.translate = `0 ${(scrollY * 0.12).toFixed(1)}px`;
    }
  }

  /* ---------- Method stepper ---------- */
  const steps = $$('.step'), fillEl = $('#stepsFill'), stepsEl = $('#steps');
  function updateSteps() {
    const r = stepsEl.getBoundingClientRect();
    const mid = innerHeight * 0.55;
    const p = Math.min(Math.max((mid - r.top) / r.height, 0), 1);
    fillEl.style.transform = `scaleY(${p})`;
    steps.forEach((s) => {
      const d = $('.step-dot', s).getBoundingClientRect();
      s.classList.toggle('on', d.top + d.height / 2 < mid);
    });
  }

  /* ---------- Who list w/ image swap ---------- */
  const whoItems = $$('#whoList li'), stack = $('#whoStack');
  const imgs = new Map();
  whoItems.forEach((li) => {
    const src = li.dataset.img;
    const first = $('img', stack);
    if (first.getAttribute('src') === src) imgs.set(li, first);
    else {
      const im = new Image(); im.alt = ''; im.loading = 'lazy'; im.src = src; stack.appendChild(im); imgs.set(li, im);
    }
  });
  const activate = (li) => {
    whoItems.forEach((x) => x.classList.toggle('is-active', x === li));
    imgs.forEach((im, k) => im.classList.toggle('on', k === li));
  };
  whoItems.forEach((li) => {
    li.addEventListener('mouseenter', () => activate(li));
    li.addEventListener('click', () => activate(li));
    li.tabIndex = 0;
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(li); } });
  });

  /* ---------- Testimonials ---------- */
  const slides = $$('.slide'), dotsBox = $('#tDots');
  let idx = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Depoimento ' + (i + 1));
    b.addEventListener('click', () => { go(i); restart(); });
    dotsBox.appendChild(b);
  });
  function go(i) {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === idx));
    $$('button', dotsBox).forEach((d, k) => d.classList.toggle('on', k === idx));
  }
  const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(idx + 1), 7000); };
  $('#tPrev').addEventListener('click', () => { go(idx - 1); restart(); });
  $('#tNext').addEventListener('click', () => { go(idx + 1); restart(); });
  go(0); restart();

  /* ---------- FAQ: one open at a time ---------- */
  const dets = $$('#acc details');
  dets.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) dets.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------- Card spotlight + tilt ---------- */
  $$('.card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Cursor + magnetic buttons ---------- */
  if (fine && !reduce) {
    const cur = $('#cursor');
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    $$('a, button, summary, .who-list li').forEach((el) => {
      el.addEventListener('mouseenter', () => cur.classList.add('hover'));
      el.addEventListener('mouseleave', () => cur.classList.remove('hover'));
    });
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  /* ---------- Misc ---------- */
  $('#year').textContent = new Date().getFullYear();
  onScroll();
})();

/* Clip reveals: observe the parent, since a fully clipped element can report zero visibility */
(() => {
  const els = [...document.querySelectorAll('.reveal-clip')];
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target._clip; el.classList.add('in'); io.unobserve(en.target);
  }), { threshold: 0.12 });
  els.forEach((el) => { el.parentElement._clip = el; io.observe(el.parentElement); });
})();
