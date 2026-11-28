// HTML for the deal list and the deal detail page, built from the deal data. Every value is escaped
// before it goes into the page.

import { percentOff, savings } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }) + " UTC";

const VERDICTS = {
  "new-low": { label: "New lowest price", hint: "The lowest price this product has sold for." },
  strong: { label: "Strong price", hint: "A deep, real cut below the usual price." },
  routine: { label: "Routine sale", hint: "A modest or recurring discount — fine, not rare." },
  inflated: { label: "Inflated “was” price", hint: "The list price was rarely paid. Look at the sale price, not the %." },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict] ?? VERDICTS.routine;
  return `<span class="verdict verdict-${escape(d.verdict)}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

function card(d) {
  return `<article class="deal">
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="category">${escape(d.category)}</span></p>
  <p class="price-row">
    <span class="price">${usd(d.price)}</span>
    <s class="was">${usd(d.was)}</s>
    <span class="off">${percentOff(d)}% off</span>
    <span class="save">save ${usd(savings(d))}</span>
  </p>
  <p class="verdict-row">${verdictBadge(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${checkedAt(d.checked)} · ${escape(d.source)}</p>
  <p class="actions"><a class="button" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function list(shown, total) {
  if (shown.length === 0) {
    return `<p class="empty">No deal matches. Try a different search, or clear a filter.</p>`;
  }
  const heading =
    shown.length === total
      ? `<p class="list-note">All ${total} deals, in the order you sorted them.</p>`
      : `<p class="list-note">Showing ${shown.length} of ${total} deals.</p>`;
  return heading + `<div class="deals">${shown.map(card).join("")}</div>`;
}

export function deal(d) {
  const v = VERDICTS[d.verdict] ?? VERDICTS.routine;
  const also =
    d.alsoAt && d.alsoAt.length > 0
      ? `<h2>Same product at other stores</h2>
<ul class="also">
${d.alsoAt.map((a) => `<li><span>${escape(a.store)}</span><span>${usd(a.price)}</span></li>`).join("\n")}
</ul>`
      : "";
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="category">${escape(d.category)}</span></p>
  <p class="price-row big">
    <span class="price">${usd(d.price)}</span>
    <s class="was">${usd(d.was)}</s>
    <span class="off">${percentOff(d)}% off</span>
    <span class="save">save ${usd(savings(d))}</span>
  </p>
  <p class="verdict-row">${verdictBadge(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Verdict</dt><dd><strong>${escape(v.label)}</strong> — ${escape(v.hint)}</dd>
    <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${also}
  <p class="actions"><a class="button" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  <p class="note">Prices change and stock runs out — check the store page before you buy.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
