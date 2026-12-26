import { PRODUCT, STOCK, RELATED, REVIEWS, RATING_BREAKDOWN, MAX_QTY, colorInStock, variantSku } from './data.js';
import { COLORWAYS, frontView } from './art.js';
import { cart, initCartDrawer } from './cart.js';
import { initGallery } from './gallery.js';
import { money, esc, toast, starsHTML, reducedMotion } from './utils.js';

const $ = (s, r = document) => r.querySelector(s);
const drawer = initCartDrawer();
const gallery = initGallery();

/* ---------------- Variant state ---------------- */
const params = new URLSearchParams(location.search);
const state = {
  color: PRODUCT.colors.includes(params.get('color')) ? params.get('color') : 'onyx',
  edition: PRODUCT.editions.some((e) => e.id === params.get('edition')) ? params.get('edition') : 'standard',
  qty: 1,
};
const stockOf = () => STOCK[state.color][state.edition];
const priceOf = () => PRODUCT.basePrice + PRODUCT.editions.find((e) => e.id === state.edition).delta;

function renderSwatches() {
  $('#swatches').innerHTML = PRODUCT.colors.map((key) => {
    const c = COLORWAYS[key];
    const out = !colorInStock(key);
    return `<label class="swatch${out ? ' is-out' : ''}" style="--sw:${c.swatch}" title="${esc(c.name)}${out ? ' (sold out)' : ''}">
      <input type="radio" name="color" value="${key}" ${key === state.color ? 'checked' : ''}>
      <span class="swatch-dot" aria-hidden="true"></span>
      <span class="sr-only">${esc(c.name)}${out ? ', sold out' : ''}</span>
    </label>`;
  }).join('');
}

function renderEditions() {
  $('#editions').innerHTML = PRODUCT.editions.map((ed) => {
    const n = STOCK[state.color][ed.id];
    const out = n === 0;
    const price = PRODUCT.basePrice + ed.delta;
    return `<label class="edition${out ? ' is-out' : ''}">
      <input type="radio" name="edition" value="${ed.id}" ${ed.id === state.edition ? 'checked' : ''} ${out ? 'disabled' : ''} aria-describedby="ed-${ed.id}-note">
      <span class="edition-body">
        <span class="edition-name">${esc(ed.name)}</span>
        <span class="edition-price">${out ? 'Sold out' : ed.delta ? `+${money(ed.delta)}` : money(price)}</span>
        <span class="edition-note muted" id="ed-${ed.id}-note">${esc(ed.note)}${out ? '. Sold out in this colour.' : ''}</span>
      </span>
    </label>`;
  }).join('');
}

function update({ fromUser = false } = {}) {
  const color = COLORWAYS[state.color];
  const ed = PRODUCT.editions.find((e) => e.id === state.edition);
  const stock = stockOf();
  const price = priceOf();
  const compare = PRODUCT.compareAt + ed.delta;

  $('#color-value').textContent = color.name + (colorInStock(state.color) ? '' : ' — sold out');
  $('#edition-value').textContent = ed.name;
  $('#price').textContent = money(price);
  $('#compare').textContent = money(compare);
  $('#save').textContent = `Save ${money(compare - price)}`;
  $('#sale-badge').textContent = `−${Math.round((1 - price / compare) * 100)}%`;
  $('#installments').textContent = `or 4 interest-free payments of ${money(Math.round((price / 4) * 100) / 100)}`;

  const stockEl = $('#stock');
  stockEl.className = 'stock';
  if (stock === 0) { stockEl.textContent = `${colorInStock(state.color) ? `${color.name} ${ed.name}` : color.name} is sold out. Join the waitlist and we’ll email you when it’s back.`; stockEl.classList.add('is-out'); }
  else if (stock <= 5) { stockEl.textContent = `Only ${stock} left. Order soon.`; stockEl.classList.add('is-low'); }
  else { stockEl.textContent = 'In stock. Ships within 24 hours.'; stockEl.classList.add('is-in'); }

  const maxQty = Math.max(1, Math.min(MAX_QTY, stock));
  state.qty = Math.min(state.qty, maxQty);
  const qty = $('#qty');
  qty.max = String(maxQty);
  qty.value = String(state.qty);
  document.querySelectorAll('.qty-btn[data-step]').forEach((b) => {
    b.disabled = stock === 0 || (b.dataset.step === '-1' ? state.qty <= 1 : state.qty >= maxQty);
  });
  qty.disabled = stock === 0;

  const soldOut = stock === 0;
  $('#atc-label').textContent = soldOut ? 'Notify me' : 'Add to bag';
  $('#atc-price').textContent = soldOut ? '' : money(price * state.qty);
  $('#add-to-cart').classList.toggle('is-notify', soldOut);
  $('#sticky-label').textContent = soldOut ? 'Notify me' : 'Add';
  $('#sticky-price').textContent = soldOut ? '' : money(price * state.qty);
  $('#sticky-variant').textContent = `${color.name} · ${ed.name}`;
  $('#sticky-thumb').innerHTML = frontView(color, '');
  document.documentElement.style.setProperty('--product-tint', color.bg);

  const url = new URL(location.href);
  url.searchParams.set('color', state.color);
  url.searchParams.set('edition', state.edition);
  if (fromUser) history.replaceState(null, '', url);
}

