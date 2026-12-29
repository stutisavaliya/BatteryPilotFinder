// Run with: node test.js
const assert = require("assert"), m = require("./model.js"), d = require("./data.js");
const base = { gwh: 40, util: 100, scrap: 1, price: 8333.33, recovery: 70, electrode: 100, catch: 100, systems: 1, sysPrice: 1, opex: 0 };
// Fraunhofer case: 40 GWh, 1 point of scrap, 70% resale = about EUR 10m = Rs 100 crore at Rs 100 per euro.
assert(Math.abs(m.plant(base, d.SCRAP_CURVE, 1).loss - 100) < 0.1);
// Double the scrap, double the loss; no detection, no saving and no payback.
assert(Math.abs(m.plant({ ...base, scrap: 2 }, d.SCRAP_CURVE, 1).loss - 200) < 0.1);
assert.strictEqual(m.plant({ ...base, catch: 0 }, d.SCRAP_CURVE, 1).payback, Infinity);
// False alarms cost money: 1% of the good 99% is 0.99 points of extra scrap.
assert(Math.abs(m.plant({ ...base, falseAlarm: 1 }, d.SCRAP_CURVE, 1).falseCost - 99) < 0.1);
// At the ceiling price, payback is exactly 12 months.
const c = { ...base, opex: 15, systems: 3 }; c.sysPrice = m.plant(c, d.SCRAP_CURVE, 1).ceiling;
assert(Math.abs(m.plant(c, d.SCRAP_CURVE, 1).payback - 12) < 1e-9);
// Scores stay in range.
assert.strictEqual(m.fit({ a: 5, b: 5 }, { a: 3, b: 0 }), 100);
assert.strictEqual(m.fit({ a: 1 }, { a: 0 }), 0);
const W = { ready: 40, scale: 25, near: 15, evidence: 20 };
d.COMPANIES.map(x => { const km = m.distanceKm(d.AHMEDABAD, x.at); return [x.name, Math.round(km) + " km", m.fit({ ready: x.ready, scale: m.scaleScore(x.gwh), near: m.nearScore(km), evidence: x.evidence }, W)]; })
  .sort((a, b) => b[2] - a[2]).forEach(r => console.log(...r));
console.log("All checks passed");
