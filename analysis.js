// Simulations behind the deck figures. Seeded, so every run gives the same numbers. Run: node analysis.js
const M = require("./model.js"), D = require("./data.js"), C = D.SCRAP_CURVE, N = 10000;
const S = { util: 60, price: 5500, recovery: 70, electrode: 40, catch: 25, falseAlarm: 0.5, sysPrice: 2, opex: 15 };
const W = { ready: 40, scale: 25, near: 15, evidence: 20 };
let seed = 20261229; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const u = (a, b) => a + rnd() * (b - a);
const sys = g => Math.max(1, Math.ceil(g / 8.5)) * 2;
const run = (g, y, o = {}) => M.plant({ ...S, gwh: g, scrap: C[y - 1], systems: sys(g), ...o }, C, y);

// Lowest value of a setting that pays the equipment back within 12 months
const solve = (ok, lo, hi) => { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; ok(m) ? hi = m : lo = m; } return hi; };
const breakevenCatch = [1, 2, 3, 4, 5].map(y => solve(c => run(20, y, { catch: c }).payback <= 12, 0, 100));
const breakevenFalse = [1, 2, 3, 4, 5].map(y => solve(f => run(20, y, { falseAlarm: f }).net <= 0, 0, 20));
const faAxis = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const falseLines = [1, 5].map(y => faAxis.map(f => run(20, y, { falseAlarm: f }).net));
const heatC = [10, 20, 30, 40, 50], heatF = [0, 1, 2, 3, 4, 5];
const heat = heatC.map(c => heatF.map(f => run(20, 1, { catch: c, falseAlarm: f }).net));

const RANGES = { scrap: [15, 30], util: [40, 90], price: [4000, 8000], recovery: [40, 80], electrode: [25, 60], catch: [10, 40], falseAlarm: [0, 2], sysPrice: [1, 5] };
const mc = Array.from({ length: N }, () => run(20, 1, Object.fromEntries(Object.entries(RANGES).map(([k, r]) => [k, u(...r)]))));
const nets = mc.map(m => m.net).sort((a, b) => a - b), q = p => nets[Math.floor(p * N)];
const mcOut = { p10: q(.1), p50: q(.5), p90: q(.9), lose: nets.filter(v => v <= 0).length / N, fast: mc.filter(m => m.payback <= 12).length / N };
const base = run(20, 1);
const swing = Object.entries(RANGES).map(([k, r]) => ({ k, r, a: run(20, 1, { [k]: r[0] }).net, b: run(20, 1, { [k]: r[1] }).net })).sort((x, y) => Math.abs(y.a - y.b) - Math.abs(x.a - x.b));

// Ranking test: random weights, and each judgement rating moved by -1, 0 or +1
const rate = c => ({ ready: c.ready, evidence: c.evidence, scale: M.scaleScore(c.gwh), near: M.nearScore(M.distanceKm(D.AHMEDABAD, c.at)) });
const first = {}, top3 = {}; D.COMPANIES.forEach(c => { first[c.id] = top3[c.id] = 0; });
const nudge = v => Math.min(5, Math.max(1, v + Math.floor(u(0, 3)) - 1));
for (let n = 0; n < N; n++) {
  const w = Object.fromEntries(Object.keys(W).map(k => [k, -Math.log(1 - rnd())]));
  const o = D.COMPANIES.map(c => { const r = rate(c); r.ready = nudge(r.ready); r.evidence = nudge(r.evidence); return [c.id, M.fit(r, w) + rnd() * 1e-6]; }).sort((a, b) => b[1] - a[1]);
  first[o[0][0]]++; o.slice(0, 3).forEach(x => top3[x[0]]++);
}
const companies = D.COMPANIES.map(c => ({ c, r: rate(c), score: M.fit(rate(c), W), m: run(c.gwh, c.year), first: first[c.id] / N, top3: top3[c.id] / N })).sort((a, b) => b.score - a.score || b.m.net - a.m.net);
const wait = [["Amara Raja, 2 GWh", 2], ["Exide, 6 GWh", 6], ["Agratas, 20 GWh", 20], ["Reliance, 40 GWh", 40]].map(([n, g]) => ({ n, cost: run(g, 1).capex, lost: run(g, 1).net, low: run(g, 1, { catch: 10 }).net }));
const firstTwo = (C[0] + C[1]) / C.reduce((a, b) => a + b);
module.exports = { S, C, N, run, base, breakevenCatch, breakevenFalse, faAxis, falseLines, heatC, heatF, heat, nets, mcOut, swing, RANGES, companies, wait, firstTwo };
if (require.main === module) {
  const f = a => a.map(v => +v.toFixed(1));
  console.log({ firstTwo, base: [base.saved, base.falseCost, base.net, base.payback, base.ceiling, base.five], bc: f(breakevenCatch), bf: breakevenFalse.map(v => +v.toFixed(2)), y1: f(falseLines[0]), y5: f(falseLines[1]), mcOut });
  console.log(heat.map(f)); console.log(swing.map(s => [s.k, s.r, +s.a.toFixed(1), +s.b.toFixed(1)].join(" "))); console.log(wait);
  console.log(companies.map(x => [x.c.name, x.score, x.m.net.toFixed(1), x.first, x.top3].join(" | ")));
}
