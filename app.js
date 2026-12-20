/* =========================================================
   TRUFEROS — Lógica interactiva y Auto-Cotizador en Soles
   Presentación única: Doypack x10 trufas
   WhatsApp oficial único: +51 946 551 889
   ========================================================= */

const WA_NUMBER = '51946551889';
const WA_DISPLAY = '946 551 889';

const FLAVORS = [
  {
    id: 'mix',
    name: 'Mix (los 5 sabores)',
    shortName: 'Mix',
    packPrice: 20.0,
    unitPrice: 2.0,
    img: 'assets/sabor-mix.jpg',
    badge: 'Más pedido',
    badgeClass: 'badge-popular',
    desc: 'Los 5 sabores oficiales surtidos juntos dentro de un mismo Doypack (Maní, Coco, Almendra, Pecana y Avellana). Ideal para probar de todo o compartir.'
  },
  {
    id: 'mani',
    name: 'Maní',
    shortName: 'Maní',
    packPrice: 20.0,
    unitPrice: 2.0,
    img: 'assets/sabor-mani.jpg',
    badge: '',
    badgeClass: '',
    desc: 'Trufa cremosa de chocolate cubierta con abundante maní tostado crocante. Un clásico irresistible.'
  },
  {
    id: 'coco',
    name: 'Coco',
    shortName: 'Coco',
    packPrice: 20.0,
    unitPrice: 2.0,
    img: 'assets/sabor-coco.jpg',
    badge: '',
    badgeClass: '',
    desc: 'Base intensa de cacao envuelta en coco rallado fresco y suave. Equilibrio perfecto entre dulce y textura.'
  },
  {
    id: 'almendra',
    name: 'Almendra (sola)',
    shortName: 'Almendra',
    packPrice: 23.0,
    unitPrice: 2.3,
    img: 'assets/sabor-almendra.jpg',
    badge: 'Especial',
    badgeClass: '',
    desc: 'Chocolate artesanal con trozos generosos de almendra seleccionada. Toque tostado y elegante.'
  },
  {
    id: 'pecana',
    name: 'Pecana (sola)',
    shortName: 'Pecana',
    packPrice: 23.0,
    unitPrice: 2.3,
    img: 'assets/sabor-pecana.jpg',
    badge: 'Especial',
    badgeClass: '',
    desc: 'Pecanas crocantes picadas al momento sobre nuestra trufa de chocolate. Sabor profundo y sofisticado.'
  },
  {
    id: 'avellana',
    name: 'Avellana (sola)',
    shortName: 'Avellana',
    packPrice: 25.0,
    unitPrice: 2.5,
    img: 'assets/sabor-avellana.jpg',
    badge: 'Premium',
    badgeClass: 'badge-premium',
    desc: 'Nuestra favorita más intensa: trufa artesanal cubierta con avellanas crocantes de aroma inconfundible.'
  }
];

const FLAVOR_MAP = Object.fromEntries(FLAVORS.map((f) => [f.id, f]));

const DOYPACK_TRUFAS = 10;
const LINE_A_MIN_PACKS = 3; // 30 trufas mínimo para eventos
const PREMIUM_FINISH_MIN_DOYPACKS = 20;
const DOYPACK_COLOR_MIN_QTY = 20;
const PIROTINES_MIN_DOYPACKS = 10;

const VOLUME_TIERS = [
  { minPacks: 3, label: '3 Doypacks (30 u.)', discountPct: 0, premiumFinish: false },
  { minPacks: 5, label: '5 Doypacks (50 u.)', discountPct: 2, premiumFinish: false },
  { minPacks: 10, label: '10 Doypacks (100 u.)', discountPct: 5, premiumFinish: false },
  { minPacks: 15, label: '15 Doypacks (150 u.)', discountPct: 10, premiumFinish: false },
  { minPacks: 20, label: '20 Doypacks (200 u.)', discountPct: 10, premiumFinish: true },
  { minPacks: 30, label: '30+ Doypacks (300+ u.)', discountPct: 12, premiumFinish: true }
];

/* ---------------- Utilidades puras ---------------- */

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function formatPEN(value) {
  return `S/ ${round2(value).toFixed(2)}`;
}