$('#swatches').addEventListener('change', (e) => {
  if (e.target.name !== 'color') return;
  state.color = e.target.value;
  // If the chosen edition is sold out in the new colour, fall back to one that is available.
  let note = '';
  if (STOCK[state.color][state.edition] === 0) {
    const alt = PRODUCT.editions.find((ed) => STOCK[state.color][ed.id] > 0);
    if (alt) {
      note = ` ${PRODUCT.editions.find((x) => x.id === state.edition).name} is sold out, switched to ${alt.name}.`;
      state.edition = alt.id;
    }
  }
  renderEditions();
  gallery.setColor(state.color);
  update({ fromUser: true });
  if (note) toast(note.trim());
});
$('#editions').addEventListener('change', (e) => {
  if (e.target.name !== 'edition') return;
  state.edition = e.target.value;
  update({ fromUser: true });
});

/* Quantity stepper */
document.querySelectorAll('.qty-btn[data-step]').forEach((b) => b.addEventListener('click', () => {
  state.qty += Number(b.dataset.step);
  update();
}));
$('#qty').addEventListener('change', (e) => {
  const v = parseInt(e.target.value, 10);
  state.qty = Number.isFinite(v) && v > 0 ? v : 1;
  update();
});

/* Add to bag / notify */
function addCurrent(trigger) {
  if (stockOf() === 0) { openNotify(); return; }
  const sku = variantSku(state.color, state.edition);
  const added = cart.add(sku, state.qty);
  if (added === 0) toast(`You already have the maximum quantity of this item in your bag.`);
  else if (added < state.qty) toast(`Only ${added} more could be added because of stock limits.`);
  drawer.open(trigger);
  const btn = $('#add-to-cart');
  btn.classList.add('is-added');
  setTimeout(() => btn.classList.remove('is-added'), 900);
}
$('#purchase').addEventListener('submit', (e) => { e.preventDefault(); addCurrent($('#add-to-cart')); });
$('#sticky-add').addEventListener('click', (e) => addCurrent(e.currentTarget));

function openNotify() {
  let box = $('#notify');
  if (!box) {
    box = document.createElement('div');
    box.id = 'notify';
    box.className = 'notify';
    box.innerHTML = `
      <label for="notify-email">Email me when it’s back</label>
      <div class="delivery-row">
        <input id="notify-email" type="email" autocomplete="email" placeholder="you@example.com" aria-describedby="notify-msg">
        <button type="button" class="btn btn-quiet" id="notify-submit">Notify me</button>
      </div>
      <p class="delivery-result" id="notify-msg" aria-live="polite"></p>`;
    $('#purchase').after(box);
    $('#notify-submit').addEventListener('click', () => {
      const input = $('#notify-email');
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      input.setAttribute('aria-invalid', String(!ok));
      $('#notify-msg').textContent = ok
        ? `Thanks, we’ll email ${input.value.trim()} as soon as ${COLORWAYS[state.color].name} is restocked.`
        : 'Please enter a valid email address.';
      $('#notify-msg').classList.toggle('is-error', !ok);
    });
  }
  box.hidden = false;
  $('#notify-email').focus();
}

$('#wish').addEventListener('click', (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.setAttribute('aria-label', on ? 'Remove from wishlist' : 'Save to wishlist');
  toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist');
});

