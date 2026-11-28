// FridayFind — boot, hash router and the working deal finder: search plus
// filters by category, store and discount, with sorting. All data is local
// (data.js); the page makes no network request of its own.
//
//   #/                 all deals, with search + filters
//   #/cat/<Category>   one category, filter chip shown active
//   #/deal/<id>        one deal, with its verdict and check time
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, CHECKED, STORES, deals } from "./data.js";
import {
  dealCard,
  dealPage,
  filterBar,
  missing,
  percentOff,
  saved,
  statsBar,
  topStrip,
  usd,
} from "./views.js";

const app = document.getElementById("app");

const state = {
  q: "",
  category: "All",
  store: "All stores",
  minDisc: 0,
  sort: "discount",
};

function countsByCategory() {
  const counts = { All: deals.length };
  for (const c of CATEGORIES) {
    counts[c.id] = deals.filter((d) => d.category === c.id).length;
  }
  return counts;
}

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (percentOff(d) < state.minDisc) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "discount") shown = [...shown].sort((a, b) => percentOff(b) - percentOff(a));
  else if (state.sort === "saving") shown = [...shown].sort((a, b) => saved(b) - saved(a));
  else shown = [...shown].sort((a, b) => a.price - b.price);
  return shown;
}

function renderList() {
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const avgDisc = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  const checkedToday = deals.filter((d) => d.checked === CHECKED).length;
  const top5 = [...deals].sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 5);
  const shown = applyFilters();
  const hero = `<header class="hero">
    <p class="kicker">BLACK FRIDAY · 28 NOV 2026 — CYBER MONDAY 30 NOV</p>
    <h1>FridayFind</h1>
    <p class="tag">Real Black Friday deals, checked 27–28 Nov — every price read at the store or in a deals source that names it, with an honest verdict on whether it is really a deal.</p>
  </header>
  ${statsBar(deals.length, avgDisc, totalSaved, STORES.length, checkedToday)}
  ${topStrip(top5)}
  ${filterBar(state, countsByCategory())}`;
  const grid =
    shown.length === 0
      ? `<p class="empty">No deal matches those filters. <button type="button" id="reset">Clear all filters</button></p>`
      : `<div class="grid">${shown.map(dealCard).join("")}</div>`;
  app.innerHTML =
    hero +
    grid +
    `<footer class="foot"><p>All ${deals.length} prices checked 27–28 Nov 2026, ${checkedToday} of them re-checked today, 28 Nov. How we verify: each price was read at the store or in a named live-checked source; a price that could not be verified was left out. Prices move fast — confirm at checkout. FridayFind is an independent finder, not affiliated with any store.</p></footer>`;
  const count = document.getElementById("count");
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  wireList();
}

function wireList() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.q = q.value;
      rerenderGridOnly();
    });
  }
  for (const chip of app.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat;
      renderList();
      document.getElementById("q")?.focus();
    });
  }
  const store = document.getElementById("store");
  if (store) store.addEventListener("change", () => { state.store = store.value; renderList(); });
  const mindisc = document.getElementById("mindisc");
  if (mindisc) mindisc.addEventListener("change", () => { state.minDisc = Number(mindisc.value); renderList(); });
  const sort = document.getElementById("sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; renderList(); });
  const reset = document.getElementById("reset");
  if (reset) {
    reset.addEventListener("click", () => {
      Object.assign(state, { q: "", category: "All", store: "All stores", minDisc: 0, sort: "discount" });
      renderList();
    });
  }
}

// Re-render only the grid + count while typing, so the search box keeps focus.
function rerenderGridOnly() {
  const shown = applyFilters();
  const grid = app.querySelector(".grid");
  const empty = app.querySelector(".empty");
  if (empty) empty.remove();
  if (grid) grid.remove();
  const filters = app.querySelector(".filters");
  const html =
    shown.length === 0
      ? `<p class="empty">No deal matches those filters. <button type="button" id="reset">Clear all filters</button></p>`
      : `<div class="grid">${shown.map(dealCard).join("")}</div>`;
  filters.insertAdjacentHTML("afterend", html);
  const count = document.getElementById("count");
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  const reset = document.getElementById("reset");
  if (reset) {
    reset.addEventListener("click", () => {
      Object.assign(state, { q: "", category: "All", store: "All stores", minDisc: 0, sort: "discount" });
      renderList();
    });
  }
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const catMatch = hash.match(/^#\/cat\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | FridayFind`;
    if (!found) {
      app.innerHTML = missing();
    } else {
      const similar = deals
        .filter((d) => d.category === found.category && d.id !== found.id)
        .sort((a, b) => percentOff(b) - percentOff(a))
        .slice(0, 3);
      app.innerHTML = dealPage(found, similar);
    }
  } else {
    document.title = "FridayFind — Real Black Friday Deals, Checked Today";
    if (catMatch) {
      const cat = decodeURIComponent(catMatch[1]);
      if (CATEGORIES.some((c) => c.id === cat)) state.category = cat;
    } else {
      // Plain #/ means "all deals": a hash-only navigation back from a
      // category must not leave that category's filter stuck on.
      state.category = "All";
    }
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();

// Exposed for local checks: the live filter result for a given state.
window.__fridayFind = { deals, applyFilters, state, usd };
