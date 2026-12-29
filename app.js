{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cr = v => { const a = Math.abs(v); return `${v < 0 ? "−" : ""}₹${a >= 10 ? Math.round(a).toLocaleString("en-IN") : a.toFixed(1)} crore`; };

// key, label, unit, min, max, step
const INPUTS = [
  ["gwh", "Plant size", "GWh", 0.5, 100, 0.5],
  ["scrap", "Scrap rate", "%", 1, 40, 0.1],
  ["catch", "Electrode defects caught", "%", 0, 80, 5],
  ["falseAlarm", "Good material wrongly rejected", "%", 0, 10, 0.1],
  ["sysPrice", "Price per system", "₹ crore", 0.5, 20, 0.5]
];
const FIXED = { util: 60, price: 5500, recovery: 70, electrode: 40, opex: 15 };
const START = { catch: 25, falseAlarm: 0.5, sysPrice: 2 };
const WEIGHTS = { ready: 40, scale: 25, near: 15, evidence: 20 };
let id = COMPANIES[0].id, own = {}, shared = { ...START };

const co = k => COMPANIES.find(c => c.id === k);
const inputs = c => { const i = { ...FIXED, ...shared, gwh: c.gwh, scrap: SCRAP_CURVE[c.year - 1], ...own[c.id] }; i.systems = Math.max(1, Math.ceil(i.gwh / 8.5)) * 2; return i; };
const score = c => fit({ ready: c.ready, evidence: c.evidence, scale: scaleScore(inputs(c).gwh), near: nearScore(distanceKm(AHMEDABAD, c.at)) }, WEIGHTS);

$("company").innerHTML = COMPANIES.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
$("inputs").innerHTML = INPUTS.map(([k, l, u, a, b, s]) => `<div class="ctl"><label for="i-${k}">${l}</label><span class="num"><input type="number" id="i-${k}" min="${a}" max="${b}" step="${s}">${u}</span><input type="range" data-for="i-${k}" aria-label="${l}" min="${a}" max="${b}" step="${s}"></div>`).join("");
$("sources").innerHTML = Object.values(SOURCES).map(s => `<li><a href="${s.u}">${esc(s.t)}</a></li>`).join("");

function draw() {
  const c = co(id), i = inputs(c), m = plant(i, SCRAP_CURVE, c.year), good = m.net > 0;
  $("company").value = id;
  $("net").textContent = cr(m.net);
  $("facts").innerHTML = [[good ? (m.payback < 1 ? "Under 1 month" : `${m.payback.toFixed(1)} months`) : "Never", `To pay back ${cr(m.capex)} of equipment`], [cr(m.loss), "Lost to scrap each year"]].map(f => `<div><dt>${f[1]}</dt><dd>${f[0]}</dd></div>`).join("");
  for (const [k] of INPUTS) { const n = $("i-" + k); if (document.activeElement !== n) n.value = i[k]; document.querySelector(`[data-for="i-${k}"]`).value = i[k]; }

  // The false alarm rate at which the yearly saving reaches zero
  const limit = Math.max(0, (m.saved - m.opex) / (m.perPoint * (100 - i.scrap)) * 100);
  $("decide").innerHTML = [
    ["Timing", good ? `Install in year ${c.year}` : "Do not install at these settings", good ? `Waiting a year gives up ${cr(m.net)}. The equipment costs ${cr(m.capex)}.` : "The system would cost more than it saves."],
    ["Accuracy", limit > 0 ? `Keep false alarms under ${limit.toFixed(1)}%` : "Catch more defects first", limit > 0 ? "Above that, wasted good material cancels the saving." : "It does not yet catch enough to cover its running cost."],
    ["Price", m.ceiling > 0 ? `Charge up to ${cr(m.ceiling)} per system` : "No price works at these settings", m.ceiling > 0 ? `The plant still earns its money back in 12 months, with ${i.systems} systems.` : "Improve accuracy before discussing price."]
  ].map(d => `<div><dt>${d[0]}</dt><dd>${d[1]}<p>${d[2]}</p></dd></div>`).join("");

  $("rank").innerHTML = COMPANIES.map(x => [x, score(x)]).sort((a, b) => b[1] - a[1]).map(([x, s]) => `<button class="row" data-id="${x.id}" aria-pressed="${x.id === id}"><span>${esc(x.name)}<small>${esc(x.place.split(",")[0])}</small></span><span>${Math.round(s)}</span><span class="meter"><i style="width:${s}%"></i></span></button>`).join("");

  const W = $("years").clientWidth, max = Math.max(...m.years, 0.01), bw = W / 5, w = Math.min(84, bw - 10);
  const drop = m.years[0] > 0 ? Math.round((1 - m.years[1] / m.years[0]) * 100) : 0;
  $("yearsNote").textContent = `${c.name}. ${c.gwhUnknown && !own[id]?.gwh ? "Its size is not published, so 1 GWh is a placeholder. " : ""}${drop > 0 ? `The saving falls ${drop}% if you start one year later.` : "Saving by year of operation."}`;
  $("years").innerHTML = `<svg height="360" role="img" aria-label="Saving by year of operation">` + m.years.map((v, k) => { const h = Math.max(0, v) / max * 280, x = bw * k + (bw - w) / 2, y = 320 - h, q = Math.min(4, h);
    return `<path d="M${x} 320V${y + q}q0 ${-q} ${q} ${-q}H${x + w - q}q${q} 0 ${q} ${q}V320Z" fill="var(--${k ? "mid" : "hot"})"/><text class="v" x="${x + w / 2}" y="${y - 8}" text-anchor="middle">${v < 0 ? "Loss" : v >= 10 ? Math.round(v) : v.toFixed(1)}</text><text x="${x + w / 2}" y="343" text-anchor="middle">Year ${c.year + k}</text>`; }).join("") + `<line x2="${W}" y1="320" y2="320" stroke="var(--line)"/></svg><p class="sub">₹ crore a year before running costs, by year of operation</p>`;
}

document.addEventListener("input", e => {
  const el = e.target, k = (el.dataset.for || el.id).slice(2), v = parseFloat(el.value);
  if (!["range", "number"].includes(el.type) || !Number.isFinite(v)) return;
  if (v < +el.min || v > +el.max) { $("msg").textContent = `Use a value from ${el.min} to ${el.max}.`; return; }
  $("msg").textContent = "";
  if (k in START) shared[k] = v; else (own[id] ??= {})[k] = v;
  draw();
});
document.addEventListener("focusout", e => { if (e.target.type === "number") { $("msg").textContent = ""; setTimeout(draw); } });
$("company").onchange = e => { id = e.target.value; draw(); };
$("rank").onclick = e => { const b = e.target.closest(".row"); if (b) { id = b.dataset.id; draw(); document.querySelector(`.row[data-id="${id}"]`).focus({ preventScroll: true }); } };
$("reset").onclick = () => { own = {}; shared = { ...START }; $("msg").textContent = ""; draw(); };
draw();
let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; draw(); } });
}