/* ---------------- Delivery estimate (fake logic) ---------------- */
const dFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
function addBusinessDays(date, n) {
  const d = new Date(date);
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n -= 1; }
  return d;
}
function estimate(code) {
  const sum = [...code].reduce((s, ch) => s + Number(ch), 0);
  const isPin = code.length === 6;
  let base = 1 + (sum % 3) + (isPin ? 2 : 0);
  const remote = isPin ? code[0] === '7' || code[0] === '8' : code[0] === '9' && code[1] === '9';
  if (remote) base += 2;
  const now = new Date();
  const cutoff = new Date(now); cutoff.setHours(14, 0, 0, 0);
  const shipDay = now < cutoff && now.getDay() % 6 !== 0 ? now : addBusinessDays(now, 1);
  return { from: addBusinessDays(shipDay, base), to: addBusinessDays(shipDay, base + 2), remote, beforeCutoff: now < cutoff, cutoff };
}
const zipInput = $('#zip');
try { zipInput.value = localStorage.getItem('velmora:zip') || ''; } catch { /* ignore */ }
$('#delivery').addEventListener('submit', (e) => {
  e.preventDefault();
  const code = zipInput.value.trim();
  const out = $('#delivery-result');
  if (!/^(\d{5}|\d{6})$/.test(code)) {
    out.textContent = 'Enter a valid 5-digit ZIP or 6-digit PIN code.';
    out.className = 'delivery-result is-error';
    zipInput.setAttribute('aria-invalid', 'true');
    zipInput.focus();
    return;
  }
  zipInput.setAttribute('aria-invalid', 'false');
  try { localStorage.setItem('velmora:zip', code); } catch { /* ignore */ }
  const est = estimate(code);
  let cut = '';
  if (est.beforeCutoff) {
    const mins = Math.round((est.cutoff - new Date()) / 60000);
    cut = ` Order within ${Math.floor(mins / 60)} h ${mins % 60} min for same-day dispatch.`;
  }
  out.innerHTML = `<strong>Arrives ${dFmt.format(est.from)} – ${dFmt.format(est.to)}</strong> to ${esc(code)}${est.remote ? ' (extended delivery area)' : ''}.${cut}`;
  out.className = 'delivery-result is-ok';
});

/* ---------------- Tabs ---------------- */
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus = true) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) tab.focus();
  tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t, false));
  t.addEventListener('keydown', (e) => {
    const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (e.key in map) { e.preventDefault(); selectTab(tabs[(map[e.key] + tabs.length) % tabs.length]); }
  });
});

/* ---------------- Reviews ---------------- */
const rv = { filter: 0, sort: 'recent', shown: 4, helpful: new Set() };
const total = Object.values(RATING_BREAKDOWN).reduce((a, b) => a + b, 0);
const nf = new Intl.NumberFormat('en-US');
const rvDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

function renderBreakdown() {
  $('#breakdown').innerHTML = [5, 4, 3, 2, 1].map((s) => {
    const n = RATING_BREAKDOWN[s];
    const pct = Math.round((n / total) * 100);
    return `<button type="button" class="bd-row" data-star="${s}" aria-pressed="${rv.filter === s}">
      <span class="bd-label">${s} star${s > 1 ? 's' : ''}</span>
      <span class="bd-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
      <span class="bd-count">${pct}%<span class="sr-only"> (${nf.format(n)} reviews)</span></span>
    </button>`;
  }).join('');
}

function renderReviews() {
  let list = REVIEWS.filter((r) => !rv.filter || r.rating === rv.filter);
  const sorters = {
    recent: (a, b) => b.date.localeCompare(a.date),
    helpful: (a, b) => b.helpful - a.helpful,
    high: (a, b) => b.rating - a.rating || b.date.localeCompare(a.date),
    low: (a, b) => a.rating - b.rating || b.date.localeCompare(a.date),
  };
  list = [...list].sort(sorters[rv.sort]);
  const visible = list.slice(0, rv.shown);
  $('#review-list').innerHTML = visible.length ? visible.map((r) => {
    const [y, m, d] = r.date.split('-').map(Number);
    const voted = rv.helpful.has(r.id);
    return `<li class="review">
      <div class="review-head">
        ${starsHTML(r.rating)}<span class="sr-only">Rated ${r.rating} out of 5</span>
        <h3>${esc(r.title)}</h3>
      </div>
      <p>${esc(r.body)}</p>
      <p class="review-meta muted">
        <span class="review-author">${esc(r.name)}</span> · ${esc(r.location)} · <time datetime="${r.date}">${rvDate.format(new Date(y, m - 1, d))}</time>
        ${r.verified ? '<span class="verified"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg>Verified buyer</span>' : ''}
        <span class="review-color">Colour: ${esc(r.color)}</span>
      </p>
      <button type="button" class="helpful" data-id="${r.id}" aria-pressed="${voted}">Helpful <span aria-hidden="true">·</span> ${r.helpful + (voted ? 1 : 0)}</button>
    </li>`;
  }).join('') : '<li class="review muted">No reviews with this rating yet.</li>';
  const filterText = rv.filter ? ` with ${rv.filter} star${rv.filter > 1 ? 's' : ''}` : '';
  $('#review-status').textContent = `Showing ${visible.length} of ${list.length} featured reviews${filterText}`;
  $('#review-more').hidden = visible.length >= list.length;
}

