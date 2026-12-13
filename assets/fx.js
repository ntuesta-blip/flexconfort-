/* =====================================================================
   FlexConfort – capa de animación (fx.js)
   Independiente de la tienda: app.js llama a FX.route() tras pintar cada
   página. Si las librerías no cargan o el usuario pide "reducir
   movimiento", no se anima nada y la web funciona igual.
   Librerías (assets/vendor): GSAP + ScrollTrigger, Lenis, Motion, Three.js
   ===================================================================== */
(function () {
  'use strict';

  const mq = q => window.matchMedia ? window.matchMedia(q).matches : false;
  const REDUCE = mq('(prefers-reduced-motion: reduce)');
  const FINE = mq('(hover: hover) and (pointer: fine)');
  const isDesktop = () => mq('(min-width: 1024px)');
  const gsap = window.gsap, ST = window.ScrollTrigger, M = window.Motion;
  const ON = !REDUCE && !!gsap && !!ST;
  // Esferas 3D del hero (Three.js). Desactivadas: el estilo dibujado a mano de la
  // vitrina las sustituye. Pon true para recuperarlas.
  const ORBS = false;
  const main = () => document.getElementById('contenido');

  if (ON) {
    gsap.registerPlugin(ST);
    gsap.defaults({ ease: 'power3.out', duration: 0.8 });
    document.documentElement.classList.add('fx-on');
  }

  /* ------------------------------------------------------------------
     Scroll suave (Lenis) sincronizado con ScrollTrigger
     ------------------------------------------------------------------ */
  let lenis = null;
  if (ON && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------ */
  let ctx = null, cleanups = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanups.push(() => el.removeEventListener(ev, fn, opt)); };

  // Parte un texto en palabras enmascaradas (.fx-w > .fx-wi). Los elementos
  // internos (p. ej. el "cada día" con su subrayado) se animan enteros.
  function splitWords(el) {
    if (!el || el.dataset.split) return [];
    el.dataset.split = '1';
    const units = [];
    [...el.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'fx-w';
          const i = document.createElement('span'); i.className = 'fx-wi'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w); units.push(i);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) units.push(node);
    });
    return units;
  }

  // Aparición escalonada al entrar en pantalla
  function reveal(targets, vars = {}) {
    const els = gsap.utils.toArray(targets);
    if (!els.length) return;
    gsap.set(els, { autoAlpha: 0, y: vars.y ?? 28 });
    ST.batch(els, {
      start: 'top 88%', once: true,
      onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, stagger: vars.stagger ?? 0.07, duration: vars.duration ?? 0.8, overwrite: true })
    });
  }

  // Titular que aparece palabra a palabra al hacer scroll
  function revealHeading(el) {
    const words = splitWords(el);
    if (!words.length) return;
    gsap.from(words, { yPercent: 110, duration: 0.9, stagger: 0.045, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  }

  /* ------------------------------------------------------------------
     Microinteracciones (ratón)
     ------------------------------------------------------------------ */
  // Halo de luz que sigue al cursor (fichas de categoría)
  function spotlight(root) {
    on(root, 'pointermove', e => {
      const t = e.target.closest('.cat-tile, .fx-spot');
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`);
      t.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  // Tarjetas de producto: inclinación 3D + la foto se mueve más que la tarjeta
  function tiltCards(root) {
    let active = null;
    const reset = card => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' });
      gsap.to(card.querySelector('.stage-img'), { x: 0, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' });
    };
    on(root, 'pointermove', e => {
      const card = e.target.closest('.pcard');
      if (active && active !== card) { reset(active); active = null; }
      if (!card) return;
      active = card;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotateY: px * 9, rotateX: -py * 9, transformPerspective: 900, duration: 0.5, ease: 'power2.out' });
      gsap.to(card.querySelector('.stage-img'), { x: px * 16, y: py * 12 - 10, scale: 1.04, duration: 0.5, ease: 'power2.out' });
    });
    on(root, 'pointerleave', () => { if (active) { reset(active); active = null; } });
  }

  // Botón "magnético"
  function magnetic(el, strength = 0.3) {
    if (!el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    on(el, 'pointermove', e => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength);
    });
    on(el, 'pointerleave', () => { xTo(0); yTo(0); });
  }

  /* ------------------------------------------------------------------
     3D del hero: el círculo y los tres puntos del logo como esferas
     que flotan y siguen el cursor. Solo escritorio y con WebGL.
     ------------------------------------------------------------------ */
  let threeLoading = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!threeLoading) threeLoading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'assets/vendor/three.min.js'; s.async = true;
      s.onload = () => res(window.THREE); s.onerror = rej;
      document.head.appendChild(s);
    });
    return threeLoading;
  }

  function heroOrbs(hero) {
    if (!isDesktop() || !FINE) return;
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
    let alive = true, stopFn = null;
    cleanups.push(() => { alive = false; stopFn?.(); });

    loadThree().then(THREE => {
      if (!alive) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'fx-orbs';
      canvas.setAttribute('aria-hidden', 'true');
      hero.prepend(canvas);

      if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;   // colores de marca exactos (sRGB)
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.outputEncoding = THREE.sRGBEncoding;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 18);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xc8f2f5, 0.95));
      const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(-4, 6, 8); scene.add(key);
      const rim = new THREE.DirectionalLight(0x0abfcc, 0.8); rim.position.set(6, -3, -2); scene.add(rim);

      const geo = new THREE.SphereGeometry(1, 64, 64);
      const mat = hex => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.32, metalness: 0.05 });
      const navy = mat(0x061d63), turq = mat(0x0abfcc), orange = mat(0xff491b);
      // Composición en los huecos libres del hero (posición en fracción del hero, radio en fracción del alto):
      // el círculo grande del logo asoma por la esquina, sus tres puntos sobre el titular,
      // y dos acentos de color. d = profundidad para el paralaje con el cursor.
      const defs = [
        { m: navy,   fx: 0.985, fy: 0.07, rf: 0.13,  d: 1.6 },
        { m: navy,   fx: 0.40,  fy: 0.13, rf: 0.016, d: 0.6 },
        { m: navy,   fx: 0.435, fy: 0.10, rf: 0.016, d: 0.7 },
        { m: navy,   fx: 0.47,  fy: 0.13, rf: 0.016, d: 0.8 },
        { m: turq,   fx: 0.99,  fy: 0.88, rf: 0.08,  d: 1.3 },
        { m: orange, fx: 0.52,  fy: 0.70, rf: 0.013, d: 0.5 }
      ];
      const group = new THREE.Group(); scene.add(group);
      const orbs = defs.map((d, i) => {
        const o = new THREE.Mesh(geo, d.m);
        o.userData = { ...d, ph: i * 1.3, grow: 0, bx: 0, by: 0, r: 1 };
        group.add(o); return o;
      });
      // Entrada: crecen desde cero, uno tras otro
      orbs.forEach((o, i) => gsap.to(o.userData, { grow: 1, duration: 1.4, delay: 0.35 + i * 0.08, ease: 'elastic.out(1, 0.6)' }));

      function size() {
        const w = hero.clientWidth, h = hero.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        const halfH = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), halfW = halfH * camera.aspect;
        orbs.forEach(o => { const u = o.userData; u.bx = (u.fx - 0.5) * 2 * halfW; u.by = (0.5 - u.fy) * 2 * halfH; u.r = u.rf * 2 * halfH; });
      }
      size();
      const ro = new ResizeObserver(size); ro.observe(hero);

      const mouse = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
      const onMove = e => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5; };
      window.addEventListener('pointermove', onMove);

      let visible = true, raf = 0;
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) loop(); });
      io.observe(hero);
      const clock = new THREE.Clock();
      function loop() {
        raf = 0;
        if (!alive || !visible || document.hidden) return;
        const t = clock.getElapsedTime();
        cur.x += (mouse.x - cur.x) * 0.05; cur.y += (mouse.y - cur.y) * 0.05;
        orbs.forEach(o => {
          const u = o.userData;
          o.scale.setScalar(Math.max(0.001, u.r * u.grow));
          o.position.x = u.bx + Math.sin(t * 0.5 + u.ph) * 0.12 + cur.x * u.d;
          o.position.y = u.by + Math.cos(t * 0.6 + u.ph) * 0.15 - cur.y * u.d * 0.8;
        });
        renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
      }
      const onVis = () => { if (!document.hidden && !raf) loop(); };
      document.addEventListener('visibilitychange', onVis);
      loop();

      stopFn = () => {
        cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('visibilitychange', onVis);
        geo.dispose(); [navy, turq, orange].forEach(m => m.dispose()); renderer.dispose();
        canvas.remove();
      };
    }).catch(() => {});
  }

  /* ------------------------------------------------------------------
     Páginas
     ------------------------------------------------------------------ */
  function home(root) {
    const hero = root.querySelector('section');
    const col = hero.querySelector('.animate-fade-up');
    col?.classList.remove('animate-fade-up');

    // 1) Entrada del hero: una sola secuencia orquestada
    const h1 = hero.querySelector('h1');
    const words = splitWords(h1);
    const accent = h1.querySelector('span.relative');
    const underline = accent?.querySelector('path');
    const tl = gsap.timeline({ delay: 0.1 });
    tl.from(col.querySelector('p'), { autoAlpha: 0, y: 14, duration: 0.6 })
      .from(words.filter(w => w !== accent), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'power4.out' }, '-=0.3')
      .from(accent, { autoAlpha: 0, y: 30, duration: 0.8, ease: 'back.out(1.6)' }, '-=0.55');
    if (underline) {
      const len = underline.getTotalLength();
      gsap.set(underline, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(underline, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, '-=0.35');
    }
    tl.from(col.querySelectorAll('p.mt-6, .btn'), { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.7 }, '-=0.5')
      .from(hero.querySelector('.showcase'), { autoAlpha: 0, scale: 0.92, y: 20, duration: 1.1, ease: 'expo.out' }, 0.25);

    // 2) Vitrina: el producto se inclina con el cursor
    const stage = hero.querySelector('.showcase-stage');
    if (stage && FINE) {
      const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.8 }), ry = gsap.quickTo(stage, 'rotationY', { duration: 0.8 });
      gsap.set(stage, { transformPerspective: 1000 });
      on(hero, 'pointermove', e => {
        const r = stage.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
      });
      on(hero, 'pointerleave', () => { rx(0); ry(0); });
    }
    // Al hacer scroll el hero se aleja suavemente
    gsap.to(hero.querySelector('.showcase'), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    if (ORBS) heroOrbs(hero);

    // Nota manuscrita: se dibuja al entrar en pantalla
    root.querySelectorAll('.hand-note').forEach(n => ST.create({ trigger: n, start: 'top 85%', once: true, onEnter: () => n.classList.add('is-in') }));

    // 3) Titulares de sección y fichas
    root.querySelectorAll('section:not(:first-child) h2').forEach(revealHeading);
    reveal(root.querySelectorAll('.cat-tile'), { y: 24, stagger: 0.05 });
    reveal(root.querySelectorAll('[data-home-featured] .pcard'), { y: 40, stagger: 0.08 });

    // 4) "Así de fácil es comprar": secuencia guiada por el scroll
    steps(root);

    // 5) Bloque de asesoría
    const cta = [...root.querySelectorAll('section')].pop();
    const box = cta?.querySelector('.rounded-3xl');
    if (box) {
      gsap.from(box, { clipPath: 'inset(12% 6% 12% 6% round 48px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
      magnetic(box.querySelector('.btn-whatsapp'));
    }
  }

  function steps(root) {
    const ol = root.querySelector('ol.relative');
    if (!ol) return;
    const section = ol.closest('section');
    const items = [...ol.querySelectorAll(':scope > li')];
    const path = ol.querySelector(':scope > svg path');

    if (!isDesktop() || !path) { reveal(items, { y: 30, stagger: 0.12 }); return; }

    // Trazo sólido que se dibuja encima de la línea punteada + punto que la recorre
    const svg = path.ownerSVGElement;
    const solid = path.cloneNode();
    solid.removeAttribute('stroke-dasharray');
    solid.setAttribute('stroke', '#0ABFCC'); solid.setAttribute('stroke-width', '3');
    svg.appendChild(solid);
    const len = solid.getTotalLength();
    gsap.set(solid, { strokeDasharray: len, strokeDashoffset: len });
    const dot = document.createElement('span');
    dot.className = 'fx-runner'; dot.setAttribute('aria-hidden', 'true');
    ol.appendChild(dot);
    items.forEach(li => li.classList.add('fx-step'));

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section, start: 'center center', end: '+=110%', scrub: 0.6, pin: true, anticipatePin: 1,
        onUpdate: self => {
          const p = self.progress;
          items.forEach((li, i) => li.classList.toggle('is-active', p >= [0.02, 0.48, 0.95][i]));
        }
      }
    });
    tl.to(solid, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0)
      .fromTo(dot, { left: '16%' }, { left: '84%', ease: 'none', duration: 1 }, 0);
    gsap.from(items, { autoAlpha: 0, y: 40, stagger: 0.12, scrollTrigger: { trigger: section, start: 'top 75%', once: true } });
  }

  function about(root) {
    // Texto que se "enciende" palabra a palabra al desplazarse
    const p = root.querySelector('section p.text-lg');
    if (p) {
      const words = [];
      // envuelve palabras sin romper los <strong>
      p.querySelectorAll('strong').forEach(s => s.classList.add('fx-keep'));
      const walk = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
            const s = document.createElement('span'); s.textContent = part; words.push(s); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
      walk(p);
      gsap.fromTo(words, { opacity: 0.15 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    }
    reveal(root.querySelectorAll('section ul li'), { stagger: 0.1 });
    reveal(root.querySelectorAll('article'), { y: 50, stagger: 0.15 });
    root.querySelectorAll('article h2').forEach(revealHeading);
  }

  function product(root) {
    const img = root.querySelector('[data-main-img]');
    const info = img?.closest('.grid')?.children[1];
    gsap.from(img, { autoAlpha: 0, scale: 0.96, duration: 0.9, ease: 'expo.out' });
    if (info) gsap.from(info.children, { autoAlpha: 0, y: 20, stagger: 0.06, duration: 0.7, delay: 0.1 });
    // Profundidad de la foto principal con el cursor
    if (img && FINE) {
      on(img, 'pointermove', e => {
        const r = img.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(img.querySelector('.stage-img'), { x: px * 24, y: py * 18, scale: 1.06, duration: 0.6, ease: 'power2.out' });
      });
      on(img, 'pointerleave', () => gsap.to(img.querySelector('.stage-img'), { x: 0, y: 0, scale: 1, duration: 0.6 }));
    }
    // Transición al cambiar de miniatura
    on(root, 'click', e => {
      if (!e.target.closest('[data-img]')) return;
      const im = root.querySelector('[data-main-img] .stage-img');
      if (im && M) M.animate(im, { opacity: [0, 1], transform: ['scale(.94)', 'scale(1)'] }, { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] });
    });
    root.querySelectorAll('section h2').forEach(revealHeading);
    reveal(root.querySelectorAll('section .pcard'), { y: 40 });
  }

  function catalog(root) {
    reveal(root.querySelectorAll('[data-results] .pcard'), { y: 36, stagger: 0.05 });
  }

  function policies(root) {
    reveal(root.querySelectorAll('ol > li'), { y: 30, stagger: 0.08 });
  }

  /* ------------------------------------------------------------------
     Contador del carrito: pequeño salto cuando cambia (Motion)
     ------------------------------------------------------------------ */
  function watchCart() {
    const a = document.querySelector('header a[href="#/carrito"]');
    if (!a || !M || REDUCE) return;
    new MutationObserver(() => {
      const b = a.querySelector('[data-cart-count]');
      if (b) M.animate(b, { transform: ['scale(1)', 'scale(1.45)', 'scale(1)'] }, { duration: 0.45, ease: 'easeOut' });
    }).observe(a, { childList: true, subtree: true, characterData: true });
  }

  /* ------------------------------------------------------------------
     Al agregar al carrito: la foto vuela hasta la barra de pedido
     (o al botón del carrito si la barra no está) y esta da un salto.
     ------------------------------------------------------------------ */
  function onCartAdd(e) {
    if (!ON) return;
    const img = e.detail?.img;
    const bar = document.querySelector('.cartbar');
    const barOn = document.body.classList.contains('cartbar-on');
    const target = barOn ? bar.querySelector('.cartbar-icon') : document.querySelector('header a[href="#/carrito"]');
    if (!target) return;

    const bounce = () => gsap.fromTo(barOn ? bar : target, { y: 0 }, { y: -8, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' });
    if (!img || !img.getBoundingClientRect().width) return bounce();

    // destino final (la barra puede estar todavía subiendo)
    const t = target.getBoundingClientRect();
    const shift = barOn ? new DOMMatrixReadOnly(getComputedStyle(bar).transform).m42 : 0;
    const tx = t.left + t.width / 2, ty = t.top - shift + t.height / 2;
    const r = img.getBoundingClientRect();
    const size = Math.min(r.width, r.height) * 0.7;
    const fly = document.createElement('img');
    fly.src = img.currentSrc || img.src; fly.alt = ''; fly.className = 'fx-fly';
    Object.assign(fly.style, { left: `${r.left + r.width / 2 - size / 2}px`, top: `${r.top + r.height / 2 - size / 2}px`, width: `${size}px`, height: `${size}px` });
    document.body.appendChild(fly);
    const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height / 2);
    gsap.timeline({ onComplete: () => { fly.remove(); bounce(); } })
      .to(fly, { x: dx, duration: 0.75, ease: 'power1.inOut' }, 0)
      .to(fly, { y: dy, duration: 0.75, ease: 'back.in(1.6)' }, 0)
      .to(fly, { scale: 0.12, rotation: 25, duration: 0.75, ease: 'power2.in' }, 0)
      .to(fly, { opacity: 0.2, duration: 0.2 }, 0.6);
  }
  window.addEventListener('flex:cart-add', onCartAdd);

  /* ------------------------------------------------------------------
     API para app.js
     ------------------------------------------------------------------ */
  function route(section, parts) {
    if (ctx) { ctx.revert(); ctx = null; }
    cleanups.forEach(f => f()); cleanups = [];
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    const root = main();
    if (!root) return;

    if (!ON) return;
    // Transición entre páginas. clearProps borra el transform al terminar: si quedara
    // en <main>, rompería los elementos fijos (sección anclada y barra de compra móvil).
    gsap.fromTo(root, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'transform,opacity,visibility', onComplete: () => ST.refresh() });

    ctx = gsap.context(() => {
      if (FINE) { tiltCards(root); spotlight(root); }
      if (!section) window.LP?.animate();   // portada: animaciones en assets/landing.js
      else if (section === 'productos' && parts[1]) product(root);
      else if (section === 'productos') catalog(root);
      else if (section === 'nosotros') about(root);
      else if (section === 'politicas') policies(root);
    }, root);
    requestAnimationFrame(() => ST.refresh());
  }

  function scrollTo(el) {
    if (!lenis) return false;
    lenis.scrollTo(el, { offset: -90, duration: 1.1 });
    return true;
  }

  window.FX = { route, scrollTo, refresh: () => ON && ST.refresh() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchCart); else watchCart();
})();
