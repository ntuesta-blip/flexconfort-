/* =====================================================================
   FlexConfort – app del sitio (navegación, catálogo, ficha y carrito)
   Usa las clases de la hoja de estilos original (assets/flexconfort.css).
   Rutas (con # para que funcione abriendo el archivo directamente):
     #/                         Inicio
     #/productos[?categoria=…]  Catálogo
     #/productos/<slug>         Ficha de producto
     #/nosotros                 Nosotros
     #/politicas                Cambios y garantía
     #/carrito                  Carrito
   ===================================================================== */
(function () {
  'use strict';

  const { SITE, CATEGORIES, PRODUCTS } = window.FLEX;
  const main = document.getElementById('contenido');

  /* ------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------ */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 2 });
  const money = n => fmt.format(n);
  const normalize = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const discount = (p, c) => (p === null || c == null || c <= p) ? null : Math.round((1 - p / c) * 100);
  const wa = text => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
  const bySlug = slug => PRODUCTS.find(p => p.slug === slug);
  const catBySlug = slug => CATEGORIES.find(c => c.slug === slug);

  /* ------------------------------------------------------------------
     Iconos (mismos trazos que el sitio)
     ------------------------------------------------------------------ */
  const P = {
    // categorías
    masaje: '<circle cx="12" cy="12" r="3.2"/><path d="M6.5 6.5a7.8 7.8 0 0 0 0 11M17.5 6.5a7.8 7.8 0 0 1 0 11M3.8 3.8a11.6 11.6 0 0 0 0 16.4M20.2 3.8a11.6 11.6 0 0 1 0 16.4"/>',
    almohada: '<path d="M4 8c0-1.7 1.3-3 3-3h10c1.7 0 3 1.3 3 3l-.6 4 .6 4c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3l.6-4z"/><path d="M8 12c1.3-1.2 2.7-1.2 4 0s2.7 1.2 4 0"/>',
    rodilla: '<rect x="7" y="3" width="10" height="18" rx="3.5"/><circle cx="12" cy="12" r="2.6"/><path d="M7 7.5h10M7 16.5h10"/>',
    rostro: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5a4.2 4.2 0 0 0 7 0"/>',
    pesa: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    baston: '<path d="M6 8.5a4 4 0 0 1 8 0V21M12 21h4"/>',
    botiquin: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5V7M12 10.5v6M9 13.5h6"/>',
    paquete: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    // interfaz
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    cart: '<path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.5a2 2 0 0 0 1.9-1.4L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    shield: '<path d="M12 3 5 6v6c0 4.4 3 7.8 7 9 4-1.2 7-4.6 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    sparkle: '<path d="M12 3c.5 4.2 1.8 5.5 6 6-4.2.5-5.5 1.8-6 6-.5-4.2-1.8-5.5-6-6 4.2-.5 5.5-1.8 6-6Z"/><path d="M19 15c.2 1.6.7 2.1 2.3 2.3-1.6.2-2.1.7-2.3 2.3-.2-1.6-.7-2.1-2.3-2.3 1.6-.2 2.1-.7 2.3-2.3Z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z"/>',
    ruler: '<path d="m3.5 15.5 12-12 5 5-12 12z"/><path d="m7 12 2 2M10 9l1.5 1.5M13 6l2 2"/>'
  };
  const WA_PATH = '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z"/>';

  const icon = (name, cls = 'size-5', sw = '1.8') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}">${P[name] || P.paquete}</svg>`;
  const waIcon = (cls = 'size-5') => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="${cls}">${WA_PATH}</svg>`;

  /* Decoraciones de cabecera (puntos, burbujas y onda) */
  // Retoque: sin puntos ni burbujas, para que las cabeceras respiren (se conserva la onda).
  const dots = () => '';
  const bubbles = '';
  const wave = `<svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" class="pointer-events-none block w-full  absolute inset-x-0 bottom-0 h-8 text-white sm:h-12 print:hidden"><path d="M0 64 C 240 128 480 128 720 80 C 960 32 1200 24 1440 72 L1440 120 L0 120 Z" fill="currentColor"></path></svg>`;

  /* ------------------------------------------------------------------
     Carrito (se guarda en localStorage)
     ------------------------------------------------------------------ */
  const CART_KEY = 'flexconfort-cart';
  const Cart = {
    items: (() => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } })(),
    save() { try { localStorage.setItem(CART_KEY, JSON.stringify(this.items)); } catch {} updateCartBadge(); },
    count() { return this.items.reduce((n, i) => n + i.quantity, 0); },
    total() { return this.items.reduce((t, i) => t + (i.price === null ? 0 : i.price * i.quantity), 0); },
    hasUnpriced() { return this.items.some(i => i.price === null); },
    add(p, variant, qty) {
      const key = `${p.id}::${variant}`;
      const found = this.items.find(i => i.key === key);
      if (found) found.quantity = Math.min(99, found.quantity + qty);
      else this.items.push({ key, productId: p.id, slug: p.slug, sku: p.sku, name: p.name, categorySlug: p.categorySlug, image: p.images[0]?.url ?? null, price: p.price, variant, quantity: qty });
      this.save();
    },
    setQuantity(key, q) { const i = this.items.find(x => x.key === key); if (i) { i.quantity = Math.max(1, Math.min(99, q)); this.save(); } },
    remove(key) { this.items = this.items.filter(i => i.key !== key); this.save(); },
    clear() { this.items = []; this.save(); }
  };

  /* ------------------------------------------------------------------
     Header: enlace activo, contador del carrito y menú móvil
     ------------------------------------------------------------------ */
  const NAV_ON = 'bg-turquoise-50 text-navy', NAV_OFF = 'text-muted hover:bg-surface hover:text-navy';
  const MNAV_ON = 'bg-turquoise-50 text-navy', MNAV_OFF = 'text-ink';

  function setActiveNav(section) {
    const target = section ? `#/${section}` : '#/';
    document.querySelectorAll('nav[aria-label="Principal"] a').forEach(a => {
      const on = a.getAttribute('href') === target;
      a.className = `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${on ? NAV_ON : NAV_OFF}`;
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      const svg = a.querySelector('svg');
      if (svg) svg.setAttribute('class', `size-4 ${on ? 'text-turquoise-700' : ''}`);
    });
    document.querySelectorAll('nav[aria-label="Móvil"] a').forEach(a => {
      const on = a.getAttribute('href') === target;
      a.className = `flex items-center gap-3 rounded-xl px-3 py-2.5 text-base font-semibold ${on ? MNAV_ON : MNAV_OFF}`;
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
  }

  function updateCartBadge() {
    const a = document.querySelector('header a[href="#/carrito"]');
    if (!a) return;
    const n = Cart.count();
    a.setAttribute('aria-label', `Ver carrito (${n} ${n === 1 ? 'producto' : 'productos'})`);
    let badge = a.querySelector('[data-cart-count]');
    if (n > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.dataset.cartCount = '';
        badge.className = 'grid min-w-5 place-items-center rounded-full bg-orange px-1.5 text-xs font-bold tabular-nums';
        a.appendChild(badge);
      }
      badge.textContent = n;
    } else if (badge) badge.remove();
    renderCartBar();
  }

  /* Barra de pedido flotante (aparece cuando hay productos; no en el carrito ni en la ficha,
     que ya tienen su propia zona de compra) */
  let cartBar = null;
  function renderCartBar() {
    if (!cartBar) {
      cartBar = document.createElement('a');
      cartBar.href = '#/carrito';
      cartBar.className = 'cartbar';
      document.body.appendChild(cartBar);
    }
    const n = Cart.count(), route = document.body.dataset.route || '';
    const visible = n > 0 && route !== 'carrito' && route !== 'producto';
    document.body.classList.toggle('cartbar-on', visible);
    cartBar.toggleAttribute('inert', !visible);
    cartBar.setAttribute('aria-hidden', String(!visible));
    if (!n) return;
    cartBar.setAttribute('aria-label', `Ver pedido: ${n} ${n === 1 ? 'producto' : 'productos'}, ${money(Cart.total())}`);
    cartBar.innerHTML = `<span class="cartbar-icon">${icon('cart', 'size-5')}<b>${n}</b></span><span class="cartbar-text"><span>${n} ${n === 1 ? 'producto' : 'productos'}</span><strong>${money(Cart.total())}${Cart.hasUnpriced() ? ' + a consultar' : ''}</strong></span><span class="cartbar-cta">Ver pedido ${icon('arrow', 'size-4')}</span>`;
  }

  // "+ Agregar" desde las tarjetas
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-quick-add]');
    if (!b) return;
    e.preventDefault();
    const p = bySlug(b.dataset.quickAdd);
    if (!p) return;
    Cart.add(p, '', 1);
    const img = b.closest('.pcard')?.querySelector('.stage-img') || b.closest('.pick')?.querySelector('.pick-stage img') || (b.closest('[data-show-card]') ? document.querySelector('[data-show-imgs] img.on') : null);
    window.dispatchEvent(new CustomEvent('flex:cart-add', { detail: { img } }));
    const label = b.querySelector('span');
    b.classList.add('is-added'); label.textContent = 'Agregado';
    clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('is-added'); label.textContent = 'Agregar'; }, 1600);
  });

  function setupDrawer() {
    const toggle = document.querySelector('button[aria-controls="mobile-menu"]');
    const panel = document.getElementById('mobile-menu');
    if (!toggle || !panel) return;
    const wrap = panel.parentElement, overlay = panel.previousElementSibling;
    const close = panel.querySelector('button[aria-label="Cerrar menú"]');
    function setOpen(open) {
      wrap.classList.toggle('pointer-events-none', !open);
      wrap.toggleAttribute('inert', !open);
      wrap.setAttribute('aria-hidden', String(!open));
      overlay.classList.toggle('opacity-100', open); overlay.classList.toggle('opacity-0', !open);
      panel.classList.toggle('translate-x-0', open); panel.classList.toggle('-translate-x-full', !open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) close?.focus();
    }
    toggle.addEventListener('click', () => setOpen(true));
    close?.addEventListener('click', () => setOpen(false));
    overlay.addEventListener('click', () => setOpen(false));
    panel.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false); });
  }

  /* ------------------------------------------------------------------
     Componentes
     ------------------------------------------------------------------ */
  function priceHTML(price, compare, size = 'md') {
    const lg = size === 'lg';
    if (price === null) return `<span class="font-semibold text-turquoise-700 ${lg ? 'text-xl' : 'text-sm'}">Consultar precio</span>`;
    const old = compare != null && compare > price
      ? `<span class="text-muted tabular-nums line-through ${lg ? 'text-base' : 'text-sm'}">${money(compare)}</span>` : '';
    return `<span class="flex flex-wrap items-baseline gap-x-2"><span class="font-display font-extrabold text-navy tabular-nums ${lg ? 'text-3xl' : 'text-lg'}">${money(price)}</span>${old}</span>`;
  }

  function productImage(src, alt, p, extra = '', imgCls = 'object-contain p-4', lazy = true) {
    if (!src) {
      return `<div class="relative aspect-square overflow-hidden bg-surface ${extra}"><div class="absolute inset-0 grid place-items-center bg-gradient-to-br from-turquoise-50 via-white to-turquoise-100"><svg viewBox="0 0 400 400" class="absolute inset-0 size-full" aria-hidden="true"><path d="M-20 270 C 60 330 150 330 230 300 C 300 275 350 270 420 300 L 420 420 L -20 420 Z" fill="#0ABFCC" opacity="0.14"></path></svg><div class="relative flex flex-col items-center gap-2 text-navy/70">${icon(p?.categoryIcon || 'paquete', 'size-16', '1.3')}<span class="text-xs font-semibold tracking-wide uppercase">Foto próximamente</span></div></div></div>`;
    }
    // Retoque: la foto se apoya en un "escenario" (luz suave + sombra en el suelo), ver .stage en custom.css
    return `<div class="stage ${extra}"><img alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : ''} decoding="async" class="stage-img" src="${esc(src)}"></div>`;
  }

  function cardHTML(p) {
    const off = discount(p.price, p.compareAtPrice), soldOut = p.stock <= 0;
    const badges = (off ? `<span class="inline-flex items-center gap-1 rounded-full bg-orange px-2.5 py-1 text-xs font-bold text-white">-${off}%</span>` : '') +
      (soldOut ? '<span class="rounded-full bg-navy px-2.5 py-1 text-xs font-bold text-white">Agotado</span>' : '');
    // Toda la tarjeta enlaza a la ficha (enlace "estirado"); el botón de agregar va encima.
    // Solo se agrega directo si no hay que elegir talla/color y hay stock.
    const quick = !soldOut && !p.variants.length;
    const action = quick
      ? `<button type="button" class="pcard-add" data-quick-add="${p.slug}" aria-label="Agregar ${esc(p.name)} al carrito">${icon('cart', 'size-4')}<span>Agregar</span></button>`
      : (!soldOut && p.variants.length ? '<span class="pcard-more">Elegir opción</span>' : '');
    return `<article class="pcard"><div class="relative">${productImage(p.images[0]?.url, p.images[0]?.alt ?? p.name, p)}${badges ? `<div class="absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5">${badges}</div>` : ''}</div><div class="pcard-body"><h3 class="pcard-name"><a class="pcard-link" href="#/productos/${p.slug}">${esc(p.name)}</a></h3><p class="pcard-desc">${esc(p.shortDescription)}</p><div class="pcard-foot">${priceHTML(p.price, p.compareAtPrice)}${action}</div></div></article>`;
  }

  /* Ilustración a mano alzada alrededor de la vitrina (se anima solo con CSS) */
  const DOODLES = `<svg class="doodles" viewBox="0 0 480 480" aria-hidden="true">
  <g class="spark" style="--d:.9s"><path class="ink" pathLength="1" d="M58 34 C60 50 64 54 80 56 C64 58 60 62 58 78 C56 62 52 58 36 56 C52 54 56 50 58 34Z"/></g>
  <g class="spark" style="--d:1.15s"><path class="ink" pathLength="1" d="M104 14 C105 22 107 24 115 25 C107 26 105 28 104 36 C103 28 101 26 93 25 C101 24 103 22 104 14Z"/></g>
  <text class="zz" x="392" y="92" style="--d:0s;font-size:26px">z</text>
  <text class="zz" x="414" y="66" style="--d:1.2s;font-size:34px">z</text>
  <text class="zz" x="440" y="38" style="--d:2.4s;font-size:42px">z</text>
  <path class="ink vib" pathLength="1" style="--d:1.4s" d="M446 206 C456 222 456 242 446 258"/>
  <path class="ink vib" pathLength="1" style="--d:1.55s" d="M460 194 C474 216 474 248 460 270"/>
  <path class="ink vib v3" pathLength="1" style="--d:1.7s" d="M474 182 C492 210 492 254 474 282"/>
  <path class="ink" pathLength="1" style="--d:1.9s" d="M84 156 C70 182 72 208 96 226"/>
  <path class="ink" pathLength="1" style="--d:2.35s" d="M82 214 L97 227 L78 231"/>
  <text class="label" x="6" y="146" style="--d:1.7s">¡alivio real!</text>
</svg>`;

  /* ------------------------------------------------------------------
     Portada: categorías, destacados y vitrina (se arman con data.js)
     ------------------------------------------------------------------ */
  const FLOOR = '<svg class="showcase-floor" viewBox="30 150 510 145" aria-hidden="true"><path fill="currentColor" d="M38 160 C 70 205 130 228 205 226 C 290 224 350 188 420 192 C 470 195 505 222 530 256 C 495 236 455 228 410 233 C 340 241 285 282 205 287 C 125 292 55 245 38 160 Z"/></svg>';

  function homePage() {
    document.title = `${SITE.name} · productos ortopédicos`;
    staticPage('page-inicio');
    // La portada (zonas, escaparate, más pedidos, catálogo) la arma assets/landing.js
    cleanup = window.LP?.mount() || null;
  }
  /* ------------------------------------------------------------------
     Páginas estáticas (marcado original guardado en <template>)
     ------------------------------------------------------------------ */
  function staticPage(id) { main.innerHTML = document.getElementById(id).innerHTML; }

  /* ------------------------------------------------------------------
     Catálogo
     ------------------------------------------------------------------ */
  const ORDERS = { relevancia: 'Destacados', 'precio-asc': 'Precio: menor a mayor', 'precio-desc': 'Precio: mayor a menor', nombre: 'Nombre A–Z' };

  function catalogPage(params) {
    const state = { categoria: params.get('categoria') || '', q: params.get('q') || '', orden: ORDERS[params.get('orden')] ? params.get('orden') : 'relevancia' };
    const chip = (active, slug, inner) => `<button type="button" data-cat="${slug}" aria-pressed="${active}" class="inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink hover:border-turquoise'}">${inner}</button>`;

    main.innerHTML = `
<header class="relative overflow-hidden bg-gradient-to-b from-turquoise-50 to-white">
  ${dots('catalog-dots')}${bubbles}
  <div class="relative mx-auto flex max-w-6xl items-center gap-4 px-4 pt-10 pb-8 sm:gap-5 sm:pt-14">
    <span class="icon-badge size-14 shrink-0 sm:size-16" data-hero-icon></span>
    <div class="min-w-0">
      <p class="text-sm font-semibold text-turquoise-700" data-hero-eyebrow></p>
      <h1 class="font-display text-3xl leading-tight font-black text-navy sm:text-4xl" data-hero-title></h1>
      <p class="mt-1 max-w-2xl text-muted" data-hero-desc></p>
    </div>
  </div>
</header>
<div class="mx-auto max-w-6xl px-4 pb-10">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
    <label class="relative flex-1"><span class="sr-only">Buscar productos</span>${icon('search', 'pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted')}<input type="search" data-search placeholder="Buscar: almohada, rodillera, recargable…" class="w-full rounded-full border border-line bg-white py-3 pr-4 pl-12 outline-none focus:border-turquoise focus:ring-4 focus:ring-turquoise/15"></label>
    <label class="flex items-center gap-2 text-sm text-muted">Ordenar<select data-sort class="rounded-full border border-line bg-white px-4 py-3 font-semibold text-navy outline-none focus:border-turquoise">${Object.entries(ORDERS).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
  </div>
  <div class="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Categorías" data-chips></div>
  <p class="mt-6 text-sm text-muted" aria-live="polite" data-count></p>
  <div data-results></div>
</div>`;

    const $ = s => main.querySelector(s);
    $('[data-search]').value = state.q;
    $('[data-sort]').value = state.orden;

    function syncURL() {
      const u = new URLSearchParams();
      if (state.categoria) u.set('categoria', state.categoria);
      if (state.q.trim()) u.set('q', state.q.trim());
      if (state.orden !== 'relevancia') u.set('orden', state.orden);
      const qs = u.toString();
      history.replaceState(null, '', `#/productos${qs ? '?' + qs : ''}`);
    }

    function update() {
      const cat = catBySlug(state.categoria);
      $('[data-hero-icon]').innerHTML = icon(cat ? cat.icon : 'paquete', 'size-7 sm:size-8');
      $('[data-hero-eyebrow]').textContent = cat ? 'Categoría' : 'Catálogo';
      $('[data-hero-title]').textContent = cat ? cat.name : 'Todos los productos';
      $('[data-hero-desc]').textContent = cat ? cat.description : 'Productos ortopédicos, de descanso y bienestar para toda la familia.';
      document.title = `${cat ? cat.name : 'Productos'} · ${SITE.name}`;

      $('[data-chips]').innerHTML = chip(!state.categoria, '', 'Todos') +
        CATEGORIES.map(c => chip(state.categoria === c.slug, c.slug, `${icon(c.icon, 'size-4')}${esc(c.name)}`)).join('');

      const terms = normalize(state.q.trim()).split(/\s+/).filter(Boolean);
      const list = PRODUCTS.filter(p => {
        if (state.categoria && p.categorySlug !== state.categoria) return false;
        if (!terms.length) return true;
        const hay = normalize([p.name, p.sku || '', p.shortDescription, p.function, p.benefit, p.categoryName, ...p.highlights, ...p.specs.map(s => s.value)].join(' '));
        return terms.every(t => hay.includes(t));
      }).sort((a, b) => {
        const o = state.orden;
        if (o === 'nombre') return a.name.localeCompare(b.name, 'es');
        if (o === 'precio-asc' || o === 'precio-desc') {
          if (a.price === null) return b.price !== null ? 1 : 0;
          if (b.price === null) return -1;
          return o === 'precio-asc' ? a.price - b.price : b.price - a.price;
        }
        return Number(b.featured) - Number(a.featured);
      });

      $('[data-count]').textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
      $('[data-results]').innerHTML = list.length
        ? `<div class="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">${list.map(cardHTML).join('')}</div>`
        : `<div class="mt-6 rounded-2xl border border-dashed border-line p-10 text-center"><p class="font-display text-lg font-bold text-navy">No encontramos productos con esa búsqueda</p><button type="button" data-clear class="mt-3 font-semibold text-turquoise-700 hover:underline">Limpiar filtros</button></div>`;
    }

    $('[data-search]').addEventListener('input', e => { state.q = e.target.value; syncURL(); update(); });
    $('[data-sort]').addEventListener('change', e => { state.orden = e.target.value; syncURL(); update(); });
    function onClick(e) {
      const c = e.target.closest('[data-cat]');
      if (c) { state.categoria = c.dataset.cat; syncURL(); update(); return; }
      if (e.target.closest('[data-clear]')) { state.q = ''; state.categoria = ''; $('[data-search]').value = ''; syncURL(); update(); }
    }
    main.addEventListener('click', onClick);
    cleanup = () => main.removeEventListener('click', onClick);
    update();
  }

  /* ------------------------------------------------------------------
     Ficha de producto
     ------------------------------------------------------------------ */
  function productPage(slug) {
    const p = bySlug(slug);
    if (!p) return notFound();
    document.title = `${p.name} · ${SITE.name}`;

    const off = discount(p.price, p.compareAtPrice);
    const soldOut = p.stock <= 0;
    const maxQty = Math.min(99, Math.max(1, p.stock));
    const related = PRODUCTS.filter(x => x.categorySlug === p.categorySlug && x.slug !== p.slug).slice(0, 4);
    const st = { img: 0, qty: 1, added: false, variants: Object.fromEntries(p.variants.map(v => [v.name, v.options[0] ?? ''])) };

    const thumbs = p.images.length > 1
      ? `<div class="mt-3 flex gap-2 overflow-x-auto" data-thumbs>${p.images.map((im, i) => `<button type="button" data-img="${i}" aria-label="Ver imagen ${i + 1}" aria-current="${i === 0}" class="stage stage-sm size-20 shrink-0 rounded-xl border-2 ${i === 0 ? 'border-turquoise' : 'border-transparent'}"><img alt="" loading="lazy" decoding="async" class="stage-img" src="${esc(im.url)}"></button>`).join('')}</div>` : '';

    const section = (ic, title, body) => `<div><h2 class="flex items-center gap-2 font-display text-xl font-extrabold text-navy"><span class="icon-badge size-8 rounded-xl">${icon(ic, 'size-4')}</span> ${title}</h2>${body}</div>`;

    main.innerHTML = `
<div class="mx-auto max-w-6xl px-4 py-8">
  <nav aria-label="Ruta" class="text-sm text-muted"><ol class="flex flex-wrap items-center gap-1.5"><li><a class="hover:text-navy" href="#/productos">Productos</a></li><li aria-hidden="true">/</li><li><a class="hover:text-navy" href="#/productos?categoria=${p.categorySlug}">${esc(p.categoryName)}</a></li><li aria-hidden="true">/</li><li class="font-semibold text-navy" aria-current="page">${esc(p.name)}</li></ol></nav>
  <div class="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
    <div><div data-main-img>${productImage(p.images[0]?.url, p.images[0]?.alt ?? p.name, p, 'rounded-3xl border border-line', 'object-contain p-4', false)}</div>${thumbs}</div>
    <div>
      <p class="flex flex-wrap items-center gap-x-3 text-sm"><span class="font-semibold tracking-wide text-turquoise-700 uppercase">${esc(p.categoryName)}</span>${p.sku ? `<span class="font-mono text-xs text-muted">SKU: ${esc(p.sku)}</span>` : ''}</p>
      <h1 class="mt-2 font-display text-3xl leading-tight font-black text-navy sm:text-4xl">${esc(p.name)}</h1>
      <p class="mt-3 text-lg text-muted">${esc(p.shortDescription)}</p>
      <div class="mt-5 flex items-center gap-3">${priceHTML(p.price, p.compareAtPrice, 'lg')}${off ? `<span class="rounded-full bg-orange px-2.5 py-1 text-sm font-bold text-white">-${off}%</span>` : ''}</div>
      ${p.highlights.length ? `<ul class="mt-5 flex flex-wrap gap-2">${p.highlights.map(h => `<li class="inline-flex items-center gap-1.5 rounded-full bg-turquoise-50 px-3 py-1.5 text-sm font-semibold text-navy">${icon('check', 'size-4 text-turquoise-700')} ${esc(h)}</li>`).join('')}</ul>` : ''}
      <div class="mt-6 border-t border-line pt-6"><div class="space-y-5" data-buy></div></div>
      <ul class="mt-6 space-y-2 text-sm text-muted">
        <li class="flex items-center gap-3"><span class="icon-badge size-9 rounded-xl">${icon('truck')}</span> Delivery coordinado por WhatsApp a tu distrito.</li>
        <li class="flex items-center gap-3"><span class="icon-badge size-9 rounded-xl">${icon('shield')}</span> Cambios dentro de 5 días. <a class="font-semibold text-navy underline" href="#/politicas">Ver políticas</a></li>
      </ul>
    </div>
  </div>
  <section class="mt-14 grid gap-8 lg:grid-cols-2">
    <div class="space-y-6">
      ${p.function ? section('sparkle', 'Función', `<p class="mt-2 text-ink">${esc(p.function)}</p>`) : ''}
      ${p.benefit ? section('heart', 'Beneficio', `<p class="mt-2 text-ink">${esc(p.benefit)}</p>`) : ''}
    </div>
    ${p.specs.length ? section('ruler', 'Especificaciones', `<dl class="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line">${p.specs.map(s => `<div class="grid grid-cols-[40%_1fr] gap-4 px-4 py-3 odd:bg-surface"><dt class="text-sm font-semibold text-navy">${esc(s.label)}</dt><dd class="text-sm text-ink">${esc(s.value)}</dd></div>`).join('')}</dl>`) : ''}
  </section>
  ${related.length ? `<section class="mt-16"><h2 class="font-display text-2xl font-black text-navy">También te puede interesar</h2><div class="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">${related.map(cardHTML).join('')}</div></section>` : ''}
</div>`;

    const buy = main.querySelector('[data-buy]');
    let stickyVisible = false;

    function renderBuy() {
      const variantText = p.variants.map(v => `${v.name}: ${st.variants[v.name]}`).join(', ');
      const msg = [
        `Hola ${SITE.name}, me interesa este producto:`,
        `• ${p.name}${p.sku ? ` [${p.sku}]` : ''}${variantText ? ` (${variantText})` : ''} × ${st.qty}`,
        p.price !== null ? `Precio web: ${money(p.price)}` : '¿Me podrían indicar el precio?',
        soldOut ? '¿Cuándo vuelve a estar disponible?' : ''
      ].filter(Boolean).join('\n');

      buy.innerHTML = `
${p.variants.map(v => `<fieldset><legend class="text-sm font-semibold text-navy">${esc(v.name)}: <span class="font-normal text-muted">${esc(st.variants[v.name])}</span></legend><div class="mt-2 flex flex-wrap gap-2">${v.options.map(o => { const on = st.variants[v.name] === o; return `<button type="button" data-variant="${esc(v.name)}" data-option="${esc(o)}" aria-pressed="${on}" class="inline-flex items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-sm font-semibold transition-all ${on ? 'border-navy bg-navy text-white shadow-md shadow-navy/20' : 'border-line text-ink hover:-translate-y-0.5 hover:border-turquoise'}">${on ? icon('check', 'size-4') : ''}${esc(o)}</button>`; }).join('')}</div></fieldset>`).join('')}
${soldOut
  ? `<p class="flex items-center gap-2 rounded-xl bg-orange/10 px-4 py-3 text-sm font-semibold text-orange-600">${icon('clock', 'size-5 shrink-0')}Producto agotado por el momento. Escríbenos para avisarte cuando llegue.</p>`
  : `<div class="flex flex-wrap items-center gap-3"><div class="flex items-center rounded-full border border-line"><button type="button" data-qty="-1" class="grid size-11 place-items-center text-xl text-navy disabled:opacity-30" ${st.qty <= 1 ? 'disabled' : ''} aria-label="Disminuir cantidad">−</button><span class="w-8 text-center font-bold tabular-nums" aria-live="polite">${st.qty}</span><button type="button" data-qty="1" class="grid size-11 place-items-center text-xl text-navy disabled:opacity-30" ${st.qty >= maxQty ? 'disabled' : ''} aria-label="Aumentar cantidad">+</button></div><button type="button" data-add class="btn flex-1 ${st.added ? 'btn-turquoise' : 'btn-primary'}">${st.added ? icon('check') : icon('cart')}${st.added ? 'Agregado al carrito' : 'Agregar al carrito'}</button></div>`}
${st.added ? `<a href="#/carrito" class="btn btn-navy group w-full">${icon('cart')} Ir al carrito y confirmar pedido${icon('arrow', 'btn-arrow')}</a>` : ''}
<a href="${wa(msg)}" target="_blank" rel="noreferrer" class="btn btn-outline w-full">${waIcon('size-5 text-[#25D366]')} ${soldOut || p.price === null ? 'Consultar por WhatsApp' : 'Preguntar por WhatsApp'}</a>
<div data-sticky class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-200 md:hidden ${stickyVisible ? 'translate-y-0' : 'translate-y-full'}" aria-hidden="${!stickyVisible}" ${stickyVisible ? '' : 'inert'}><div class="flex items-center gap-3"><div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold text-navy">${esc(p.name)}</p><p class="font-display font-extrabold text-navy tabular-nums">${p.price === null ? 'Consultar precio' : money(p.price)}</p></div>${soldOut
  ? `<a href="${wa(msg)}" target="_blank" rel="noreferrer" class="btn btn-whatsapp btn-sm">${waIcon()} Consultar</a>`
  : st.added ? `<a href="#/carrito" class="btn btn-navy btn-sm">${icon('cart')} Ver carrito</a>`
  : `<button type="button" data-add class="btn btn-primary btn-sm">${icon('cart')} Agregar</button>`}</div></div>`;
    }

    function setSticky(v) {
      stickyVisible = v;
      const el = buy.querySelector('[data-sticky]');
      if (!el) return;
      el.classList.toggle('translate-y-0', v); el.classList.toggle('translate-y-full', !v);
      el.setAttribute('aria-hidden', String(!v)); el.toggleAttribute('inert', !v);
    }

    buy.addEventListener('click', e => {
      const v = e.target.closest('[data-variant]');
      if (v) { st.variants[v.dataset.variant] = v.dataset.option; st.added = false; return renderBuy(); }
      const q = e.target.closest('[data-qty]');
      if (q) { st.qty = Math.min(maxQty, Math.max(1, st.qty + Number(q.dataset.qty))); return renderBuy(); }
      if (e.target.closest('[data-add]')) {
        Cart.add(p, p.variants.map(x => `${x.name}: ${st.variants[x.name]}`).join(', '), st.qty);
        window.dispatchEvent(new CustomEvent('flex:cart-add', { detail: { img: main.querySelector('[data-main-img] .stage-img') } }));
        st.added = true; renderBuy();
      }
    });

    main.querySelector('[data-thumbs]')?.addEventListener('click', e => {
      const b = e.target.closest('[data-img]');
      if (!b) return;
      st.img = Number(b.dataset.img);
      const im = p.images[st.img];
      main.querySelector('[data-main-img]').innerHTML = productImage(im.url, im.alt ?? p.name, p, 'rounded-3xl border border-line', 'object-contain p-4', false);
      main.querySelectorAll('[data-img]').forEach((x, i) => {
        x.setAttribute('aria-current', String(i === st.img));
        x.classList.toggle('border-turquoise', i === st.img); x.classList.toggle('border-transparent', i !== st.img);
      });
    });

    renderBuy();

    // Barra fija inferior en móvil: aparece al pasar la zona de compra
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([en]) => setSticky(!en.isIntersecting && en.boundingClientRect.top < 0));
      io.observe(buy);
      cleanup = () => io.disconnect();
    }
  }

  /* ------------------------------------------------------------------
     Carrito
     ------------------------------------------------------------------ */
  function cartPage() {
    document.title = `Carrito · ${SITE.name}`;
    if (!Cart.items.length) return staticPage('page-carrito-vacio');

    const form = { customerName: '', phone: '', district: '', address: '', notes: '' };
    let accepted = false, error = null;
    const input = 'mt-1 w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-turquoise focus:ring-4 focus:ring-turquoise/15';

    function render() {
      if (!Cart.items.length) return staticPage('page-carrito-vacio');
      const n = Cart.count();
      main.innerHTML = `
<header class="relative overflow-hidden bg-gradient-to-b from-turquoise-50 to-white print:bg-none">
  ${dots('page-hero-dots')}${bubbles}${wave}
  <div class="relative mx-auto flex max-w-6xl items-start gap-4 px-4 pt-10 pb-14 sm:gap-5 sm:pt-14 sm:pb-20">
    <span class="icon-badge size-14 shrink-0 sm:size-16 print:hidden">${icon('cart', 'size-7 sm:size-8')}</span>
    <div class="min-w-0">
      <p class="text-sm font-semibold text-turquoise-700">${n} ${n === 1 ? 'producto' : 'productos'}</p>
      <h1 class="font-display text-3xl leading-tight font-black text-navy sm:text-4xl">Tu pedido</h1>
      <div class="mt-2 max-w-2xl text-muted sm:text-lg">No cobramos en línea: al enviar, se abre WhatsApp con tu pedido y coordinamos el pago y la entrega contigo.</div>
    </div>
  </div>
</header>
<div class="mx-auto max-w-6xl px-4 pb-10"><div class="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
  <ul class="h-fit divide-y divide-line rounded-2xl border border-line">${Cart.items.map(i => `
    <li class="flex gap-4 p-4">
      <a href="#/productos/${i.slug}" class="w-20 shrink-0 sm:w-24">${productImage(i.image, i.name, bySlug(i.slug), 'rounded-xl')}</a>
      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex items-start justify-between gap-3">
          <div><a href="#/productos/${i.slug}" class="font-display font-bold text-navy hover:underline">${esc(i.name)}</a>${i.variant ? `<p class="text-sm text-muted">${esc(i.variant)}</p>` : ''}${i.sku ? `<p class="font-mono text-xs text-muted">SKU: ${esc(i.sku)}</p>` : ''}</div>
          <button type="button" data-remove="${esc(i.key)}" class="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-orange" aria-label="Quitar ${esc(i.name)}">${icon('trash')}</button>
        </div>
        <div class="mt-auto flex items-center justify-between gap-3 pt-3">
          <div class="flex items-center rounded-full border border-line"><button type="button" data-dec="${esc(i.key)}" class="grid size-9 place-items-center text-navy" aria-label="Disminuir">−</button><span class="w-7 text-center text-sm font-bold tabular-nums">${i.quantity}</span><button type="button" data-inc="${esc(i.key)}" class="grid size-9 place-items-center text-navy" aria-label="Aumentar">+</button></div>
          <span class="font-display font-extrabold text-navy tabular-nums">${i.price === null ? '<span class="text-sm font-semibold text-turquoise-700">Consultar</span>' : money(i.price * i.quantity)}</span>
        </div>
      </div>
    </li>`).join('')}
  </ul>
  <form data-order class="h-fit space-y-4 rounded-2xl bg-surface p-6 lg:sticky lg:top-28" novalidate>
    <div class="flex items-baseline justify-between border-b border-line pb-4"><span class="font-semibold text-navy">Total</span><span class="font-display text-2xl font-black text-navy tabular-nums">${money(Cart.total())}</span></div>
    ${Cart.hasUnpriced() ? '<p class="text-sm text-turquoise-700">Incluye productos con precio a consultar.</p>' : ''}
    <label class="block text-sm font-semibold text-navy">Nombre completo *<input name="customerName" required autocomplete="name" class="${input}" value="${esc(form.customerName)}"></label>
    <label class="block text-sm font-semibold text-navy">Celular / WhatsApp *<input name="phone" required type="tel" inputmode="tel" autocomplete="tel" placeholder="9XX XXX XXX" class="${input}" value="${esc(form.phone)}"></label>
    <label class="block text-sm font-semibold text-navy">Distrito<input name="district" autocomplete="address-level2" class="${input}" value="${esc(form.district)}"></label>
    <label class="block text-sm font-semibold text-navy">Dirección de entrega<input name="address" autocomplete="street-address" class="${input}" value="${esc(form.address)}"></label>
    <label class="block text-sm font-semibold text-navy">Nota (opcional)<textarea name="notes" rows="2" class="${input}">${esc(form.notes)}</textarea></label>
    <label class="flex items-start gap-3 text-sm text-ink"><input type="checkbox" name="accepted" ${accepted ? 'checked' : ''} class="mt-0.5 size-5 shrink-0 accent-navy"><span>Acepto los <a href="#/terminos" class="font-semibold text-navy underline">Términos y condiciones</a> y autorizo el uso de mis datos para gestionar mi pedido según la <a href="#/privacidad" class="font-semibold text-navy underline">Política de privacidad</a>.</span></label>
    ${error ? `<p class="rounded-xl bg-orange/10 px-4 py-3 text-sm font-semibold text-orange-600" role="alert">${esc(error)}</p>` : ''}
    <button type="submit" class="btn btn-whatsapp w-full">${waIcon()}Enviar pedido por WhatsApp</button>
    <p class="text-center text-xs text-muted">Revisa también nuestra <a href="#/politicas" class="underline">política de cambios y garantía</a>.</p>
  </form>
</div></div>`;
    }

    main.oninput = e => {
      const t = e.target;
      if (t.name in form) form[t.name] = t.value;
      if (t.name === 'accepted') accepted = t.checked;
    };
    main.onchange = main.oninput;
    main.onclick = e => {
      const r = e.target.closest('[data-remove]'), d = e.target.closest('[data-dec]'), i = e.target.closest('[data-inc]');
      if (r) { Cart.remove(r.dataset.remove); render(); }
      else if (d) { const it = Cart.items.find(x => x.key === d.dataset.dec); it.quantity <= 1 ? Cart.remove(it.key) : Cart.setQuantity(it.key, it.quantity - 1); render(); }
      else if (i) { const it = Cart.items.find(x => x.key === i.dataset.inc); Cart.setQuantity(it.key, it.quantity + 1); render(); }
    };
    main.onsubmit = e => {
      if (!e.target.matches('[data-order]')) return;
      e.preventDefault();
      const name = form.customerName.trim(), phone = form.phone.replace(/[^\d+ ]/g, '').trim();
      error = name.length < 2 ? 'Ingresa tu nombre.'
        : phone.replace(/\D/g, '').length < 9 ? 'Ingresa un celular válido (9 dígitos).'
        : !accepted ? 'Debes aceptar la política de privacidad.'
        : Cart.items.length > 30 ? 'Demasiados productos en un solo pedido.' : null;
      if (error) return render();

      const code = `WEB-${Date.now().toString().slice(-5)}`;
      const msg = [
        `Hola ${SITE.name}, quiero hacer este pedido (${code}):`, '',
        ...Cart.items.map(i => `• ${i.quantity} × ${i.name}${i.sku ? ` [${i.sku}]` : ''}${i.variant ? ` (${i.variant})` : ''} — ${i.price === null ? 'precio a consultar' : money(i.price * i.quantity)}`),
        '', `Total: ${money(Cart.total())}${Cart.hasUnpriced() ? ' + productos a consultar' : ''}`, '',
        `Nombre: ${name}`, `Celular: ${phone}`,
        form.district.trim() ? `Distrito: ${form.district.trim()}` : null,
        form.address.trim() ? `Dirección: ${form.address.trim()}` : null,
        form.notes.trim() ? `Nota: ${form.notes.trim()}` : null
      ].filter(x => x !== null).join('\n');
      Cart.clear();
      window.location.href = wa(msg);
    };
    cleanup = () => { main.oninput = main.onchange = main.onclick = main.onsubmit = null; };
    render();
  }

  /* ------------------------------------------------------------------
     Libro de Reclamaciones (formulario con la misma validación que el original)
     Para registrar hojas de verdad hace falta un servidor: conecta tu
     backend en la función saveComplaint().
     ------------------------------------------------------------------ */
  async function saveComplaint(data) {
    // Sin servidor conectado: el sitio original responde con este mismo mensaje.
    return { ok: false, error: 'El Libro de Reclamaciones no está disponible en este momento. Escríbenos por WhatsApp.' };
    // Ejemplo con un backend propio:
    // const r = await fetch('/api/reclamaciones', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    // const j = await r.json(); return r.ok ? { ok: true, code: j.code, createdAt: j.createdAt } : { ok: false, error: j.error };
  }

  function complaintPage() {
    document.title = `Libro de Reclamaciones · ${SITE.name}`;
    staticPage('page-libro-de-reclamaciones');
    const host = main.querySelector('[data-complaint-form]');
    if (!host) return;

    const f = { fullName: '', documentType: 'DNI', documentNumber: '', address: '', phone: '', email: '', isMinor: false, guardianName: '', itemType: 'producto', itemDescription: '', orderCode: '', amount: '', kind: 'reclamo', detail: '', request: '', accepted: false };
    let error = null, sending = false;
    const inp = 'mt-1 w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none focus:border-turquoise focus:ring-4 focus:ring-turquoise/15';
    const field = (label, control) => `<label class="block text-sm font-semibold text-navy">${label}${control}</label>`;
    const text = (name, attrs = '', extra = '') => `<input name="${name}" ${attrs} class="${inp}${extra}" value="${esc(f[name])}">`;
    const area = (name, rows, max, ph = '') => `<textarea name="${name}" required rows="${rows}" maxlength="${max}" ${ph ? `placeholder="${ph}"` : ''} class="${inp}">${esc(f[name])}</textarea>`;
    const toggle = (name, value, label) => `<label class="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border-2 text-sm font-bold transition-colors sm:flex-none sm:px-8 ${f[name] === value ? 'border-navy bg-navy text-white' : 'border-line text-ink'}"><input type="radio" name="${name}" value="${value}" ${f[name] === value ? 'checked' : ''} class="sr-only">${label}</label>`;
    const fieldset = (title, body) => `<fieldset class="space-y-4 rounded-2xl border border-line p-4 sm:p-6"><legend class="px-2 font-display font-extrabold text-navy">${title}</legend>${body}</fieldset>`;

    function render() {
      host.innerHTML = `
<form class="mt-8 space-y-8" data-complaint novalidate>
  ${fieldset('1. Identificación del consumidor', `
    ${field('Nombre completo *', text('fullName', 'required autocomplete="name"'))}
    <div class="grid gap-4 sm:grid-cols-[160px_1fr]">
      ${field('Documento *', `<select name="documentType" class="${inp}">${[['DNI', 'DNI'], ['CE', 'Carné de extranjería'], ['Pasaporte', 'Pasaporte'], ['RUC', 'RUC']].map(([v, l]) => `<option value="${v}" ${f.documentType === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
      ${field('Número de documento *', text('documentNumber', 'required inputmode="numeric"'))}
    </div>
    ${field('Domicilio *', text('address', 'required autocomplete="street-address"'))}
    <div class="grid gap-4 sm:grid-cols-2">
      ${field('Teléfono *', text('phone', 'required type="tel" inputmode="tel" autocomplete="tel"'))}
      ${field('Correo electrónico *', text('email', 'required type="email" autocomplete="email"'))}
    </div>
    <label class="flex items-start gap-3 text-sm"><input type="checkbox" name="isMinor" ${f.isMinor ? 'checked' : ''} class="mt-0.5 size-5 accent-navy">Soy menor de edad</label>
    ${f.isMinor ? field('Nombre del padre, madre o apoderado *', text('guardianName', 'required')) : ''}`)}
  ${fieldset('2. Identificación del bien contratado', `
    <div class="flex gap-3">${toggle('itemType', 'producto', 'Producto')}${toggle('itemType', 'servicio', 'Servicio')}</div>
    ${field('Descripción *', text('itemDescription', 'required placeholder="Ej. Almohada de látex 40×60 cm"'))}
    <div class="grid gap-4 sm:grid-cols-2">
      ${field('N.º de pedido (opcional)', text('orderCode', 'placeholder="FC-1001"', ' uppercase'))}
      ${field('Monto reclamado S/ (opcional)', text('amount', 'inputmode="decimal" placeholder="0.00"'))}
    </div>`)}
  ${fieldset('3. Detalle de la reclamación', `
    <div class="flex gap-3">${toggle('kind', 'reclamo', 'Reclamo')}${toggle('kind', 'queja', 'Queja')}</div>
    ${field('Detalle *', area('detail', 5, 3000))}
    ${field('Pedido del consumidor *', area('request', 3, 2000, '¿Qué solución esperas?'))}`)}
  <label class="flex items-start gap-3 text-sm"><input type="checkbox" name="accepted" ${f.accepted ? 'checked' : ''} class="mt-0.5 size-5 shrink-0 accent-navy"><span>Declaro que la información es verdadera y autorizo el tratamiento de mis datos para atender esta reclamación, según la <a href="#/privacidad" class="font-semibold text-navy underline">Política de privacidad</a>.</span></label>
  ${error ? `<p role="alert" class="rounded-xl bg-orange/10 px-4 py-3 text-sm font-semibold text-orange-600">${esc(error)}</p>` : ''}
  <button type="submit" ${sending ? 'disabled' : ''} class="h-12 w-full rounded-full bg-navy px-8 font-bold text-white hover:bg-navy-800 disabled:opacity-60 sm:w-auto">${sending ? 'Enviando…' : 'Enviar hoja de reclamación'}</button>
</form>`;
    }

    function validate() {
      const t = v => String(v ?? '').trim();
      if (t(f.fullName).length < 3) return 'Ingresa tu nombre completo.';
      if (t(f.documentNumber).length < 6) return 'Ingresa tu número de documento.';
      if (t(f.address).length < 5) return 'Ingresa tu domicilio.';
      if (t(f.phone).replace(/\D/g, '').length < 7) return 'Ingresa un teléfono válido.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t(f.email))) return 'Ingresa un correo válido.';
      if (f.isMinor && t(f.guardianName).length < 3) return 'Ingresa el nombre del padre, madre o apoderado.';
      if (t(f.itemDescription).length < 3) return 'Describe el producto o servicio.';
      if (t(f.detail).length < 10) return 'Describe el detalle de tu reclamo o queja.';
      if (t(f.request).length < 3) return 'Indica tu pedido.';
      if (!f.accepted) return 'Debes confirmar que la información es verdadera.';
      const amt = t(f.amount).replace(',', '.');
      if (amt && !(Number(amt) >= 0)) return 'El monto reclamado no es válido.';
      return null;
    }

    function showReceipt(code, createdAt) {
      const rows = [
        ['N.º de hoja', code],
        ['Fecha', new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Lima' }).format(new Date(createdAt))],
        ['Proveedor', 'Inversiones Ardipal S.A.C. · RUC 20610652931'],
        ['Domicilio del proveedor', 'Jr. Camaná N.° 435, Cercado de Lima, Lima'],
        ['Consumidor', f.fullName], ['Documento', `${f.documentType} ${f.documentNumber}`], ['Domicilio', f.address],
        ['Teléfono / correo', `${f.phone} · ${f.email}`],
        ...(f.isMinor ? [['Padre, madre o apoderado', f.guardianName]] : []),
        ['Bien contratado', `${f.itemType === 'producto' ? 'Producto' : 'Servicio'}: ${f.itemDescription}`],
        ...(f.orderCode ? [['N.º de pedido', f.orderCode.toUpperCase()]] : []),
        ...(f.amount ? [['Monto reclamado', `S/ ${Number(f.amount.replace(',', '.')).toFixed(2)}`]] : []),
        ['Tipo', f.kind === 'reclamo' ? 'Reclamo' : 'Queja'], ['Detalle', f.detail], ['Pedido', f.request]
      ];
      host.innerHTML = `<section class="mt-8" aria-live="polite"><div class="rounded-2xl bg-green-50 p-5 text-green-800 print:hidden"><p class="font-display text-lg font-extrabold">Hoja registrada: ${esc(code)}</p><p class="mt-1 text-sm">Guarda o imprime esta constancia. Te responderemos al correo ${esc(f.email)} en un plazo no mayor de 15 días hábiles.</p></div><dl class="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line">${rows.map(([k, v]) => `<div class="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[200px_1fr] sm:gap-4"><dt class="font-semibold text-navy">${esc(k)}</dt><dd class="whitespace-pre-line text-ink">${esc(v)}</dd></div>`).join('')}</dl><button type="button" onclick="window.print()" class="mt-6 h-12 w-full rounded-full border-2 border-navy px-8 font-bold text-navy hover:bg-navy hover:text-white sm:w-auto print:hidden">Imprimir o guardar como PDF</button></section>`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    host.addEventListener('input', e => {
      const el = e.target;
      if (!(el.name in f)) return;
      if (el.type === 'checkbox') { f[el.name] = el.checked; if (el.name === 'isMinor') render(); }
      else if (el.type === 'radio') { f[el.name] = el.value; render(); }
      else f[el.name] = el.value;
    });
    host.addEventListener('change', e => { if (e.target.type === 'radio' || e.target.tagName === 'SELECT') { f[e.target.name] = e.target.value; if (e.target.type === 'radio') render(); } });
    host.addEventListener('submit', async e => {
      e.preventDefault();
      error = validate();
      if (error) return render();
      sending = true; render();
      const r = await saveComplaint({ ...f });
      sending = false;
      if (r.ok) return showReceipt(r.code, r.createdAt);
      error = r.error; render();
    });
    render();
  }

  function notFound() {
    document.title = `Página no encontrada · ${SITE.name}`;
    main.innerHTML = `<div class="mx-auto max-w-xl px-4 py-20 text-center"><h1 class="font-display text-3xl font-black text-navy">No encontramos esta página</h1><p class="mt-3 text-muted">Puede que el enlace haya cambiado.</p><a href="#/productos" class="btn btn-primary mt-8">${icon('cart')} Ver productos${icon('arrow', 'btn-arrow')}</a></div>`;
  }

  /* ------------------------------------------------------------------
     Router
     ------------------------------------------------------------------ */
  let cleanup = null;

  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, query = ''] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = new URLSearchParams(query);
    const section = parts[0] || '';

    setActiveNav(section);
    document.body.dataset.route = section === 'productos' && parts[1] ? 'producto' : section || 'inicio';
    updateCartBadge();

    if (!section) homePage();
    else if (section === 'productos' && parts[1]) productPage(decodeURIComponent(parts[1]));
    else if (section === 'productos') catalogPage(params);
    else if (section === 'nosotros') { document.title = `Nosotros · ${SITE.name}`; staticPage('page-nosotros'); }
    else if (section === 'politicas') { document.title = `Cambios y garantía · ${SITE.name}`; staticPage('page-politicas'); }
    else if (section === 'carrito') cartPage();
    else if (section === 'terminos') { document.title = `Términos y condiciones · ${SITE.name}`; staticPage('page-terminos'); }
    else if (section === 'privacidad') { document.title = `Política de privacidad · ${SITE.name}`; staticPage('page-privacidad'); }
    else if (section === 'cookies') { document.title = `Política de cookies · ${SITE.name}`; staticPage('page-cookies'); }
    else if (section === 'libro-de-reclamaciones') complaintPage();
    else notFound();

    window.scrollTo(0, 0);
    window.FX?.route(section, parts);   // animaciones (assets/fx.js); opcional
  }

  // Anclas internas (#categorias, #contenido) sin romper el router
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/')) return;
    e.preventDefault();
    const el = document.getElementById(href.slice(1));
    if (el) { if (!window.FX?.scrollTo(el)) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (href === '#contenido') el.focus?.(); }
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('storage', e => { if (e.key === CART_KEY) { try { Cart.items = JSON.parse(e.newValue) || []; } catch {} updateCartBadge(); } });

  setupDrawer();
  updateCartBadge();
  route();
})();
