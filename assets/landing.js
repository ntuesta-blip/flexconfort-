/* =====================================================================
   FlexConfort · Portada (ruta #/ de index.html)
   app.js llama a LP.mount() cada vez que se abre la portada y fx.js a
   LP.animate() para las animaciones. El carrito es el de app.js: los
   botones "Agregar" usan data-quick-add, igual que el resto de la tienda.
   ===================================================================== */
(function () {
  'use strict';

  const { SITE, CATEGORIES, PRODUCTS } = window.FLEX;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 2 });
  const money = n => fmt.format(n);
  const bySlug = s => PRODUCTS.find(p => p.slug === s);
  const wa = (text, phone = SITE.whatsapp) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  const store = slug => `#/productos/${slug}`;

  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const gsap = window.gsap, ST = window.ScrollTrigger;
  const ON = !REDUCE && !!gsap && !!ST;
  if (ON) { gsap.registerPlugin(ST); gsap.defaults({ ease: 'power3.out', duration: .8 }); }

  const ICON = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.5a2 2 0 0 0 1.9-1.4L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    wa: '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.830 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.990-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.070 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z"/>'
  };

  /* ------------------------------------------------------------------
     Zonas del cuerpo (los productos se eligieron a mano por zona)
     x / y: posición del punto sobre la figura (viewBox 300 × 620)
     ------------------------------------------------------------------ */
  const ZONES = [
    { id: 'cabeza', name: 'Cabeza y rostro', label: 'cabeza', x: 150, y: 44, d: 0,
      desc: 'Para la tensión, la migraña y el cuidado de la piel.',
      slugs: ['gorra-para-aliviar-la-migrana', 'masajeador-electrico-cuero-cabelludo', 'escultor-facial', 'masajeador-de-belleza-facial', 'rodillos-para-masaje-facial-frio', 'masajeador-facial-en-t'] },
    { id: 'cuello', name: 'Cuello y hombros', label: 'cuello', x: 150, y: 118, d: .3,
      desc: 'Para descansar bien el cuello y soltar la tensión de los hombros.',
      slugs: ['masajeador-electrico-para-cuello', 'almohada-cervical-mariposa', 'collar-cervical-inflable', 'almohada-de-cuello-de-viaje', 'almohada-de-cuna', 'estimulador-de-masaje-cervical', 'almohada-de-latex'] },
    { id: 'espalda', name: 'Espalda y postura', label: 'espalda', x: 150, y: 205, d: .6,
      desc: 'Para la zona lumbar, la postura y la tensión muscular.',
      slugs: ['almohada-de-soporte-lumbar', 'corrector-de-postura', 'corrector-de-postura-ajustable', 'soporte-de-espalda-elastico', 'masajeador-corporal-electrico', 'pistola-de-masaje-muscular'] },
    { id: 'munecas', name: 'Muñecas y manos', label: 'muñecas', x: 65, y: 322, d: .9, flip: true,
      desc: 'Soporte y compresión para el deporte y el día a día.',
      slugs: ['munequera-de-compresion', 'munequera-deportiva-ortopedica', 'cinta-de-kinesiologia'] },
    { id: 'cadera', name: 'Cadera y asiento', label: 'cadera', x: 150, y: 296, d: 1.2,
      desc: 'Para pasar muchas horas sentado sin presión en el coxis.',
      slugs: ['cojin-de-gel-panal', 'cojin-de-gel-en-u', 'cojin-ortopedico-dona', 'almohada-ortopedica-para-silla'] },
    { id: 'rodillas', name: 'Rodillas y piernas', label: 'rodillas', x: 127, y: 434, d: 1.5, flip: true,
      desc: 'Soporte para entrenar y descanso para dormir de lado.',
      slugs: ['rodillera-deportiva-con-varillas', 'almohada-para-piernas-y-rodillas', 'rodilleras-de-compresion', 'rodillera-elastica-de-compresion', 'bicicleta-estatica-portatil', 'rodilleras-de-soporte-para-deportes', 'almohada-media-luna'] },
    { id: 'pies', name: 'Tobillos y pies', label: 'pies', x: 175, y: 580, d: 1.8,
      desc: 'Para el cansancio, el impacto y la recuperación del tobillo.',
      slugs: ['masajeador-de-pantorrillas', 'plantilla-de-silicona-para-talon', 'tobillera-de-cobre-deportiva', 'tobillera-de-nailon', 'botas-ortopedicas'] }
  ];

  /* ------------------------------------------------------------------
     Piezas
     ------------------------------------------------------------------ */
  const stage = (p, lazy = true) => p.images[0]
    ? `<div class="stage"><img src="${esc(p.images[0].url)}" alt="${esc(p.images[0].alt ?? p.name)}" ${lazy ? 'loading="lazy"' : ''} decoding="async"></div>`
    : '<div class="stage"></div>';
  const price = p => p.price === null ? '<span class="price ask">Consultar precio</span>' : `<span class="price">${money(p.price)}</span>`;
  const canAdd = p => p.stock > 0 && !p.variants.length;
  const action = p => canAdd(p)
    ? `<button type="button" class="add" data-quick-add="${p.slug}" aria-label="Agregar ${esc(p.name)} al pedido">${ICON.cart}<span>Agregar</span></button>`
    : `<a class="link-more" href="${store(p.slug)}">${p.stock <= 0 ? 'Ver disponibilidad' : 'Elegir opción'}</a>`;

  /* ---------- Zonas + escaparate ---------- */
  let current = null, idx = -1, items = [];
  const zoneList = z => z.slugs.map(bySlug).filter(p => p && p.images[0]);

  function renderZones() {
    $('[data-zones]').innerHTML = ZONES.map(z =>
      `<button type="button" class="zone" data-zone="${z.id}" aria-pressed="false"><span>${esc(z.name)}</span><small>${zoneList(z).length}</small></button>`).join('');
  }

  function selectZone(id, animate = true) {
    const z = ZONES.find(x => x.id === id);
    if (!z || current === id) return;
    current = id;
    $$('[data-zone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    items = zoneList(z);
    $('[data-show-imgs]').innerHTML = items.map(p => `<img src="${esc(p.images[0].url)}" alt="${esc(p.images[0].alt ?? p.name)}" decoding="async">`).join('');
    $('[data-show-thumbs]').innerHTML = items.map((p, i) => `<button type="button" class="thumb" data-show-go="${i}" aria-label="Ver ${esc(p.name)}"><img src="${esc(p.images[0].url)}" alt="" decoding="async"></button>`).join('') +
      `<a class="thumb thumb-wa" href="${wa(`Hola FlexConfort, tengo molestias en ${z.name.toLowerCase()}. ¿Qué me recomiendan?`)}" target="_blank" rel="noreferrer">¿Dudas? <b>Escríbenos</b></a>`;
    idx = -1;
    show(0, animate);
    if (ON && animate) {
      gsap.fromTo('.thumb', { autoAlpha: 0 }, { autoAlpha: 1, stagger: .04, duration: .45, ease: 'power2.out' });
    }
  }

  function show(i, animate = true) {
    if (!items.length) return;
    i = (i + items.length) % items.length;
    if (i === idx) return;
    const prev = idx; idx = i;
    const p = items[i], imgs = $$('[data-show-imgs] img');
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    $$('[data-show-go]').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    $('[data-show-count]').textContent = `${String(i + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    $('[data-show-card]').innerHTML = `<span class="show-cat">${esc(p.categoryName)}</span><h2><a href="${store(p.slug)}">${esc(p.name)}</a></h2><div class="show-foot">${price(p)}${action(p)}</div>`;
    if (ON && animate) {
      const dir = prev < 0 || i > prev || (prev === items.length - 1 && i === 0) ? 1 : -1;
      gsap.fromTo(imgs[i], { autoAlpha: 0, xPercent: 18 * dir, rotation: 5 * dir, scale: .88 }, { autoAlpha: 1, xPercent: 0, rotation: 0, scale: 1, duration: 1, ease: 'expo.out', overwrite: true });
      if (prev >= 0 && imgs[prev]) gsap.to(imgs[prev], { autoAlpha: 0, xPercent: -18 * dir, rotation: -5 * dir, scale: .88, duration: .5, ease: 'power2.in', overwrite: true });
      gsap.fromTo($$('[data-show-card] > *'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, stagger: .06, duration: .5, ease: 'power2.out' });
    }
    restartBar();
  }

  /* avance automático: lo marca la barra (CSS); se pausa con el cursor encima o fuera de pantalla */
  function restartBar() {
    const bar = $('[data-show-bar]');
    if (REDUCE || !bar) return;
    bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
  }


  /* ---------- Presentación: productos dentro de la forma del logo ---------- */
  const INTRO = ['masajeador-de-pantorrillas', 'cojin-de-gel-panal', 'escultor-facial', 'pistola-de-masaje-muscular'];
  function renderIntro() {
    const featured = PRODUCTS.filter(p => p.featured && p.images[0]);
    const list = INTRO.map(bySlug).filter(p => p && p.images[0]);
    featured.forEach(p => { if (list.length < 4 && !list.includes(p)) list.push(p); });
    $$('.intro .orb-in').forEach((el, i) => {
      const p = list[i];
      if (p) el.innerHTML = `<img src="${esc(p.images[0].url)}" alt="" decoding="async"${i === 0 ? ' fetchpriority="high"' : ''}>`;
    });
  }
  /* ---------- Catálogo: acordeón ---------- */
  const TINTS = ['#E3F8FA', '#E6ECF8', '#FFEDE5', '#D4F3F5', '#EEF1F7', '#FFF3EA', '#E2F1FA'];
  function renderCats() {
    $('[data-cats]').innerHTML = CATEGORIES.map((c, i) => {
      const ps = PRODUCTS.filter(p => p.categorySlug === c.slug);
      const cover = ps.find(p => p.featured && p.images[0]) || ps.find(p => p.images[0]);
      return `<li class="acc-item${i === 0 ? ' on' : ''}" style="--tint:${TINTS[i % TINTS.length]}"><a href="#/productos?categoria=${c.slug}" data-acc-i="${i}">
  ${cover ? `<span class="acc-img"><img src="${esc(cover.images[0].url)}" alt="" loading="lazy" decoding="async"></span>` : ''}
  <span class="acc-v" aria-hidden="true">${esc(c.name)}</span>
  <span class="acc-body"><span class="acc-name">${esc(c.name)}</span><span class="acc-desc">${esc(c.description)}</span><span class="acc-cta">${ps.length} ${ps.length === 1 ? 'producto' : 'productos'} ${ICON.arrow}</span></span>
</a></li>`;
    }).join('');
  }
  function openAcc(i) { $$('.acc-item').forEach((li, k) => li.classList.toggle('on', k === i)); }

  document.addEventListener('click', e => {
    const z = e.target.closest('[data-zone]'); if (z) return selectZone(z.dataset.zone);
    const g = e.target.closest('[data-show-go]'); if (g) return show(+g.dataset.showGo);
    const s = e.target.closest('[data-show-step]'); if (s) return show(idx + Number(s.dataset.showStep));

    const a = e.target.closest('[data-acc-i]');
    if (a && !a.parentElement.classList.contains('on')) { e.preventDefault(); openAcc(Number(a.dataset.accI)); }
  });
  // con mouse: basta pasar por encima; con teclado: al enfocar
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const a = e.target.closest?.('[data-acc-i]'); if (a) openAcc(Number(a.dataset.accI));
  });
  document.addEventListener('focusin', e => {
    const a = e.target.closest?.('[data-acc-i]'); if (a) openAcc(Number(a.dataset.accI));
  });
  /* ---------- Enlaces de WhatsApp ---------- */
  function wireWhatsApp() {
    $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa, a.dataset.phone || SITE.whatsapp); });
    $$('.lp .btn-wa svg').forEach(s => { s.innerHTML = ICON.wa; });
  }

  /* ------------------------------------------------------------------
     Animación
     ------------------------------------------------------------------ */
  function splitWords(el) {
    const words = [];
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span class="wi">${esc(w)}</span></span>`).join(' ');
    el.querySelectorAll('.wi').forEach(w => words.push(w));
    return words;
  }

  /* Se llama desde fx.js dentro de su gsap.context: al salir de la portada
     todo (tweens y ScrollTriggers) se revierte solo. Lenis también es de fx.js. */
  function animate() {
    if (!ON || !$('.lp')) return;
    // 0) Presentación: título, círculos del logo que aparecen y la ola que se dibuja
    const it = splitWords($('#intro-title'));
    gsap.timeline({ delay: .1 })
      .from(it, { yPercent: 115, stagger: .07, duration: 1.1, ease: 'power4.out' }, 0)
      .from('.intro-lead, .intro-cta, .intro-facts li', { autoAlpha: 0, y: 18, stagger: .08, duration: .7 }, .45)
      .from('.intro-wave', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.4, ease: 'power3.inOut' }, .2)
      .from('.intro .orb', { scale: 0, autoAlpha: 0, stagger: .14, duration: 1, ease: 'back.out(1.7)' }, .35)
      .from('.intro-note', { autoAlpha: 0, y: 10, rotation: -8, duration: .6 }, 1.2);
    // la composición sigue al cursor con profundidad distinta por círculo
    const art = $('[data-intro-art]');
    if (FINE && art) {
      const orbs = $$('.orb', art).map(o => ({ d: Number(o.dataset.depth), x: gsap.quickTo(o, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(o, 'y', { duration: .9, ease: 'power3' }) }));
      const intro = $('[data-intro]');
      intro.addEventListener('pointermove', e => {
        const r = intro.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        orbs.forEach(o => { o.x(nx * o.d); o.y(ny * o.d); });
      });
      intro.addEventListener('pointerleave', () => orbs.forEach(o => { o.x(0); o.y(0); }));
    }
    // al bajar, la composición se aleja un poco
    gsap.to('[data-intro-art]', { yPercent: 12, scale: .96, ease: 'none', scrollTrigger: { trigger: '[data-intro]', start: 'top top', end: 'bottom top', scrub: true } });

    // 1) Zonas: entra al llegar
    const h1 = splitWords($('#hero-title'));
    gsap.timeline({ scrollTrigger: { trigger: '#zonas', start: 'top 75%', once: true } })
      .from(h1, { yPercent: 115, stagger: .08, duration: 1, ease: 'power4.out' }, 0)
      .from('.hero-copy > .lead, .hero-cta', { autoAlpha: 0, y: 18, stagger: .1, duration: .7 }, .35)
      .from('.zones', { autoAlpha: 0, y: 16, duration: .6, ease: 'power2.out' }, .45)
      .from('.show-panel', { autoAlpha: 0, scale: .94, duration: 1.1, ease: 'expo.out' }, .15)
      .from('.show-card', { autoAlpha: 0, y: 24, duration: .7 }, .7)
      .from('.thumb', { autoAlpha: 0, stagger: .04, duration: .45 }, .8);
    // 2) Títulos de sección: palabra a palabra al llegar
    $$('[data-split]').forEach(el => {
      if (el.id === 'hero-title') return;
      gsap.from(splitWords(el), { yPercent: 115, stagger: .06, duration: .9, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });

    // 3) Más pedidos y catálogo: entran una sola vez

    gsap.from('.acc-item', { autoAlpha: 0, y: 60, stagger: .07, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '[data-cats]', start: 'top 85%', once: true } });
    // 5) Cómo comprar: pasos y conversación en secuencia
    gsap.from('.step', { autoAlpha: 0, x: -24, stagger: .12, duration: .7, scrollTrigger: { trigger: '[data-steps]', start: 'top 80%', once: true } });
    gsap.from('.bub', { autoAlpha: 0, y: 16, scale: .94, transformOrigin: '50% 100%', stagger: .55, duration: .45, ease: 'back.out(1.8)', scrollTrigger: { trigger: '[data-chat]', start: 'top 75%', once: true } });

    // 6) Nosotros: el texto se enciende palabra a palabra al bajar
    const q = $('[data-scrub]');
    q.innerHTML = q.textContent.trim().split(/\s+/).map(w => `<span>${esc(w)}</span>`).join(' ');
    gsap.fromTo($$('span', q), { opacity: .14 }, { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: q, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    $$('[data-reveal-group]').forEach(g => gsap.from(g.children, { autoAlpha: 0, y: 30, stagger: .1, duration: .8, scrollTrigger: { trigger: g, start: 'top 85%', once: true } }));

    // 7) Cierre
    gsap.from('.final .hand, .final .lead, .final-cta', { autoAlpha: 0, y: 20, stagger: .1, scrollTrigger: { trigger: '.final', start: 'top 70%', once: true } });

  }
  /* ------------------------------------------------------------------
     Montaje (cada vez que se entra a la portada)
     ------------------------------------------------------------------ */
  function mount() {
    if (!$('.lp')) return null;
    current = null; idx = -1; items = [];
    renderZones();
    renderIntro();
    renderCats();
    wireWhatsApp();

    $('[data-show-bar]').addEventListener('animationend', () => show(idx + 1));
    const showEl = $('[data-show]');
    const io = new IntersectionObserver(([e]) => showEl.classList.toggle('is-off', !e.isIntersecting));
    io.observe(showEl);
    // deslizar con el dedo
    const panel = $('.show-panel'); let x0 = null;
    panel.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    panel.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); });
    selectZone('cuello', false);
    return () => io.disconnect();
  }

  window.LP = { mount, animate };})();
