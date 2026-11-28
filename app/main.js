// Deal Lantern: hash routes, search, filters and sorting. The list state
// can start from the hash query (#/?q=airpods&off=50) so a filtered view
// is shareable; typing or picking a filter re-renders in place.
//
//   #/               the deal list
//   #/deal/<id>      one deal, with the same product at other stores
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { applyFilters, list, deal, missing } from './views.js';

const app = document.getElementById('app');

// Starting state: defaults, overridden by the hash query on first load.
const state = { q: '', category: 'all', store: 'all', off: 0, sort: 'best' };

function readHashQuery() {
  const raw = location.hash.split('?')[1] ?? '';
  const params = new URLSearchParams(raw);
  const off = Number(params.get('off'));
  state.q = params.get('q') ?? '';
  state.category = params.get('cat') ?? 'all';
  state.store = params.get('store') ?? 'all';
  state.off = [0, 25, 40, 50].includes(off) ? off : 0;
  state.sort = ['best', 'discount', 'price', 'saving'].includes(params.get('sort')) ? params.get('sort') : 'best';
}

function wireControls() {
  const form = document.getElementById('controls');
  if (!form) return;
  const rerender = () => {
    state.q = document.getElementById('q').value;
    state.category = document.getElementById('category').value;
    state.store = document.getElementById('store').value;
    state.off = Number(document.getElementById('off').value);
    state.sort = document.getElementById('sort').value;
    render(false);
  };
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', rerender);
  form.addEventListener('change', rerender);
}

function render(fromHash) {
  window.__shotReady = false;
  if (fromHash) readHashQuery();
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Lantern`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'Deal Lantern — Black Friday deal finder';
    const shown = applyFilters(state);
    app.innerHTML = list(state, shown);
    wireControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', () => render(true));
render(true);
