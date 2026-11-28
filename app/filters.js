// Filtering and sorting for the deal list. Pure functions over the deal data: given the deals and the
// toolbar's state, return the deals to show, in the order to show them.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function savings(d) {
  return d.was - d.price;
}

// Verdict strength, strongest first: a new lowest price beats a strong price, which beats a routine
// sale; an inflated "was" price goes last, whatever its percentage claims.
const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };

export function verdictRank(d) {
  return VERDICT_RANK[d.verdict] ?? 9;
}

export function filterDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  const minDiscount = Number(state.minDiscount) || 0;
  return deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < minDiscount) return false;
    if (state.newLowsOnly && d.verdict !== "new-low") return false;
    if (q !== "" && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

const SORTERS = {
  verdict: (a, b) => verdictRank(a) - verdictRank(b) || percentOff(b) - percentOff(a),
  discount: (a, b) => percentOff(b) - percentOff(a) || savings(b) - savings(a),
  savings: (a, b) => savings(b) - savings(a) || percentOff(b) - percentOff(a),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
};

export function sortDeals(shown, sortKey) {
  const sort = SORTERS[sortKey] ?? SORTERS.verdict;
  return [...shown].sort(sort);
}

export function applyFilters(deals, state) {
  return sortDeals(filterDeals(deals, state), state.sort);
}

// Totals for the stats bar: how many deals are shown, how much they save against list, how many are
// new lowest prices.
export function statsFor(shown) {
  return {
    count: shown.length,
    totalSavings: shown.reduce((sum, d) => sum + savings(d), 0),
    newLows: shown.filter((d) => d.verdict === "new-low").length,
  };
}
