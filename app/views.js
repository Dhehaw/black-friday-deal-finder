// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. Product pictures are small inline SVG
// pictograms drawn here, one per category — no photos, no network.

import { deals, dealScore, SIGNAL_LABEL, CATEGORIES, STORES } from './data.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

// One simple pictogram per category, drawn as an inline SVG.
const ICONS = {
  TV: '<rect x="6" y="10" width="52" height="34" rx="3" fill="none" stroke="#221c15" stroke-width="3"/><line x1="26" y1="44" x2="38" y2="44" stroke="#221c15" stroke-width="3"/><line x1="32" y1="44" x2="32" y2="52" stroke="#221c15" stroke-width="3"/><polyline points="22,20 30,27 38,20" fill="none" stroke="#E4572E" stroke-width="3"/>',
  Audio: '<path d="M14 26 v-6 a18 18 0 0 1 36 0 v6" fill="none" stroke="#221c15" stroke-width="3"/><rect x="10" y="22" width="10" height="18" rx="4" fill="#E4572E"/><rect x="44" y="22" width="10" height="18" rx="4" fill="#E4572E"/>',
  Phones: '<rect x="20" y="6" width="24" height="52" rx="5" fill="none" stroke="#221c15" stroke-width="3"/><line x1="28" y1="50" x2="36" y2="50" stroke="#E4572E" stroke-width="3"/>',
  Tablets: '<rect x="10" y="8" width="44" height="48" rx="4" fill="none" stroke="#221c15" stroke-width="3"/><circle cx="32" cy="49" r="2.4" fill="#E4572E"/>',
  Laptops: '<path d="M12 14 h40 v28 H12 Z" fill="none" stroke="#221c15" stroke-width="3"/><path d="M6 48 h52 l4 8 H2 Z" fill="#E4572E"/>',
  Wearables: '<rect x="22" y="18" width="20" height="28" rx="6" fill="none" stroke="#221c15" stroke-width="3"/><path d="M26 18 V8 a6 6 0 0 1 12 0 v10 M26 46 v10 a6 6 0 0 0 12 0 V46" fill="none" stroke="#221c15" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="#E4572E"/>',
  Gaming: '<path d="M14 22 h36 a10 10 0 0 1 8 16 l-4 10 a6 6 0 0 1-10 0 l-2-6 H22 l-2 6 a6 6 0 0 1-10 0 l-4-10 a10 10 0 0 1 8-16Z" fill="none" stroke="#221c15" stroke-width="3"/><circle cx="26" cy="32" r="2.4" fill="#E4572E"/><circle cx="38" cy="30" r="2.4" fill="#E4572E"/>',
  "Smart home": '<path d="M8 32 L32 12 L56 32 V52 H8 Z" fill="none" stroke="#221c15" stroke-width="3"/><rect x="26" y="38" width="12" height="14" fill="#E4572E"/>',
  Streaming: '<rect x="8" y="12" width="48" height="34" rx="4" fill="none" stroke="#221c15" stroke-width="3"/><polygon points="26,22 42,29 26,36" fill="#E4572E"/>',
  Kitchen: '<path d="M14 12 h10 v20 a12 12 0 0 1-24 0 V12" fill="none" stroke="#221c15" stroke-width="3"/><path d="M40 12 h10 v14 a8 8 0 0 1-16 0" fill="none" stroke="#221c15" stroke-width="3"/><path d="M44 40 a10 10 0 0 1 8 16" fill="none" stroke="#E4572E" stroke-width="3"/>',
  Home: '<circle cx="32" cy="26" r="12" fill="none" stroke="#221c15" stroke-width="3"/><path d="M32 14 v12 M20 26 h12 M32 26 l8 8" fill="none" stroke="#E4572E" stroke-width="3"/><path d="M14 46 h36" stroke="#221c15" stroke-width="3"/>',
  Toys: '<rect x="10" y="10" width="18" height="18" rx="2" fill="#E4572E"/><rect x="36" y="10" width="18" height="18" rx="2" fill="none" stroke="#221c15" stroke-width="3"/><rect x="10" y="36" width="18" height="18" rx="2" fill="none" stroke="#221c15" stroke-width="3"/><rect x="36" y="36" width="18" height="18" rx="2" fill="#E4572E"/>',
  Fashion: '<path d="M20 10 L32 22 L44 10 L54 20 L44 30 L52 54 H12 L20 30 L10 20 Z" fill="none" stroke="#221c15" stroke-width="3"/><circle cx="32" cy="22" r="3" fill="#E4572E"/>',
  Tools: '<path d="M40 8 a12 12 0 0 0-16 16 L14 44 a6 6 0 0 0 8 8 L44 32" fill="none" stroke="#221c15" stroke-width="3"/><circle cx="40" cy="14" r="4" fill="none" stroke="#E4572E" stroke-width="3"/>',
};

