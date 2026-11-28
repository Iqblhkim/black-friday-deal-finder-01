// FridayFind — HTML for each page, built from the deal data. Every value is
// escaped before it goes into the page. No network: all markup comes from
// data.js and this file.

import { CATEGORIES, STORES, deals } from "./data.js";

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
export const day = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";

export const VERDICTS = {
  "new-low": { label: "★ NEW LOW", cls: "v-new", hint: "All-time low price" },
  huge: { label: "HUGE CUT", cls: "v-huge", hint: "50% or more off" },
  strong: { label: "STRONG DEAL", cls: "v-strong", hint: "35–49% off" },
  good: { label: "GOOD DEAL", cls: "v-good", hint: "25–34% off" },
  modest: { label: "MODEST CUT", cls: "v-modest", hint: "Under 25% off" },
};

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

export function dealCard(d) {
  const v = VERDICTS[d.verdict];
  const cat = categoryOf(d.category);
  return `<article class="card" data-id="${escape(d.id)}">
  <a class="card-main" href="#/deal/${encodeURIComponent(d.id)}">
    <span class="tile" style="--tile:${cat.color}">${cat.glyph}</span>
    <span class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></span>
    <h3>${escape(d.title)}</h3>
    <span class="prices"><span class="now">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">−${percentOff(d)}%</span></span>
    <span class="save">You save ${usd(saved(d))}</span>
    <span class="verdict ${v.cls}" title="${v.hint}">${v.label}</span>
    <span class="checked">✓ Checked ${day(d.checked)}</span>
  </a>
  <a class="go" href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} ↗</a>
</article>`;
}

export function filterBar(state, counts) {
  const chips = [{ id: "All", label: "All deals", glyph: "✦" }, ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c.id ? " on" : ""}" data-cat="${escape(c.id)}">${c.glyph ? escape(c.glyph) + " " : ""}${escape(c.label)} <b>${counts[c.id] ?? 0}</b></button>`,
    )
    .join("");
  const stores = ["All stores", ...STORES]
    .map(
      (s) =>
        `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`,
    )
    .join("");
  return `<section class="filters" aria-label="Search and filters">
  <label class="search">🔍 <input id="q" type="search" placeholder="Search deals, products, stores…" value="${escape(state.q)}" autocomplete="off"></label>
  <div class="chips">${chips}</div>
  <div class="row">
    <label>Store <select id="store">${stores}</select></label>
    <label>Discount <select id="mindisc">
      <option value="0"${state.minDisc === 0 ? " selected" : ""}>Any discount</option>
      <option value="25"${state.minDisc === 25 ? " selected" : ""}>25% off or more</option>
      <option value="40"${state.minDisc === 40 ? " selected" : ""}>40% off or more</option>
      <option value="50"${state.minDisc === 50 ? " selected" : ""}>50% off or more</option>
    </select></label>
    <label>Sort <select id="sort">
      <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
      <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
      <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
    </select></label>
    <span class="count" id="count"></span>
  </div>
</section>`;
}

export function statsBar(total, avgDisc, totalSaved, storeCount, checkedToday) {
  return `<section class="stats">
  <div><b>${total}</b><span>verified deals</span></div>
  <div><b>${avgDisc}%</b><span>average discount</span></div>
  <div><b>${usd(totalSaved)}</b><span>total savings</span></div>
  <div><b>${storeCount}</b><span>stores checked</span></div>
  <div><b>${checkedToday}</b><span>re-checked today, 28 Nov</span></div>
</section>`;
}

// The five biggest cuts today, shown as a strip under the stats so the best
// deals are the first thing a shopper sees. Each links to its deal page.
export function topStrip(top5) {
  const items = top5
    .map(
      (d, i) =>
        `<a class="top-item" href="#/deal/${encodeURIComponent(d.id)}"><b>#${i + 1}</b><span class="top-title">${escape(d.title)}</span><span class="top-store">${escape(d.store)}</span><span class="top-pct">−${percentOff(d)}%</span><span class="top-now">${usd(d.price)}</span></a>`,
    )
    .join("");
  return `<section class="top5" aria-label="Biggest cuts today"><h2>🔥 Biggest cuts today</h2><div class="top-list">${items}</div></section>`;
}

export function dealPage(d, similar) {
  const v = VERDICTS[d.verdict];
  const cat = categoryOf(d.category);
  return `<p class="back"><a href="#/">← All deals</a> · <a href="#/cat/${encodeURIComponent(d.category)}">${escape(d.category)}</a></p>
<article class="detail">
  <span class="tile big" style="--tile:${cat.color}">${cat.glyph}</span>
  <div>
    <h1>${escape(d.title)}</h1>
    <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
    <p class="prices big"><span class="now">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">−${percentOff(d)}%</span></p>
    <p class="save-line">You save <b>${usd(saved(d))}</b> (${percentOff(d)}% off the usual price).</p>
    <p><span class="verdict ${v.cls}">${v.label}</span> <span class="verdict-why">${escape(d.note)}</span></p>
    <p class="checked-line">✓ Price checked <b>${day(d.checked)}</b> — read in: ${escape(d.source)}.</p>
    <p><a class="go big" href="${escape(d.url)}" target="_blank" rel="noopener">Shop this deal at ${escape(d.store)} ↗</a></p>
    <p class="warn">Prices move fast on Black Friday — confirm the price at checkout before you buy.</p>
  </div>
</article>
${similar.length ? `<h2>More ${escape(d.category)} deals</h2><div class="grid">${similar.map(dealCard).join("")}</div>` : ""}`;
}

export function missing() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all ${deals.length} verified deals</a>.</p>`;
}