$('#breakdown').addEventListener('click', (e) => {
  const b = e.target.closest('.bd-row');
  if (!b) return;
  const s = Number(b.dataset.star);
  rv.filter = rv.filter === s ? 0 : s;
  rv.shown = 4;
  renderBreakdown();
  $(`.bd-row[data-star="${s}"]`).focus();
  renderReviews();
});
$('#review-sort').addEventListener('change', (e) => { rv.sort = e.target.value; renderReviews(); });
$('#review-more').addEventListener('click', () => {
  const prev = rv.shown;
  rv.shown += 4;
  renderReviews();
  $('#review-list').children[prev]?.querySelector('h3')?.setAttribute('tabindex', '-1');
  $('#review-list').children[prev]?.querySelector('h3')?.focus();
});
$('#review-list').addEventListener('click', (e) => {
  const b = e.target.closest('.helpful');
  if (!b) return;
  const id = Number(b.dataset.id);
  if (rv.helpful.has(id)) rv.helpful.delete(id); else rv.helpful.add(id);
  renderReviews();
  $(`.helpful[data-id="${id}"]`)?.focus();
});

/* ---------------- Related rail ---------------- */
const rail = $('#rail');
rail.innerHTML = RELATED.map((p) => {
  const c = COLORWAYS[p.color];
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  return `<li class="rail-card">
    <div class="rail-art">${p.art(c, `${p.name}, ${p.blurb}`)}${off ? `<span class="badge badge-sale">−${off}%</span>` : ''}</div>
    <div class="rail-body">
      <div>
        <h3 class="rail-name">${esc(p.name)}</h3>
        <p class="muted">${esc(p.blurb)}</p>
      </div>
      <p class="rail-price">${money(p.price)}${p.compareAt ? ` <s class="muted">${money(p.compareAt)}</s>` : ''}</p>
    </div>
    <p class="rail-rating muted">${starsHTML(p.rating)} <span>${p.rating}<span class="sr-only"> out of 5 stars</span></span></p>
    ${p.isMain
      ? `<button type="button" class="btn btn-outline btn-sm" data-color="${p.color}">View colour<span class="sr-only">: ${esc(p.blurb)}</span></button>`
      : `<button type="button" class="btn btn-outline btn-sm" data-add="${p.id}">Add to bag<span class="sr-only">: ${esc(p.name)}</span></button>`}
  </li>`;
}).join('');

rail.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  const col = e.target.closest('[data-color]');
  if (add) {
    cart.add(add.dataset.add, 1);
    drawer.open(add);
  } else if (col) {
    const radio = document.querySelector(`input[name="color"][value="${col.dataset.color}"]`);
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    $('#main').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    radio.focus({ preventScroll: true });
  }
});
const railStep = () => (rail.querySelector('.rail-card')?.offsetWidth || 280) + 20;
const railPrev = $('#rail-prev'); const railNext = $('#rail-next');
$('#rail-prev').addEventListener('click', () => rail.scrollBy({ left: -railStep(), behavior: reducedMotion() ? 'auto' : 'smooth' }));
$('#rail-next').addEventListener('click', () => rail.scrollBy({ left: railStep(), behavior: reducedMotion() ? 'auto' : 'smooth' }));
function syncRail() {
  railPrev.disabled = rail.scrollLeft <= 2;
  railNext.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
rail.addEventListener('scroll', syncRail, { passive: true });
window.addEventListener('resize', syncRail);

/* ---------------- Sticky mobile add-to-bag ---------------- */
const sticky = $('#sticky-atc');
const mq = matchMedia('(max-width: 899px)');
let atcVisible = true;
function syncSticky() {
  const show = mq.matches && !atcVisible && $('#add-to-cart').getBoundingClientRect().top < 0;
  sticky.classList.toggle('is-visible', show);
  sticky.toggleAttribute('inert', !show);
  sticky.setAttribute('aria-hidden', String(!show));
}
new IntersectionObserver(([entry]) => { atcVisible = entry.isIntersecting; syncSticky(); }).observe($('#add-to-cart'));
mq.addEventListener('change', syncSticky);
// The observer only fires on threshold changes, so also re-check on scroll (rAF-throttled)
// to handle jumps past the button (e.g. anchor links or restoring the scroll position).
let stickyRaf = 0;
window.addEventListener('scroll', () => {
  if (stickyRaf) return;
  stickyRaf = requestAnimationFrame(() => { stickyRaf = 0; syncSticky(); });
}, { passive: true });

/* ---------------- Header nav (mobile) ---------------- */
const navToggle = $('.nav-toggle');
navToggle.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') !== 'true';
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('#site-nav').classList.toggle('is-open', open);
});
$('#site-nav').addEventListener('click', (e) => {
  if (e.target.closest('a') && navToggle.getAttribute('aria-expanded') === 'true') navToggle.click();
});

/* ---------------- Boot ---------------- */
if (STOCK[state.color][state.edition] === 0) {
  const alt = PRODUCT.editions.find((ed) => STOCK[state.color][ed.id] > 0);
  if (alt) state.edition = alt.id;
}
renderSwatches();
renderEditions();
gallery.setColor(state.color);
update();
renderBreakdown();
renderReviews();
syncRail();
