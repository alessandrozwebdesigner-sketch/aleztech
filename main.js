/* Alez Tech — home definitiva in anteprima.
   Il contenuto è visibile di default: menu, prezzi, header e barra funzionano senza GSAP;
   le animazioni allo scroll partono solo se GSAP c'è e il movimento non è ridotto. */
(() => {
  'use strict';
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Contatore visite e clic WhatsApp (GoatCounter: niente cookie, niente dati personali) ----------
     Parte solo su aleztech.it: l'anteprima e i test in locale non vengono contati. */
  const GC = 'ghost1831'; // codice del sito su goatcounter.com
  if (/(^|\.)aleztech\.it$/.test(location.hostname)) {
    const gc = document.createElement('script');
    gc.async = true;
    gc.src = 'https://gc.zgo.at/count.js';
    gc.dataset.goatcounter = `https://${GC}.goatcounter.com/count`;
    document.head.appendChild(gc);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="wa.me"]');
      if (!a || !window.goatcounter || !window.goatcounter.count) return;
      const where = a.closest('.mbar') ? 'barra' : (a.closest('[id]') || {}).id || 'pagina';
      window.goatcounter.count({ path: `whatsapp${location.pathname}${where}`, title: 'Clic WhatsApp', event: true });
    });
  }

  /* ---------- Menu mobile ---------- */
  const nav = $('.nav');
  const menuBtn = $('.nav__menu');
  const setMenu = (open, focusBtn) => {
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open); // su telefono la pagina sotto non scorre (regola in style.css)
    menuBtn.setAttribute('aria-expanded', String(open));
    if (!open && focusBtn) menuBtn.focus();
  };
  if (nav && menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true);
    });
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false);
    });
    // rotella fuori dal menu (finestra stretta su computer, dove scorre Lenis): il menu si chiude
    addEventListener('wheel', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false); }, { passive: true });
    // con Tab si esce dall'ultimo link: il menu si chiude, non resta aperto sopra la pagina
    nav.addEventListener('focusout', (e) => {
      if (nav.classList.contains('is-open') && e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
    });
  }

  /* ---------- Racconto su telefono: la striscia che scorre di lato si raggiunge anche da tastiera ----------
     Solo quando scorre davvero: su computer non è una striscia e non deve prendere il fuoco */
  const strip = $('.story__chapters');
  if (strip) {
    const fitStrip = () => {
      const scrolls = strip.scrollWidth > strip.clientWidth + 1;
      [['tabindex', '0'], ['role', 'group'], ['aria-labelledby', 'story-title']].forEach(([k, v]) => (scrolls ? strip.setAttribute(k, v) : strip.removeAttribute(k)));
    };
    fitStrip();
    window.addEventListener('resize', fitStrip, { passive: true });
  }

  /* ---------- Header e barra WhatsApp chiari sopra la banda latte ----------
     Cambio netto quando la metà della barra passa il bordo (prima una sfumatura seguiva il bordo e a metà il logo non si leggeva).
     Posizione della banda letta solo al caricamento, al resize e al refresh di ScrollTrigger:
     durante lo scroll si confronta scrollY, senza getBoundingClientRect (che forzava il layout a ogni fotogramma) */
  const latte = $('.latte');
  const mbar = $('.mbar');
  let band = null;
  let ticking = false;
  // barre fisse da colorare: posizione e altezza nel viewport (cambiano solo col resize)
  const bars = [nav, mbar].filter(Boolean).map((el) => ({ el, top: 0, h: 0 }));
  const measureBand = () => {
    if (!latte) return;
    const r = latte.getBoundingClientRect();
    band = { top: r.top + scrollY, bottom: r.bottom + scrollY };
    bars.forEach((b) => {
      b.h = b.el.offsetHeight;
      b.top = b.el === mbar ? innerHeight - b.h : b.el.getBoundingClientRect().top;
    });
  };
  const paintBar = (b) => {
    const mid = scrollY + b.top + b.h / 2; // linea a metà della barra
    const light = band.top <= mid && band.bottom >= mid;
    if (light !== b.el.classList.contains('is-light')) b.el.classList.toggle('is-light', light);
  };
  const checkHeader = () => {
    ticking = false;
    if (band) bars.forEach(paintBar);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(checkHeader); } };
  const remeasure = () => { measureBand(); checkHeader(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', remeasure, { passive: true });
  addEventListener('load', remeasure);
  remeasure();

  /* ---------- Lavori: contatore «Clienti 01 / 03», poi «Demo 01 / 04», e barra ---------- */
  const vp = $('.work__vp');
  const cards = $$('.wk');
  const now = $('.progress__now');
  const fill = $('.progress__fill');
  const kind = $('.progress__k');
  const tot = $('.progress__tot');
  const nReal = cards.filter((c) => $('.tag--real', c)).length; // i siti dei clienti vengono prima delle demo
  const setProgress = (p) => {
    const n = cards.length;
    if (!n || !now || !fill) return;
    const i = Math.min(n - 1, Math.round(p * (n - 1)));
    const real = i < nReal;
    now.textContent = String(real ? i + 1 : i - nReal + 1).padStart(2, '0');
    if (kind && tot) {
      kind.textContent = real ? 'Clienti' : 'Demo';
      tot.textContent = String(real ? nReal : n - nReal).padStart(2, '0');
    }
    fill.style.transform = `scaleX(${1 / n + p * (1 - 1 / n)})`;
  };
  // immagini dei lavori: partono quando la sezione è a circa 1600 px, non più per tutti al caricamento (erano 534 KB su 728).
  // Tutte insieme e non una per volta: le card fuori schermo sono traslate, il lazy nativo le caricherebbe all'ultimo con un lampo bianco
  const workBox = $('.work-pin') || $('.work');
  if (workBox && 'IntersectionObserver' in window) {
    const wio = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      wio.disconnect();
      $$('.work__track img').forEach((img) => { img.loading = 'eager'; if (img.decode) img.decode().catch(() => {}); });
    }, { rootMargin: '1600px 0px' });
    wio.observe(workBox);
  }
  if (vp) {
    vp.addEventListener('scroll', () => {
      const max = vp.scrollWidth - vp.clientWidth;
      if (max > 0) setProgress(vp.scrollLeft / max);
    }, { passive: true });
  }

  /* ---------- Barra WhatsApp mobile: dopo l'hero, nascosta su contatti e footer ---------- */
  const bar = $('.mbar');
  /* spazio di cui scivola il menu quando «Scrivimi» esce: distanza fra i bordi destri (offset* ignora i transform) */
  const cta = $('.nav__cta');
  if (nav && cta && menuBtn) {
    const setCtaW = () => {
      const d = (cta.offsetLeft + cta.offsetWidth) - (menuBtn.offsetLeft + menuBtn.offsetWidth);
      if (d > 0) nav.style.setProperty('--cta-w', d + 'px');
    };
    setCtaW();
    if ('ResizeObserver' in window) new ResizeObserver(setCtaW).observe(cta);
    addEventListener('resize', setCtaW, { passive: true });
  }
  if (bar && 'IntersectionObserver' in window) {
    const hero = $('.hero');
    // pagine servizio: quando si vede il pulsante WhatsApp del riquadro preventivo la barra esce, così non lo copre
    const ends = [$('#contatti'), $('.foot'), $('.doc-price .btn')].filter(Boolean);
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => seen.set(en.target, en.isIntersecting));
      const on = !seen.get(hero) && !ends.some((t) => seen.get(t));
      bar.classList.toggle('is-on', on);
      html.classList.toggle('bar-on', on);
      html.classList.toggle('past-hero', !seen.get(hero));
    });
    [hero, ...ends].forEach((t) => t && io.observe(t));
  }

  /* ---------- Puntini «disponibile»: unico loop, fermo fuori schermo ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const dio = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle('is-live', en.isIntersecting));
    });
    $$('.live__dot').forEach((d) => dio.observe(d));
  }

  /* ---------- Hook dell'hero: «Per il tuo …» a rotazione, fermo fuori schermo e con movimento ridotto ---------- */
  const forW = $('.for__w');
  if (forW) {
    const items = $$('.for__i', forW);
    if (reduce) {
      items.forEach((el, k) => el.classList.toggle('is-on', k === items.length - 1));
    } else {
      let k = 0;
      let timer = 0;
      let left = items.length * 2 - 1; // due giri, poi resta su «la tua attività»: un'animazione che parte da sola deve anche fermarsi (WCAG 2.2.2)
      const step = () => {
        const prev = items[k];
        k = (k + 1) % items.length;
        prev.classList.remove('is-on');
        prev.classList.add('is-out');
        items[k].classList.remove('is-out');
        items[k].classList.add('is-on');
        setTimeout(() => prev.classList.remove('is-out'), 600);
        if (--left <= 0) clearInterval(timer);
      };
      const run = (on) => { clearInterval(timer); if (on && left > 0) timer = setInterval(step, 2200); };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([en]) => run(en.isIntersecting && !document.hidden)).observe(forW);
        document.addEventListener('visibilitychange', () => run(!document.hidden && forW.getBoundingClientRect().bottom > 0));
      } else run(true);
    }
  }

  /* ---------- Da qui in poi solo con GSAP e movimento consentito ---------- */
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (!gsap || !ST || reduce) { html.classList.add('no-motion'); return; }
  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  html.classList.add('motion');

  // Lenis solo con puntatore fine: su touch resta lo scroll nativo
  let lenis = null;
  if (window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    // in testa al ticker: lo scroll si imposta prima che GSAP scriva gli stili, così non forza il layout
    gsap.ticker.add((t) => lenis.raf(t * 1000), false, true);
    gsap.ticker.lagSmoothing(0);
  }

  /* Link interni (logo, Lavori, Prezzi, Contatti…).
     Salto lungo (oltre 1,5 schermi): niente scroll a tutta velocità, la pagina sfuma e riappare già sul punto,
     con la stessa dissolvenza del cambio pagina (View Transition nello stesso documento).
     Salto breve, o browser senza View Transitions: scroll lento con partenza e arrivo morbidi. */
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip')) return;
    const id = a.getAttribute('href');
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    // come un link normale: l'indirizzo prende l'ancora e il focus arriva alla sezione (tastiera, lettori di schermo, link da condividere)
    const hash = id === '#main' ? '' : id;
    if (location.hash !== hash) history.pushState(null, '', hash || location.pathname + location.search);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    const y = id === '#main' ? 0 : Math.max(0, target.getBoundingClientRect().top + scrollY - 88);
    const dist = Math.abs(y - scrollY);
    if (dist < 2) return;
    const jump = () => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }));
    if (dist > innerHeight * 1.5 && document.startViewTransition) {
      // callback sincrona: durante l'aggiornamento il rendering è sospeso, un rAF atteso qui non arriverebbe mai
      document.startViewTransition(() => {
        jump();
        ST.update();
      });
    } else if (lenis) {
      lenis.scrollTo(y, { duration: Math.min(1.6, 0.8 + dist / 2500), easing: easeInOut });
    } else {
      scrollTo({ top: y, behavior: 'smooth' });
    }
  });

  /* Animazioni degli schermi: tre giri solo quando sono in vista, poi si fermano su un fotogramma pieno
     (prima giravano senza fine: WCAG 2.2.2 chiede che ciò che parte da solo si fermi) */
  const LOOPS = 2; // ripetizioni dopo il primo giro
  const rest = (at) => function () { if (at) this.pause(at); this.data = 'fine'; };
  const go = (tl) => { if (tl.data !== 'fine') tl.play(); };
  const whenVisible = (el, tl) => ST.create({
    trigger: el, start: 'top bottom', end: 'bottom top',
    onToggle: (self) => (self.isActive ? go(tl) : tl.pause())
  });

  // 01 · ricerca: la query si scrive, arrivano i risultati, tocco sul primo, si ricomincia
  const searchLoop = (scr) => {
    const q = $('.g-bar span', scr);
    const full = q.textContent;
    const res = $$('.g-res', scr);
    const hit = $('.g-res--hit', scr);
    const tap = $('.tap', scr);
    const typed = { n: full.length };
    return gsap.timeline({ paused: true, repeat: LOOPS, repeatDelay: 0.6, onComplete: rest('pieno') })
      .set(res, { autoAlpha: 0, y: 14 })
      .set(tap, { autoAlpha: 0, scale: 0.4 })
      .fromTo(typed, { n: 0 }, { n: full.length, duration: 1.2, ease: 'none', onUpdate: () => { q.textContent = full.slice(0, Math.round(typed.n)) || ' '; } })
      .to(res, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power3.out' }, '+=0.25')
      .addLabel('pieno')
      .to(tap, { scale: 1.4, autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, '+=0.5')
      .to(hit, { scale: 0.97, duration: 0.14, yoyo: true, repeat: 1, ease: 'power1.inOut' }, '<')
      .to(tap, { autoAlpha: 0, duration: 0.35 })
      .to(res, { autoAlpha: 0, y: -10, duration: 0.4, stagger: 0.05, ease: 'power2.in' }, '+=1.4');
  };
  // 02 · sito: scorre fino in fondo e torna su (misure rilette a ogni giro: l'immagine può arrivare dopo)
  const siteLoop = (scr) => {
    const track = $('.site__track', scr);
    const view = $('.site', scr);
    const dist = () => -Math.max(0, track.offsetHeight - view.offsetHeight);
    return gsap.timeline({ paused: true, repeat: LOOPS, repeatDelay: 0.5, onRepeat() { this.invalidate(); }, onComplete: rest() })
      .set(track, { y: 0 })
      .to(track, { y: dist, duration: 4.6, ease: 'power1.inOut' }, 0.6)
      .to(track, { y: 0, duration: 1.4, ease: 'power2.inOut' }, '+=1.1');
  };
  // 03 · messaggio: notifica, chat, «sta scrivendo», risposta
  const waLoop = (scr) => {
    const notif = $('.notif', scr);
    const bubs = $$('.bub:not(.typing)', scr);
    const typing = $('.typing', scr);
    const dots = $$('i', typing);
    // il primo messaggio resta sempre in vista: la chat non parte mai vuota
    const later = bubs.slice(1);
    return gsap.timeline({ paused: true, repeat: LOOPS, repeatDelay: 0.4, onComplete: rest('pieno') })
      .set(later, { autoAlpha: 0, y: 12 })
      .set(typing, { display: 'none' })
      .fromTo(notif, { autoAlpha: 0, yPercent: -140 }, { autoAlpha: 1, yPercent: 0, duration: 0.7, ease: 'back.out(1.6)' }, 0.3)
      .to(notif, { autoAlpha: 0, yPercent: -40, duration: 0.35, ease: 'power2.in' }, '+=1.1')
      .to(bubs[1], { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, '+=0.4')
      .set(typing, { display: 'flex' }, '+=0.5')
      .fromTo(typing, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3 })
      .fromTo(dots, { y: 0 }, { y: -3, duration: 0.28, stagger: 0.12, yoyo: true, repeat: 3, ease: 'sine.inOut' }, '<')
      .set(typing, { display: 'none' })
      .to(bubs[2], { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' })
      .addLabel('pieno')
      .to(later, { autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, '+=2.2');
  };
  const loopFor = (scr) => (scr.classList.contains('scr--search') ? searchLoop(scr)
    : scr.classList.contains('scr--site') ? siteLoop(scr) : waLoop(scr));

  /* 1 · Hero: lo schermo scorre e la notifica WhatsApp ritorna a ogni giro */
  const heroShot = $('.tile--phone .shot');
  if (heroShot) {
    const img = $('img', heroShot);
    const notif = $('.tile--phone .notif');
    const heroTl = gsap.timeline({ paused: true, repeat: LOOPS, repeatDelay: 0.3, onRepeat() { this.invalidate(); }, onComplete: rest() })
      .set(img, { y: 0 })
      .fromTo(notif, { autoAlpha: 0, yPercent: -150 }, { autoAlpha: 1, yPercent: 0, duration: 0.7, ease: 'back.out(1.6)' }, 1)
      .to(notif, { autoAlpha: 0, yPercent: -60, duration: 0.4, ease: 'power2.in' }, '+=2.4')
      .to(img, { y: () => -Math.max(0, img.offsetHeight - heroShot.offsetHeight) * 0.6, duration: 4.2, ease: 'power1.inOut' }, '-=0.1')
      .to(img, { y: 0, duration: 1.4, ease: 'power2.inOut' }, '+=1');
    whenVisible($('.tile--phone'), heroTl);
  }

  const mm = gsap.matchMedia();

  /* 3 · Racconto: desktop = un telefono fissato (pin, 3 schermate); mobile = telefoni inline. Sempre in loop. */
  mm.add({ desk: '(min-width: 960px) and (min-height: 600px)', mob: '(max-width: 959.98px), (max-height: 599.98px)' }, (ctx) => {
    const chapters = $$('.chapter');
    if (!chapters.length) return undefined;

    if (ctx.conditions.mob) {
      chapters.forEach((ch) => {
        const scr = $('.scr', ch);
        whenVisible(scr, loopFor(scr));
      });
      return undefined;
    }

    html.classList.add('is-staged');
    const box = $('.story__stage .phone__screen');
    const steps = $$('.steps-pill li');
    const scrs = chapters.map((ch) => {
      const c = $('.scr', ch).cloneNode(true);
      $$('img', c).forEach((img) => { img.loading = 'eager'; });
      box.appendChild(c);
      return c;
    });
    const loops = scrs.map(loopFor);
    gsap.set(scrs.slice(1), { autoAlpha: 0 });

    let cur = 0;
    let on = false;
    let tl;
    const show = (i) => {
      if (i === cur) return;
      const dir = i > cur ? 1 : -1;
      const from = scrs[cur];
      const to = scrs[i];
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      loops[cur].pause();
      if (tl) tl.kill();
      tl = gsap.timeline()
        .set(scrs.filter((s) => s !== from && s !== to), { autoAlpha: 0 }, 0)
        .to(from, { autoAlpha: 0, y: -24 * dir, duration: 0.35, ease: 'power2.in' }, 0)
        .fromTo(to, { autoAlpha: 0, y: 24 * dir }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 0.2);
      cur = i;
      loops[i].data = null; // capitolo nuovo: i suoi tre giri ripartono
      loops[i].restart();
      if (!on) loops[i].pause();
    };

    ST.create({
      trigger: '.story__grid', start: 'top top', end: 'bottom bottom',
      pin: '.story__stage', pinSpacing: false, anticipatePin: 1
    });
    // il telefono gira solo quando la sezione è in vista
    ST.create({
      trigger: '.story', start: 'top 70%', end: 'bottom top',
      onToggle: (self) => { on = self.isActive; if (on) go(loops[cur]); else loops[cur].pause(); }
    });
    // il capitolo diventa attivo quando il suo testo arriva in vista (centro del testo al 72% dello schermo)
    chapters.forEach((ch, i) => {
      if (!i) return;
      ST.create({
        trigger: $('.chapter__text', ch), start: 'center 72%',
        onEnter: () => show(i), onLeaveBack: () => show(i - 1)
      });
    });

    return () => {
      html.classList.remove('is-staged');
      loops.forEach((l) => l.kill());
      scrs.forEach((s) => s.remove());
      steps.forEach((s, k) => s.classList.toggle('is-on', k === 0));
    };
  });

  /* 4 · Fascia: righe che salgono da una maschera, sempre a piena opacità */
  $$('.band .line').forEach((el, i) => {
    gsap.fromTo(el, { yPercent: 40, clipPath: 'inset(0% 0% 100% 0%)' }, {
      yPercent: 0, clipPath: 'inset(0% 0% -20% 0%)', duration: 1.1, ease: 'expo.out', delay: i * 0.08,
      clearProps: 'clipPath,transform',
      scrollTrigger: { trigger: '.band', start: 'top 72%', once: true }
    });
  });

  /* Solo opacità, mai visibility: i titoli restano leggibili dagli screen reader prima dell'animazione.
     Intestazioni di sezione. Le sezioni segnate .cv (dopo i Prezzi) restano statiche: meno lavoro in fondo alla pagina */
  const live = (el) => !el.closest('.cv');
  $$('[data-reveal]').filter(live).forEach((el) => {
    gsap.from(el, { opacity: 0, y: 24, duration: 0.9, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* Card che entrano a gruppi (non quelle della galleria) */
  const batchIn = (sel) => {
    const els = $$(sel).filter(live);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 28 });
    ST.batch(els, {
      start: 'top 90%', once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', overwrite: true, clearProps: 'transform' })
    });
  };
  batchIn('.sector');

  /* 5 · Come lavoro: linea indaco in scrub + bolle del cliente */
  mm.add({ wide: '(min-width: 960px)', narrow: '(max-width: 959.98px)' }, (ctx) => {
    const axis = ctx.conditions.wide ? 'scaleX' : 'scaleY';
    gsap.fromTo('.steps__fill', { [axis]: 0 }, {
      [axis]: 1, ease: 'none',
      scrollTrigger: { trigger: '.steps', start: 'top 75%', end: ctx.conditions.wide ? 'bottom 75%' : 'bottom 55%', scrub: true }
    });
  });
  $$('.step__ask').forEach((b) => {
    gsap.from(b, { opacity: 0, y: 12, scale: 0.96, duration: 0.5, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: b, start: 'top 88%', once: true } });
  });

  /* 6 · Lavori: blocco sticky + scorrimento orizzontale (desktop) */
  mm.add('(min-width: 960px) and (min-height: 640px)', () => {
    html.classList.add('is-hscroll');
    const track = $('.work__track');
    const box = $('.work-pin');
    const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    // altezza del contenitore = schermo + la corsa orizzontale: le card si spostano di quanto gira la rotella.
    // Con 1,3 la galleria teneva ferma la pagina per più di 5 schermate; con il tetto a 2 schermi saltavano i primi lavori
    const setSpan = () => box.style.setProperty('--hd', Math.max(1, Math.round(dist())) + 'px');
    setSpan();
    ST.addEventListener('refreshInit', setSpan);
    setProgress(0);
    const slide = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: box, start: 'top top', end: 'bottom bottom',
        scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (self) => setProgress(self.progress)
      }
    });
    // tastiera: se il focus arriva su una card fuori schermo, la pagina scorre fino al punto in cui quella card è al centro
    const onFocus = (e) => {
      const card = e.target.closest('.wk');
      const st = slide.scrollTrigger;
      const d = dist();
      if (!card || !st || !d) return;
      const r = card.getBoundingClientRect();
      const w = document.documentElement.clientWidth;
      if (r.left >= 0 && r.right <= w) return;
      const x = Math.min(d, Math.max(0, r.left - track.getBoundingClientRect().left - (w - r.width) / 2));
      const y = st.start + (x / d) * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo({ top: y, behavior: 'instant' });
    };
    track.addEventListener('focusin', onFocus);
    return () => {
      html.classList.remove('is-hscroll');
      track.removeEventListener('focusin', onFocus);
      ST.removeEventListener('refreshInit', setSpan);
      box.style.removeProperty('--hd');
      gsap.set(track, { clearProps: 'transform' });
    };
  });

  batchIn('.plan, .xcard');

  // Ricalcola in ordine di pagina, dopo font e immagini; poi rilegge la posizione della banda latte (i pin la spostano)
  ST.sort();
  ST.addEventListener('refresh', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  addEventListener('load', () => ST.refresh());
})();