export function icon(category) {
  const inner = ICONS[category] ?? ICONS.Home;
  return `<svg viewBox="0 0 64 64" role="img" aria-label="${escape(category)}"><g stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
}

function signalChip(d) {
  return `<span class="signal ${escape(d.signal)}">${escape(SIGNAL_LABEL[d.signal] ?? d.signal)}</span>`;
}

function card(d) {
  return `<li><article class="card">
    <div class="thumb">${icon(d.category)}</div>
    <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
    <p class="meta"><span class="store">${escape(d.store)}</span><span>·</span><span>${escape(d.category)}</span></p>
    <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span></p>
    <p class="save">You save ${usd(saved(d))}</p>
    ${signalChip(d)}
    <p class="evidence">${escape(d.evidence)}</p>
    <a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">See it at ${escape(d.store)} ↗</a>
  </article></li>`;
}

// Same product at other stores, matched by identical title.
function sameProduct(d) {
  return deals.filter((x) => x.title === d.title && x.id !== d.id)
    .sort((a, b) => a.price - b.price);
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (state.off > 0 && percentOff(d) < state.off) return false;
    return true;
  });
  if (state.sort === 'discount') shown.sort((a, b) => percentOff(b) - percentOff(a) || dealScore(b) - dealScore(a));
  else if (state.sort === 'price') shown.sort((a, b) => a.price - b.price);
  else if (state.sort === 'saving') shown.sort((a, b) => saved(b) - saved(a));
  else shown.sort((a, b) => dealScore(b) - dealScore(a));
  return shown;
}

function options(list, current, allLabel) {
  const items = [`<option value="all"${current === 'all' ? ' selected' : ''}>${escape(allLabel)}</option>`];
  for (const v of list) items.push(`<option${current === v ? ' selected' : ''}>${escape(v)}</option>`);
  return items.join('');
}

export function list(state, shown) {
  const offOptions = [0, 25, 40, 50].map((n) => `<option value="${n}"${state.off === n ? ' selected' : ''}>${n === 0 ? 'Any discount' : `${n}% off or more`}</option>`).join('');
  const sortOptions = [
    ['best', 'Best deals first'],
    ['discount', 'Biggest discount'],
    ['price', 'Lowest price'],
    ['saving', 'Biggest saving ($)'],
  ].map(([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${escape(label)}</option>`).join('');
  const body = shown.length === 0
    ? '<p class="empty">No deal matches those filters. Try widening the discount or clearing the search.</p>'
    : `<ul class="deals">${shown.map(card).join('')}</ul>`;
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">Every deal below was read from a deals source that names its store on 28 Nov 2026. The signal on each card says whether it is really a deal — a new low, a strong price, a routine sale, or an inflated one.</p>
<form class="controls" id="controls">
  <label class="grow">Search<input type="search" id="q" value="${escape(state.q)}" placeholder="Try “airpods”, “TV”, “lego”…"></label>
  <label>Category<select id="category">${options(CATEGORIES, state.category, 'All categories')}</select></label>
  <label>Store<select id="store">${options(STORES, state.store, 'All stores')}</select></label>
  <label>Discount<select id="off">${offOptions}</select></label>
  <label>Sort by<select id="sort">${sortOptions}</select></label>
</form>
<p class="count"><b>${shown.length}</b> of ${deals.length} deals shown</p>
${body}`;
}

export function deal(d) {
  const others = sameProduct(d);
  const compare = others.length === 0 ? '' : `<section class="compare">
  <h2>Same product at other stores</h2>
  <table>
    <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Discount</th><th></th></tr></thead>
    <tbody>
      ${[d, ...others].sort((a, b) => a.price - b.price).map((x) => `<tr${x.id === d.id ? ' class="current"' : ''}>
        <td>${escape(x.store)}${x.id === d.id ? ' (this one)' : ''}</td>
        <td>${usd(x.price)}</td><td>${usd(x.was)}</td><td><span class="off">${percentOff(x)}% off</span></td>
        <td><a href="${escape(x.url)}" rel="noopener" target="_blank">See it ↗</a></td>
      </tr>`).join('')}
    </tbody>
  </table>
</section>`;
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="thumb">${icon(d.category)}</div>
  <div>
    <h1>${escape(d.title)}</h1>
    <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span></p>
    <p class="save">You save ${usd(saved(d))}</p>
    ${signalChip(d)}
    <dl>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Checked</dt><dd>${day(d.checked)}</dd>
      <dt>Read in</dt><dd>${escape(d.source)}</dd>
      <dt>Why this signal</dt><dd>${escape(d.evidence)}</dd>
      ${d.note ? `<dt>Note</dt><dd>${escape(d.note)}</dd>` : ''}
    </dl>
    <a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">Buy it at ${escape(d.store)} ↗</a>
  </div>
</article>
${compare}`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
