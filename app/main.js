// Deal Beacon: wires the toolbar to the deal list and the hash routes to the pages.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and where its price was read
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot
// script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, statsFor } from "./filters.js";
import { deal, list, missing } from "./views.js";

const app = document.getElementById("app");
const stats = document.getElementById("stats");
const toolbar = document.getElementById("toolbar");

const search = document.getElementById("search");
const category = document.getElementById("category");
const store = document.getElementById("store");
const discount = document.getElementById("discount");
const sort = document.getElementById("sort");
const newLows = document.getElementById("newlows");

const money = (n) =>
  `$${Math.round(n).toLocaleString("en-US")}`;

function fillSelect(select, values) {
  select.innerHTML =
    `<option>All</option>` + values.map((v) => `<option>${v}</option>`).join("");
}

fillSelect(
  category,
  [...new Set(deals.map((d) => d.category))].sort(),
);
fillSelect(
  store,
  [...new Set(deals.map((d) => d.store))].sort(),
);

function state() {
  return {
    query: search.value,
    category: category.value,
    store: store.value,
    minDiscount: discount.value,
    sort: sort.value,
    newLowsOnly: newLows.checked,
  };
}

function renderStats(shown) {
  const s = statsFor(shown);
  stats.textContent =
    `${s.count} deal${s.count === 1 ? "" : "s"} · ${money(s.totalSavings)} saved vs list prices` +
    (s.newLows > 0 ? ` · ${s.newLows} new lowest price${s.newLows === 1 ? "" : "s"}` : "") +
    ` · all prices checked 28 Nov 2026`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Beacon`;
    toolbar.hidden = !found ? false : true;
    stats.hidden = true;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = "Deal Beacon — Black Friday & Cyber Monday deals, checked 28 Nov 2026";
    toolbar.hidden = false;
    stats.hidden = false;
    const shown = applyFilters(deals, state());
    renderStats(shown);
    app.innerHTML = list(shown, deals.length);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

search.addEventListener("input", render);
for (const control of [category, store, discount, sort, newLows]) {
  control.addEventListener("change", render);
}

window.addEventListener("hashchange", render);
render();
