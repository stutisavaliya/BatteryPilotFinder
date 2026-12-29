// Pure calculations, no page code. Money is in ₹ crore a year (1 crore = 10 million).
const CRORE = 1e7;

function plant(i, curve, startYear) {
  const madeKwh = i.gwh * 1e6 * i.util / 100;
  const perPoint = madeKwh * 0.01 * i.price * (1 - i.recovery / 100) / CRORE; // cost of 1 scrap point
  const loss = perPoint * i.scrap;
  const electrode = loss * i.electrode / 100;
  const fa = i.falseAlarm || 0; // % of good material rejected by mistake
  // Benefit in a year with scrap rate s: defects avoided, minus good material wrongly thrown away.
  const benefit = s => perPoint * (s * i.electrode / 100 * i.catch / 100 - (100 - s) * fa / 100);
  const saved = electrode * i.catch / 100, falseCost = perPoint * (100 - i.scrap) * fa / 100;
  const gross = saved - falseCost;
  const capex = i.systems * i.sysPrice;
  const opex = capex * i.opex / 100;
  const net = gross - opex;
  // Savings shrink as the plant matures: scale from its current year along the published curve.
  const at = y => curve[Math.min(y, curve.length) - 1];
  const scraps = [0, 1, 2, 3, 4].map(k => i.scrap * at(startYear + k) / at(startYear));
  const years = scraps.map(benefit);
  const five = years.reduce((a, b) => a + b, 0) - opex * 5 - capex;
  return { perPoint, loss, electrode, saved, falseCost, gross, capex, opex, net, years, scraps, five,
    points: i.scrap * i.electrode / 100 * i.catch / 100,
    payback: net > 0 ? capex / net * 12 : Infinity,
    // Highest price per system that still pays back in 12 months, running cost included.
    ceiling: Math.max(0, gross) / (i.systems * (1 + i.opex / 100)) };
}

function distanceKm([a, b], [c, d]) {
  const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const scaleScore = g => g >= 20 ? 5 : g >= 10 ? 4 : g >= 5 ? 3 : g >= 2 ? 2 : 1;
const nearScore = km => km < 150 ? 5 : km < 400 ? 4 : km < 900 ? 3 : km < 1500 ? 2 : 1;

function fit(r, w) { // ratings 1-5, weights any size; returns 0-100
  const k = Object.keys(w), sum = k.reduce((a, x) => a + w[x], 0);
  return sum ? k.reduce((a, x) => a + r[x] * w[x], 0) / sum * 20 : 0;
}
if (typeof module !== "undefined") module.exports = { plant, distanceKm, scaleScore, nearScore, fit };