function buildWaUrl(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getDiscountPctForPacks(totalPacks) {
  if (totalPacks >= 30) return 12;
  if (totalPacks >= 15) return 10;
  if (totalPacks >= 10) return 5;
  if (totalPacks >= 5) return 2;
  return 0;
}

function hasPremiumFinish(totalPacks) {
  return totalPacks >= PREMIUM_FINISH_MIN_DOYPACKS;
}

function getFinishLabel(totalPacks) {
  return hasPremiumFinish(totalPacks)
    ? 'Acabado Premium'
    : 'Estándar';
}

function getLeadTimeLabel(totalTrufas) {
  return totalTrufas >= 300 ? '72 horas (3 días)' : '48 horas (2 días)';
}

function getFlavorById(id) {
  return FLAVOR_MAP[id] || FLAVORS[0];
}

/**
 * Calcula una cotización exacta de Línea A (Eventos / Mesa Dulce en Doypacks x10).
 * items: Array<{ flavorId: string, packs: number }>
 */
function calculateLineA(items, includePirotines = false) {
  const cleanItems = items
    .map((it) => ({
      flavor: getFlavorById(it.flavorId),
      packs: Math.max(0, Math.floor(Number(it.packs) || 0))
    }))
    .filter((it) => it.packs > 0);

  const totalPacks = cleanItems.reduce((acc, it) => acc + it.packs, 0);
  const totalTrufas = totalPacks * DOYPACK_TRUFAS;
  const rawSubtotal = round2(
    cleanItems.reduce((acc, it) => acc + it.packs * it.flavor.packPrice, 0)
  );
  const discountPct = getDiscountPctForPacks(totalPacks);
  const discountFactor = 1 - discountPct / 100;

  const breakdown = cleanItems.map((it) => {
    const packFinal = round2(it.flavor.packPrice * discountFactor);
    const lineRaw = round2(it.packs * it.flavor.packPrice);
    const lineTotal = round2(it.packs * it.flavor.packPrice * discountFactor);
    return {
      flavorId: it.flavor.id,
      name: it.flavor.name,
      shortName: it.flavor.shortName,
      packs: it.packs,
      trufas: it.packs * DOYPACK_TRUFAS,
      packBase: it.flavor.packPrice,
      packFinal,
      lineRaw,
      lineTotal
    };
  });

  const discountedSubtotal = round2(
    breakdown.reduce((acc, row) => acc + row.lineTotal, 0)
  );
  const savings = round2(rawSubtotal - discountedSubtotal);

  const total = round2(discountedSubtotal);
  const effectiveUnitPerTrufa = totalTrufas > 0 ? round2(total / totalTrufas) : 0;
  const deposit50 = round2(total * 0.5);
  const balance = round2(total - deposit50);
  const premiumFinish = hasPremiumFinish(totalPacks);
  const pirotinesEligible = totalPacks >= PIROTINES_MIN_DOYPACKS;
  const pirotinesApplied = pirotinesEligible && Boolean(includePirotines);

  return {
    line: 'A',
    totalPacks,
    totalTrufas,
    discountPct,
    rawSubtotal,
    discountedSubtotal,
    savings,
    premiumFinish,
    finishLabel: getFinishLabel(totalPacks),
    pirotinesEligible,
    pirotinesApplied,
    total,
    effectiveUnitPerTrufa,
    deposit50,
    balance,
    leadTime: getLeadTimeLabel(totalTrufas),
    breakdown
  };
}

/**
 * Calcula una cotización exacta de Línea B (Pedidos Corporativos en Doypacks x10).
 * Sin descuento por volumen. Acabado Premium y Color Negro/Blanco desbloqueados desde 20 Doypacks.
 * Pirotines opcionales sin recargo desde 10 Doypacks.
 */
function calculateLineB(opts) {
  const {
    flavorId = 'mix',
    doypackQty = 20,
    doypackColor = 'Negro Mate',
    includePirotines = false
  } = opts || {};

  const flavor = getFlavorById(flavorId);
  const totalPacks = Math.max(1, Math.floor(Number(doypackQty) || 1));
  const totalTrufas = totalPacks * DOYPACK_TRUFAS;
  const premiumFinish = hasPremiumFinish(totalPacks);
  const pirotinesEligible = totalPacks >= PIROTINES_MIN_DOYPACKS;
  const pirotinesApplied = pirotinesEligible && Boolean(includePirotines);
  const colorUnlocked = totalPacks >= DOYPACK_COLOR_MIN_QTY;
  const effectiveColor = colorUnlocked ? doypackColor : 'Transparente / Según stock';
  const unitPackPrice = flavor.packPrice;
  const total = round2(totalPacks * unitPackPrice);
  const deposit50 = round2(total * 0.5);
  const balance = round2(total - deposit50);

  return {
    line: 'B',
    flavor,
    totalPacks,
    totalTrufas,
    premiumFinish,
    finishLabel: getFinishLabel(totalPacks),
    pirotinesEligible,
    pirotinesApplied,
    colorUnlocked,
    colorRequested: doypackColor,
    effectiveColor,
    unitPackPrice,
    effectiveUnitPerTrufa: flavor.unitPrice,
    discountPct: 0,
    savings: 0,
    total,
    deposit50,
    balance,
    leadTime: getLeadTimeLabel(totalTrufas),
    breakdown: [
      {
        label: `${totalPacks} ${totalPacks === 1 ? 'Doypack' : 'Doypacks'} x10 · ${flavor.name}`,
        detail: `${formatPEN(unitPackPrice)} c/u`
      },
      {
        label: 'Color de Doypack',
        detail: effectiveColor
      }
    ]
  };
}

function appendDeliveryLines(lines, data) {
  const { name, date, district, address, reference } = data || {};
  if (name || date || district || address || reference) {
    lines.push('');
    lines.push('*Datos de delivery:*');
    if (name) lines.push(`• Nombre / Empresa: ${name}`);
    if (date) lines.push(`• Fecha del evento: ${date}`);
    if (district) lines.push(`• Distrito de entrega: ${district}`);
    if (address) lines.push(`• Dirección: ${address}`);
    if (reference) lines.push(`• Referencia: ${reference}`);
  }
}

function buildQuoteMessage(quote, extra) {
  const { name, date, district, address, reference } = extra || {};
  const lines = [];

  lines.push('Hola *Truferos*, quiero confirmar esta cotización desde su web:');
  lines.push('');

  if (quote.line === 'A') {
    lines.push('📦 *Línea A — Eventos / Mesa Dulce (Doypacks x10)*');
    lines.push('(Presentación única en Doypacks de 10 trufas · Escala progresiva)');
    lines.push('');
    lines.push('*Detalle de sabores:*');
    const hasMixInA = quote.breakdown.some((row) => row.flavorId === 'mix');
    quote.breakdown.forEach((row) => {
      lines.push(
        `• ${row.packs} Doypacks (${row.trufas} u.) ${row.name} — ${formatPEN(row.packFinal)}/pack (${formatPEN(row.lineTotal)})`
      );
    });
    if (hasMixInA) {
      lines.push('(En Mix, los 5 sabores vienen surtidos juntos en cada Doypack)');
    }
    lines.push('');
    lines.push(`• *Total:* ${quote.totalPacks} Doypacks (${quote.totalTrufas} trufas)`);
    lines.push(`• *Descuento por volumen:* -${quote.discountPct}% (${formatPEN(quote.savings)} de ahorro)`);
    lines.push(`• *Acabado:* ${quote.finishLabel}`);
    if (quote.pirotinesEligible) {
      lines.push(`• *Pirotines individuales:* ${quote.pirotinesApplied ? 'Sí, incluir (opcional sin recargo)' : 'No requeridos'}`);
    }
    lines.push('• *Delivery:* Aparte según distrito en Lima (solo delivery, sin recojos)');
    lines.push(`• *Precio unitario efectivo:* ${formatPEN(quote.effectiveUnitPerTrufa)}/trufa`);
    lines.push(`• *TOTAL:* ${formatPEN(quote.total)}`);
  } else {
    lines.push('🏢 *Línea B — Pedidos Corporativos (Doypacks x10)*');
    lines.push('(Sin descuento por volumen)');
    lines.push('');
    lines.push(`• *Cantidad:* ${quote.totalPacks} ${quote.totalPacks === 1 ? 'Doypack' : 'Doypacks'} x10 (${quote.totalTrufas} trufas)`);
    lines.push(`• *Sabor:* ${quote.flavor.name} (${formatPEN(quote.unitPackPrice)}/pack)`);
    if (quote.flavor.id === 'mix') {
      lines.push('(En Mix, los 5 sabores vienen surtidos juntos en cada Doypack)');
    }
    lines.push(`• *Acabado:* ${quote.finishLabel}`);
    if (quote.pirotinesEligible) {
      lines.push(`• *Pirotines individuales:* ${quote.pirotinesApplied ? 'Sí, incluir (opcional sin recargo)' : 'No requeridos'}`);
    }
    lines.push(`• *Color de Doypack:* ${quote.effectiveColor}`);
    lines.push('• *Delivery:* Aparte según distrito en Lima (solo delivery, sin recojos)');
    lines.push(`• *TOTAL:* ${formatPEN(quote.total)}`);
  }

  lines.push('');
  lines.push('*Condiciones:*');
  lines.push(`• Reserva con 50% de adelanto: *${formatPEN(quote.deposit50)}* (Yape / Plin / transferencia)`);
  lines.push(`• Saldo previo al despacho: *${formatPEN(quote.balance)}*`);
  lines.push(`• Anticipación mínima: *${quote.leadTime}*`);

  appendDeliveryLines(lines, { name, date, district, address, reference });

  lines.push('');
  lines.push('¿Me confirman disponibilidad y costo de envío? Gracias.');

  return lines.join('\n');
}

/* ---------------- Inicialización en navegador ---------------- */

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const state = {
      expressCart: Object.fromEntries(FLAVORS.map((f) => [f.id, 0])),
      expressPirotines: false,
      delivery: {
        name: '',
        district: '',
        address: '',
        reference: ''
      },

      activeLine: 'A',
      lineAMode: 'single', // 'single' | 'combine'
      lineAFlavor: 'mix',
      lineAPacks: 15,
      lineACombine: {
        mix: 5,
        mani: 3,
        coco: 2,
        almendra: 3,
        pecana: 2,
        avellana: 0
      },
      includePirotines: false,

      doypackFlavor: 'mix',
      doypackQty: 20,
      doypackColor: 'Negro Mate'
    };

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));

    const yearEl = $('#currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Toast
    let toastTimer = null;
    function showToast(msg) {
      const el = $('#toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
    }

    // Menú móvil
    const navToggle = $('#navToggle');
    const navLinks = $('#navLinks');
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        navToggle.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', String(open));
      });
      $$('#navLinks a').forEach((a) => {
        a.addEventListener('click', () => {
          navLinks.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    /* ========= SECCIÓN 1: SABORES Y PEDIDO EXPRESS ========= */
    const flavorsGrid = $('#flavorsGrid');

    function renderFlavors() {
      if (!flavorsGrid) return;
      flavorsGrid.innerHTML = FLAVORS.map((f) => {
        const qty = state.expressCart[f.id] || 0;
        const badgeHtml = f.badge
          ? `<span class="flavor-badge ${f.badgeClass}">${f.badge}</span>`
          : '';
        return `
          <article class="flavor-card ${qty > 0 ? 'has-qty' : ''}" data-flavor-card="${f.id}">
            <div class="flavor-img-wrap ${f.id === 'mix' ? 'is-pouch' : ''}">
              <img src="${f.img}" alt="Trufas artesanales sabor ${f.name}" loading="lazy">
              ${badgeHtml}
            </div>
            ${f.id === 'mix' ? '<span class="ref-caption">* Imagen referencial</span>' : ''}
            <div class="flavor-body">
              <div class="flavor-title-row">
                <h3 class="flavor-title">${f.name}</h3>
                <span class="flavor-price">${formatPEN(f.packPrice)}</span>
              </div>
              <div class="flavor-unit">Doypack x10 trufas · ${formatPEN(f.unitPrice)}/trufa</div>
              <p class="flavor-desc">${f.desc}</p>
              <div class="flavor-controls">
                <div class="flavor-qty-wrap" aria-label="Cantidad de Doypacks de ${f.name}">
                  <button type="button" class="f-btn" data-f-dec="${f.id}" aria-label="Quitar 1 Doypack de ${f.name}">−</button>
                  <span class="f-count" data-f-count="${f.id}">${qty}</span>
                  <button type="button" class="f-btn" data-f-inc="${f.id}" aria-label="Agregar 1 Doypack de ${f.name}">+</button>
                </div>
                <button type="button" class="flavor-single-wa" data-f-quick="${f.id}">Pedir 1 pack</button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    function updateExpressSummary() {
      let totalPacks = 0;
      let subtotal = 0;
      const lines = [];

      FLAVORS.forEach((f) => {
        const q = state.expressCart[f.id] || 0;
        if (q > 0) {
          const lineTotal = round2(q * f.packPrice);
          totalPacks += q;
          subtotal = round2(subtotal + lineTotal);
          lines.push(`• ${q} x Doypack x10 — ${f.name} (${formatPEN(lineTotal)})`);
        }
      });

      const totalTrufas = totalPacks * DOYPACK_TRUFAS;
      $('#expressPackBadge').textContent = 'Doypack x10';
      $('#expressSubtotal').textContent = formatPEN(subtotal);
      $('#expressClearBtn').hidden = totalPacks === 0;

      const pirotinesWrap = $('#expressPirotinesWrap');
      const pirotinesCb = $('#expressPirotinesCheckbox');
      if (pirotinesWrap && pirotinesCb) {
        const eligible = totalPacks >= PIROTINES_MIN_DOYPACKS;
        pirotinesWrap.hidden = !eligible;
        if (!eligible) {
          state.expressPirotines = false;
          pirotinesCb.checked = false;
        }
      }

      if (totalPacks === 0) {
        $('#expressHeadline').textContent = 'Arma tu pedido desde 10 trufas';
        $('#expressMeta').innerHTML =
          'Suma Doypacks con <strong>+</strong> para enviarnos tu pedido exacto por WhatsApp · Despacho el mismo día según stock (7:00 a.m. – 3:00 p.m.) · Delivery aparte según distrito.';
      } else {
        $('#expressHeadline').textContent = `${totalPacks} ${totalPacks === 1 ? 'Doypack' : 'Doypacks'} · ${totalTrufas} trufas`;
        const finishNote = hasPremiumFinish(totalPacks)
          ? '★ Incluye Acabado Premium en tu presentación.'
          : 'Color de Doypack según disponibilidad (no a elección).';
        $('#expressMeta').textContent = `${finishNote} Delivery aparte según distrito (solo delivery, sin recojos).`;
      }

      FLAVORS.forEach((f) => {
        const q = state.expressCart[f.id] || 0;
        const countEl = document.querySelector(`[data-f-count="${f.id}"]`);
        const cardEl = document.querySelector(`[data-flavor-card="${f.id}"]`);
        if (countEl) countEl.textContent = String(q);
        if (cardEl) cardEl.classList.toggle('has-qty', q > 0);
      });

      return { totalPacks, totalTrufas, subtotal, lines };
    }

    function sendExpressToWhatsApp(singleFlavorId = null) {
      let lines = [];
      if (singleFlavorId) {
        if (!validateDelivery('exp')) return;
        const f = getFlavorById(singleFlavorId);
        lines = [
          'Hola *Truferos*, quiero pedir este Doypack desde su web:',
          '',
          `• 1 x Doypack x10 — ${f.name} (${formatPEN(f.packPrice)})`,
          f.id === 'mix' ? '(En Mix, los 5 sabores vienen surtidos juntos en cada Doypack)' : null,
          '• Total trufas: 10 trufas',
          '• Color de Doypack: Según disponibilidad',
          `• Subtotal estimado: *${formatPEN(f.packPrice)}*`,
          '• Delivery: Aparte según distrito en Lima (solo delivery, sin recojos)'
        ].filter((l) => l !== null);
        appendDeliveryLines(lines, state.delivery);
        lines.push('', '¿Me confirman stock para hoy y costo de envío? Gracias.');
      } else {
        const { totalPacks, totalTrufas, subtotal, lines: itemLines } = updateExpressSummary();
        if (totalPacks === 0) {
          showToast('Agrega al menos 1 Doypack con + para enviar tu pedido');
          return;
        }
        if (!validateDelivery('exp')) return;
        lines = [
          'Hola *Truferos*, quiero hacer este pedido desde su web:',
          '',
          '*Presentación:* Doypack x10',
          ...itemLines,
          (state.expressCart.mix || 0) > 0
            ? '(En Mix, los 5 sabores vienen surtidos juntos en cada Doypack)'
            : null,
          '',
          `• Total: ${totalPacks} ${totalPacks === 1 ? 'Doypack' : 'Doypacks'} (${totalTrufas} trufas)`,
          `• Acabado: ${getFinishLabel(totalPacks)}`,
          totalPacks >= PIROTINES_MIN_DOYPACKS
            ? `• Pirotines individuales: ${state.expressPirotines ? 'Sí, incluir (opcional sin recargo)' : 'No requeridos'}`
            : null,
          `• Subtotal estimado: *${formatPEN(subtotal)}*`,
          '• Color de Doypack: Según disponibilidad (color a elección desde 20 Doypacks corporativos)',
          '• Delivery: Aparte según distrito en Lima (solo delivery, sin recojos)',
          '• Pago: Yape / Plin / transferencia'
        ].filter((l) => l !== null);
        appendDeliveryLines(lines, state.delivery);
        lines.push('', '¿Me confirman stock y costo de envío? Gracias.');
      }

      window.open(buildWaUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
    }

    renderFlavors();
    updateExpressSummary();

    if (flavorsGrid) {
      flavorsGrid.addEventListener('click', (e) => {
        const inc = e.target.closest('[data-f-inc]');
        const dec = e.target.closest('[data-f-dec]');
        const quick = e.target.closest('[data-f-quick]');
        if (inc) {
          const id = inc.dataset.fInc;
          state.expressCart[id] = (state.expressCart[id] || 0) + 1;
          updateExpressSummary();
        } else if (dec) {
          const id = dec.dataset.fDec;
          state.expressCart[id] = Math.max(0, (state.expressCart[id] || 0) - 1);
          updateExpressSummary();
        } else if (quick) {
          sendExpressToWhatsApp(quick.dataset.fQuick);
        }
      });
    }

    $('#expressPirotinesCheckbox')?.addEventListener('change', (e) => {
      state.expressPirotines = e.target.checked;
    });

    $('#expressSendBtn')?.addEventListener('click', () => sendExpressToWhatsApp(null));
    $('#expressClearBtn')?.addEventListener('click', () => {
      FLAVORS.forEach((f) => (state.expressCart[f.id] = 0));
      state.expressPirotines = false;
      updateExpressSummary();
    });

    /* ========= SECCIÓN 2: AUTO-COTIZADOR ========= */

    function renderFlavorChips(containerSelector, activeId) {
      const el = $(containerSelector);
      if (!el) return;
      el.innerHTML = FLAVORS.map(
        (f) => `
          <button type="button" class="flavor-chip ${f.id === activeId ? 'active' : ''}" data-chip-id="${f.id}">
            <strong>${f.shortName === 'Mix' ? 'Mix (5 sabores)' : f.shortName}</strong>
            <span>${formatPEN(f.packPrice)} / pack x10</span>
          </button>
        `
      ).join('');
    }

    function renderCombineGrid() {
      const el = $('#lineACombineGrid');
      if (!el) return;
      el.innerHTML = FLAVORS.map(
        (f) => `
        <div class="combine-item">
          <div class="combine-item-info">
            <strong>${f.shortName === 'Mix' ? 'Mix (5 sabores)' : f.shortName}</strong>
            <span>${formatPEN(f.packPrice)} / Doypack x10</span>
          </div>
          <input type="number" min="0" step="1" value="${state.lineACombine[f.id] || 0}" data-combine-id="${f.id}" aria-label="Cantidad de Doypacks sabor ${f.name}" inputmode="numeric">
        </div>
      `
      ).join('');
    }

    function renderScaleTable(baseFlavor, currentPacks) {
      const tbody = $('#scaleTableBody');
      const titleEl = $('#scaleTableTitle');
      if (!tbody || !titleEl) return;

      const labelName =
        state.lineAMode === 'combine'
          ? 'Referencia base (Mix/Maní/Coco S/ 20.00/pack)'
          : `${baseFlavor.name} (base ${formatPEN(baseFlavor.packPrice)}/pack)`;
      titleEl.textContent = `Escala progresiva — ${labelName}`;

      const refPackPrice = state.lineAMode === 'combine' ? 20.0 : baseFlavor.packPrice;

      tbody.innerHTML = VOLUME_TIERS.map((tier, idx) => {
        const nextTier = VOLUME_TIERS[idx + 1];
        const isCurrent =
          currentPacks >= tier.minPacks &&
          (!nextTier || currentPacks < nextTier.minPacks);
        const packFinal = round2(refPackPrice * (1 - tier.discountPct / 100));
        const total = round2(packFinal * tier.minPacks);
        const finishText = tier.premiumFinish ? '★ Acabado Premium' : 'Estándar';
        return `
          <tr class="${isCurrent ? 'active-tier' : ''}" data-tier-packs="${tier.minPacks}">
            <td><strong>${tier.label}</strong></td>
            <td>${tier.discountPct === 0 ? '0%' : `-${tier.discountPct}%`}</td>
            <td>${formatPEN(packFinal)}/pack</td>
            <td>${finishText}</td>
            <td>${formatPEN(total)}</td>
          </tr>
        `;
      }).join('');
    }

    function getCurrentQuote() {
      if (state.activeLine === 'A') {
        const items =
          state.lineAMode === 'single'
            ? [{ flavorId: state.lineAFlavor, packs: state.lineAPacks }]
            : FLAVORS.map((f) => ({ flavorId: f.id, packs: state.lineACombine[f.id] || 0 }));
        return calculateLineA(items, state.includePirotines);
      }

      return calculateLineB({
        flavorId: state.doypackFlavor,
        doypackQty: state.doypackQty,
        doypackColor: state.doypackColor,
        includePirotines: state.includePirotines
      });
    }

    function getOptionalData() {
      return {
        name: state.delivery.name,
        date: ($('#optDate')?.value || '').trim(),
        district: state.delivery.district,
        address: state.delivery.address,
        reference: state.delivery.reference
      };
    }

    function updateDirectWaLink() {
      const btn = $('#directWaBtn');
      if (!btn) return;
      const lines = [
        'Hola *Truferos*, quisiera consultar disponibilidad y hacer un pedido.',
        '• Modalidad: Solo delivery en Lima (envío aparte según distrito)'
      ];
      appendDeliveryLines(lines, state.delivery);
      btn.href = buildWaUrl(lines.join('\n'));
    }

    const DELIVERY_FIELD_MAP = {
      name: ['#expName', '#optName', '#directName'],
      district: ['#expDistrict', '#optDistrict', '#directDistrict'],
      address: ['#expAddress', '#optAddress', '#directAddress'],
      reference: ['#expReference', '#optReference', '#directReference']
    };

    const DELIVERY_LABELS = {
      name: 'Nombre',
      district: 'Distrito (Lima)',
      address: 'Dirección de entrega',
      reference: 'Referencia'
    };

    const DELIVERY_ERROR_IDS = {
      exp: '#expDeliveryError',
      opt: '#optDeliveryError',
      direct: '#directDeliveryError'
    };

    const SECTION_INDEX = { exp: 0, opt: 1, direct: 2 };

    function clearDeliveryErrors(field = null) {
      if (field && DELIVERY_FIELD_MAP[field]) {
        DELIVERY_FIELD_MAP[field].forEach((sel) => {
          $(sel)?.classList.remove('input-error');
        });
      }
      const allFilled = Object.keys(DELIVERY_LABELS).every((k) => Boolean(state.delivery[k]));
      if (allFilled) {
        Object.values(DELIVERY_ERROR_IDS).forEach((errSel) => {
          const el = $(errSel);
          if (el) {
            el.hidden = true;
            el.textContent = '';
          }
        });
      }
    }

    function validateDelivery(section) {
      const idx = SECTION_INDEX[section] ?? 0;
      const missingFields = [];
      let firstMissingEl = null;

      Object.keys(DELIVERY_LABELS).forEach((field) => {
        const el = $(DELIVERY_FIELD_MAP[field][idx]);
        const isEmpty = !state.delivery[field];
        if (el) el.classList.toggle('input-error', isEmpty);
        if (isEmpty) {
          missingFields.push(DELIVERY_LABELS[field]);
          if (!firstMissingEl) firstMissingEl = el;
        }
      });

      const errEl = $(DELIVERY_ERROR_IDS[section]);
      if (missingFields.length > 0) {
        const msg = `Completa los datos de delivery obligatorios para continuar: ${missingFields.join(', ')}.`;
        if (errEl) {
          errEl.textContent = msg;
          errEl.hidden = false;
        }
        showToast(`Faltan datos de delivery: ${missingFields.join(', ')}`);
        if (firstMissingEl) {
          firstMissingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          firstMissingEl.focus({ preventScroll: true });
        }
        return false;
      }

      if (errEl) {
        errEl.hidden = true;
        errEl.textContent = '';
      }
      return true;
    }

    Object.entries(DELIVERY_FIELD_MAP).forEach(([field, selectors]) => {
      selectors.forEach((sel) => {
        const input = $(sel);
        if (!input) return;
        input.addEventListener('input', (e) => {
          const raw = e.target.value;
          state.delivery[field] = raw.trim();
          selectors.forEach((otherSel) => {
            if (otherSel !== sel) {
              const other = $(otherSel);
              if (other && other.value !== raw) other.value = raw;
            }
          });
          if (state.delivery[field]) clearDeliveryErrors(field);
          updateQuoteUI();
          updateDirectWaLink();
        });
      });
    });

    function updateFinishBanner(el, totalPacks) {
      if (!el) return;
      const unlocked = hasPremiumFinish(totalPacks);
      el.classList.toggle('unlocked', unlocked);
      if (unlocked) {
        el.innerHTML =
          '★ <strong>Incluye Acabado Premium</strong> en tu presentación sin recargo adicional.';
      } else {
        const missing = Math.max(0, PREMIUM_FINISH_MIN_DOYPACKS - totalPacks);
        el.innerHTML = `Presentación estándar · Te faltan <strong>${missing} ${missing === 1 ? 'Doypack' : 'Doypacks'}</strong> para incluir nuestro <strong>Acabado Premium</strong>.`;
      }
    }

    function updateQuoteUI() {
      const isA = state.activeLine === 'A';
      $('#tabLineA').classList.toggle('active', isA);
      $('#tabLineA').setAttribute('aria-selected', String(isA));
      $('#tabLineB').classList.toggle('active', !isA);
      $('#tabLineB').setAttribute('aria-selected', String(!isA));
      $('#panelLineA').hidden = !isA;
      $('#panelLineB').hidden = isA;

      if (isA) {
        const isSingle = state.lineAMode === 'single';
        $('#modeASingle').hidden = !isSingle;
        $('#modeACombine').hidden = isSingle;
        $$('[data-mode-a]').forEach((b) =>
          b.classList.toggle('active', b.dataset.modeA === state.lineAMode)
        );
        renderFlavorChips('#lineAFlavorChips', state.lineAFlavor);

        $$('[data-qty-a]').forEach((p) =>
          p.classList.toggle('active', Number(p.dataset.qtyA) === state.lineAPacks)
        );
        const qtyInput = $('#lineAQtyInput');
        if (qtyInput && document.activeElement !== qtyInput) {
          qtyInput.value = String(state.lineAPacks);
        }

        updateFinishBanner($('#lineAFinishStatus'), state.lineAPacks);

        const combinedPacks = FLAVORS.reduce(
          (acc, f) => acc + (Number(state.lineACombine[f.id]) || 0),
          0
        );
        $('#combineTotalCount').textContent = `${combinedPacks} ${combinedPacks === 1 ? 'Doypack' : 'Doypacks'} (${combinedPacks * DOYPACK_TRUFAS} trufas)`;
        $('#combineWarning').hidden = combinedPacks >= LINE_A_MIN_PACKS;
      } else {
        renderFlavorChips('#lineBDoypackFlavorChips', state.doypackFlavor);
        $$('[data-doypack-qty]').forEach((p) =>
          p.classList.toggle('active', Number(p.dataset.doypackQty) === state.doypackQty)
        );
        const dInput = $('#doypackQtyInput');
        if (dInput && document.activeElement !== dInput) {
          dInput.value = String(state.doypackQty);
        }

        updateFinishBanner($('#doypackFinishStatus'), state.doypackQty);

        // Regla estricta: Negro Mate o Blanco Mate SOLO desde 20 Doypacks
        const unlocked = state.doypackQty >= DOYPACK_COLOR_MIN_QTY;
        if (!unlocked && (state.doypackColor === 'Negro Mate' || state.doypackColor === 'Blanco Mate')) {
          state.doypackColor = 'Transparente / Según stock';
        }
        $$('#doypackColorSelector .color-btn').forEach((btn) => {
          const c = btn.dataset.color;
          const isLocked = !unlocked && (c === 'Negro Mate' || c === 'Blanco Mate');
          const isActive = c === state.doypackColor;
          btn.classList.toggle('locked', isLocked);
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-disabled', String(isLocked));
          btn.setAttribute('aria-pressed', String(isActive));
        });

        const lockAlert = $('#doypackColorLock');
        if (lockAlert) {
          lockAlert.hidden = unlocked;
          if (!unlocked) {
            const missing = DOYPACK_COLOR_MIN_QTY - state.doypackQty;
            $('#doypackColorLockText').textContent = `El mínimo para elegir Doypack Negro o Blanco es de 20 unidades (te faltan ${missing}). Con menos de 20 u. se entrega según disponibilidad / transparente.`;
          }
        }
      }

      const quote = getCurrentQuote();

      // Estado de pirotines opcionales sin recargo (desde 10 Doypacks)
      const pirotinesCb = $('#pirotinesCheckbox');
      const pirotinesText = $('#pirotinesStatusText');
      if (pirotinesCb && pirotinesText) {
        pirotinesCb.disabled = !quote.pirotinesEligible;
        if (!quote.pirotinesEligible) {
          pirotinesCb.checked = false;
          state.includePirotines = false;
          const missingP = Math.max(0, PIROTINES_MIN_DOYPACKS - quote.totalPacks);
          pirotinesText.innerHTML = `Opcional sin recargo desde <strong>10 Doypacks</strong> (te faltan <strong>${missingP}</strong> ${missingP === 1 ? 'Doypack' : 'Doypacks'})`;
        } else {
          pirotinesCb.checked = quote.pirotinesApplied;
          pirotinesText.innerHTML = `✓ Disponible sin recargo (<strong>S/ 0.00</strong>) — marca si deseas incluir pirotines individuales`;
        }
      }

      if (isA) {
        const baseFlavor = getFlavorById(state.lineAFlavor);
        renderScaleTable(baseFlavor, quote.totalPacks);
      }

      // Actualizar resumen sticky
      const sumLineTag = $('#sumLineTag');
      const sumDiscountPill = $('#sumDiscountPill');
      const sumDeliveryNote = $('#sumDeliveryNote');
      const sumFinishBadge = $('#sumFinishBadge');
      const sumBreakdown = $('#sumBreakdown');

      if (sumFinishBadge) {
        sumFinishBadge.textContent = quote.premiumFinish
          ? '★ Acabado Premium incluido'
          : 'Acabado: Estándar';
        sumFinishBadge.classList.toggle('premium', quote.premiumFinish);
      }

      if (quote.line === 'A') {
        sumLineTag.textContent = 'Línea A · Eventos / Mesa Dulce';
        sumDiscountPill.textContent =
          quote.discountPct > 0 ? `-${quote.discountPct}% desc.` : '0% desc.';
        sumDiscountPill.classList.toggle('no-desc', quote.discountPct === 0);

        sumDeliveryNote.textContent = 'Delivery aparte según distrito en Lima · Sin recojos';
        sumDeliveryNote.classList.remove('free');

        $('#sumSavings').textContent =
          quote.savings > 0
            ? `${formatPEN(quote.savings)} (${quote.discountPct}%)`
            : 'S/ 0.00 (0%)';

        const pirotinesRow = quote.pirotinesApplied
          ? `<div class="summary-breakdown-row">
               <span>Pirotines individuales (opcional)</span>
               <strong>S/ 0.00</strong>
             </div>`
          : '';

        sumBreakdown.innerHTML =
          quote.breakdown.length > 0
            ? quote.breakdown
                .map(
                  (row) => `
                <div class="summary-breakdown-row">
                  <span>${row.packs} pack${row.packs === 1 ? '' : 's'} ${row.shortName} (${formatPEN(row.packFinal)}/pack)</span>
                  <strong>${formatPEN(row.lineTotal)}</strong>
                </div>`
                )
                .join('') + pirotinesRow
            : '<div class="summary-breakdown-row"><span>Agrega Doypacks para ver el cálculo</span><strong>S/ 0.00</strong></div>';
      } else {
        sumLineTag.textContent = 'Línea B · Pedidos Corporativos';
        sumDiscountPill.textContent = 'Sin desc. volumen';
        sumDiscountPill.classList.add('no-desc');
        sumDeliveryNote.textContent = 'Delivery aparte según distrito en Lima · Sin recojos';
        sumDeliveryNote.classList.remove('free');
        $('#sumSavings').textContent = 'No aplica (Línea B)';

        const pirotinesRow = quote.pirotinesApplied
          ? `<div class="summary-breakdown-row">
               <span>Pirotines individuales (opcional)</span>
               <strong>S/ 0.00</strong>
             </div>`
          : '';

        sumBreakdown.innerHTML =
          quote.breakdown
            .map(
              (row) => `
            <div class="summary-breakdown-row">
              <span>${row.label}</span>
              <strong>${row.detail}</strong>
            </div>`
            )
            .join('') + pirotinesRow;
      }

      $('#sumTotal').textContent = formatPEN(quote.total);
      $('#sumTrufas').textContent = `${quote.totalPacks} ${quote.totalPacks === 1 ? 'pack' : 'packs'} (${quote.totalTrufas} u.)`;
      $('#sumPerTrufa').textContent = formatPEN(quote.effectiveUnitPerTrufa);
      $('#sumLeadTime').textContent = quote.leadTime;
      $('#sumDeposit').textContent = formatPEN(quote.deposit50);
      $('#sumBalance').textContent = formatPEN(quote.balance);

      const message = buildQuoteMessage(quote, getOptionalData());
      const waBtn = $('#quoteWaBtn');
      if (waBtn) {
        waBtn.href = buildWaUrl(message);
      }

      return { quote, message };
    }

    // Event listeners del cotizador
    $('#tabLineA')?.addEventListener('click', () => {
      state.activeLine = 'A';
      updateQuoteUI();
    });
    $('#tabLineB')?.addEventListener('click', () => {
      state.activeLine = 'B';
      updateQuoteUI();
    });

    $$('[data-jump-line]').forEach((link) => {
      link.addEventListener('click', () => {
        state.activeLine = link.dataset.jumpLine;
        updateQuoteUI();
      });
    });

    $$('[data-mode-a]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lineAMode = btn.dataset.modeA;
        if (state.lineAMode === 'combine') renderCombineGrid();
        updateQuoteUI();
      });
    });

    $('#lineAFlavorChips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chip-id]');
      if (!chip) return;
      state.lineAFlavor = chip.dataset.chipId;
      updateQuoteUI();
    });

    $('#lineAQtyPresets')?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-qty-a]');
      if (!pill) return;
      state.lineAPacks = Number(pill.dataset.qtyA);
      updateQuoteUI();
    });

    $('#lineAQtyInput')?.addEventListener('input', (e) => {
      const val = Math.floor(Number(e.target.value) || 0);
      state.lineAPacks = Math.max(0, val);
      updateQuoteUI();
    });
    $('#lineAQtyInput')?.addEventListener('blur', (e) => {
      if (state.lineAPacks < LINE_A_MIN_PACKS) {
        state.lineAPacks = LINE_A_MIN_PACKS;
        e.target.value = String(LINE_A_MIN_PACKS);
        updateQuoteUI();
      }
    });
    $('#qtyADec')?.addEventListener('click', () => {
      state.lineAPacks = Math.max(LINE_A_MIN_PACKS, state.lineAPacks - 1);
      updateQuoteUI();
    });
    $('#qtyAInc')?.addEventListener('click', () => {
      state.lineAPacks += 1;
      updateQuoteUI();
    });

    $('#lineACombineGrid')?.addEventListener('input', (e) => {
      const id = e.target.dataset.combineId;
      if (!id) return;
      state.lineACombine[id] = Math.max(0, Math.floor(Number(e.target.value) || 0));
      updateQuoteUI();
    });

    $('#scaleTableBody')?.addEventListener('click', (e) => {
      const row = e.target.closest('[data-tier-packs]');
      if (!row) return;
      state.lineAMode = 'single';
      state.lineAPacks = Number(row.dataset.tierPacks);
      updateQuoteUI();
    });

    // Línea B Corporativos (Doypack x10)
    $('#lineBDoypackFlavorChips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chip-id]');
      if (!chip) return;
      state.doypackFlavor = chip.dataset.chipId;
      updateQuoteUI();
    });

    $('#doypackQtyPresets')?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-doypack-qty]');
      if (!pill) return;
      state.doypackQty = Number(pill.dataset.doypackQty);
      updateQuoteUI();
    });

    $('#doypackQtyInput')?.addEventListener('input', (e) => {
      state.doypackQty = Math.max(1, Math.floor(Number(e.target.value) || 1));
      updateQuoteUI();
    });
    $('#doypackQtyDec')?.addEventListener('click', () => {
      state.doypackQty = Math.max(1, state.doypackQty - 1);
      updateQuoteUI();
    });
    $('#doypackQtyInc')?.addEventListener('click', () => {
      state.doypackQty += 1;
      updateQuoteUI();
    });

    $$('#doypackColorSelector .color-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.doypackQty < DOYPACK_COLOR_MIN_QTY && (btn.dataset.color === 'Negro Mate' || btn.dataset.color === 'Blanco Mate')) {
          showToast('Para elegir Doypack Negro Mate o Blanco Mate el mínimo es 20 unidades.');
          return;
        }
        state.doypackColor = btn.dataset.color;
        updateQuoteUI();
      });
    });

    $('#unlock50Btn')?.addEventListener('click', () => {
      state.doypackQty = 20;
      state.doypackColor = 'Negro Mate';
      const dInput = $('#doypackQtyInput');
      if (dInput) dInput.value = '20';
      updateQuoteUI();
      showToast('¡Listo! Se desbloquearon Acabado Premium y color Negro Mate / Blanco Mate.');
    });

    $('#pirotinesCheckbox')?.addEventListener('change', (e) => {
      state.includePirotines = e.target.checked;
      updateQuoteUI();
    });

    $('#optDate')?.addEventListener('input', updateQuoteUI);

    $('#quoteWaBtn')?.addEventListener('click', (e) => {
      const quote = getCurrentQuote();
      if (quote.line === 'A' && quote.totalPacks < LINE_A_MIN_PACKS) {
        e.preventDefault();
        showToast('El mínimo para eventos (Línea A) es de 3 Doypacks (30 trufas).');
        return;
      }
      if (!validateDelivery('opt')) {
        e.preventDefault();
      }
    });

    $('#directWaBtn')?.addEventListener('click', (e) => {
      if (!validateDelivery('direct')) {
        e.preventDefault();
      }
    });

    $('#copyQuoteBtn')?.addEventListener('click', async () => {
      if (!validateDelivery('opt')) return;
      const { message } = updateQuoteUI();
      try {
        await navigator.clipboard.writeText(message);
        showToast(`Resumen copiado. Puedes pegarlo en WhatsApp (${WA_DISPLAY}).`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = message;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Resumen copiado al portapapeles.');
      }
    });

    // Filtro de galería de empaques (Blanco Mate / Negro Mate)
    $$('[data-pouch-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.pouchFilter;
        $$('[data-pouch-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        $$('.pouch-gallery-card').forEach((card) => {
          card.hidden = filter !== 'all' && card.dataset.pouchColor !== filter;
        });
      });
    });

    renderCombineGrid();
    updateQuoteUI();
    updateDirectWaLink();
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FLAVORS,
    WA_NUMBER,
    calculateLineA,
    calculateLineB,
    buildQuoteMessage,
    getDiscountPctForPacks,
    hasPremiumFinish,
    formatPEN
  };
}
