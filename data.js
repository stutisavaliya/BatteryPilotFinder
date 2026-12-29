// All sourced inputs live here. Change a figure once and the whole page follows.
const SOURCES = {
  ffb: { t: "Fraunhofer FFB & RWTH Aachen PEM, Mastering Ramp-up of Battery Production (Oct 2024)", u: "https://www.ffb.fraunhofer.de/en/press/publications/White_papers_environment_reports_studies/Mastering_Ramp-up_of_Battery_Production.html" },
  dmrk: { t: "DMRK Insights, Battery cell manufacturing in India (Nov 2026)", u: "https://dmrkinsights.com/insights/india-battery-cell-manufacturing-acc-pli-imports" },
  halo: { t: "Halovolt, Lithium battery manufacturers in India (Nov 2026)", u: "https://www.halovolt.com/blog/lithium-battery-manufacturers-in-india/" },
  ibef: { t: "IBEF, Lithium-ion cell gigafactories (Dec 2026)", u: "https://www.ibef.org/blogs/lithium-ion-cell-gigafactories-can-india-cut-battery-imports" },
  exide: { t: "Multibagg, Exide Bengaluru gigafactory update (Nov 2026)", u: "https://www.multibagg.ai/market-pulse/articles/exide-bengaluru-gigafactory-approvals-ppt-cmw3928t9004k2hmnyg3ippoc" },
  tdsg: { t: "pv magazine, Suzuki venture starts electrode output in India (Aug 2025)", u: "https://www.pv-magazine.com/2025/08/28/suzuki-venture-starts-electrode-output-in-india/" },
  ev: { t: "EV Auto India, Reliance battery gigafactory (Sep 2026)", u: "https://evautoindia.co.in/india-battery-gigafactory-reliance-2026" }
};

// Average scrap rate by year of operation, read from the Fraunhofer/PEM chart (p. 6).
const SCRAP_CURVE = [28.8, 18.1, 14.9, 10.2, 8.6];

const AHMEDABAD = [23.02, 72.57];

// gwh = the figure used for modelling. ready and evidence are 1-5 judgements; see README.md.
const COMPANIES = [
  { id: "agratas", name: "Agratas (Tata)", place: "Sanand, Gujarat", at: [22.99, 72.38], gwh: 20, year: 1, ready: 3, evidence: 4, src: ["halo", "dmrk"],
    status: "Under construction. Equipment is being installed and first cells are targeted for early 2027.",
    why: "Close by, large, and still installing equipment, so inspection can be planned into the line.",
    check: "One source says 40 GWh; the company's first phase is reported as 20 GWh." },
  { id: "exide", name: "Exide Energy Solutions", place: "Devanahalli, Karnataka", at: [13.25, 77.71], gwh: 6, year: 1, ready: 5, evidence: 4, src: ["dmrk", "halo", "exide"],
    status: "6 GWh commissioned in September 2026. Customers are still qualifying its cells.",
    why: "First year of operation, which is when scrap is usually highest.",
    check: "Sources differ on whether full commercial production has begun." },
  { id: "reliance", name: "Reliance New Energy", place: "Jamnagar, Gujarat", at: [22.47, 70.06], gwh: 40, year: 1, ready: 4, evidence: 2, src: ["ev", "halo", "dmrk"],
    status: "First 40 GWh phase reported as being commissioned in 2026.",
    why: "The largest announced plant in the list, and in the same state.",
    check: "Sources disagree on whether phase one is running. Confirm before any outreach." },
  { id: "tdsg", name: "TDSG (Suzuki, Toshiba, Denso)", place: "Hansalpur, Gujarat", at: [23.33, 72.03], gwh: 1, gwhUnknown: true, year: 2, ready: 5, evidence: 4, src: ["tdsg", "halo"],
    status: "Electrode production in Gujarat since August 2025.",
    why: "Reported as India's first plant to make electrodes locally, and close to Ahmedabad.",
    check: "Capacity in GWh is not published. 1 GWh is a placeholder, so its savings figure is only indicative." },
  { id: "ola", name: "Ola Cell Technologies", place: "Krishnagiri, Tamil Nadu", at: [12.53, 78.21], gwh: 1, year: 2, ready: 5, evidence: 2, src: ["dmrk", "ibef", "halo"],
    status: "1 GWh counted by the government in March 2026. The company states 6 GWh.",
    why: "Has been making cells longer than most Indian peers.",
    check: "Installed capacity is disputed. The lower, government-counted figure is used here." },
  { id: "amara", name: "Amara Raja", place: "Divitipalli, Telangana", at: [16.73, 77.99], gwh: 2, year: 1, ready: 3, evidence: 3, src: ["ibef", "halo", "dmrk"],
    status: "60 MWh qualification line running since July 2026. First 2 GWh planned for 2027.",
    why: "A small qualification line is a low-risk place to run a first trial.",
    check: "Timelines for the full cell plant vary between sources." },
  { id: "waaree", name: "Waaree Energy Storage", place: "Rambilli, Andhra Pradesh", at: [17.46, 82.93], gwh: 3.5, year: 1, ready: 2, evidence: 2, src: ["halo"],
    status: "3.5 GWh cell plant planned, no start date found. Containers are already being made.",
    why: "Worth tracking until a cell line date is announced.",
    check: "Only one source covers the cell plant, and its exact location is unclear." },
  { id: "acc", name: "ACC Energy Storage", place: "Karnataka", at: [15.32, 75.71], gwh: 5, year: 1, ready: 1, evidence: 1, src: ["dmrk", "halo"],
    status: "5 GWh awarded under the government scheme, nothing commissioned.",
    why: "Not a near-term candidate.",
    check: "Its parent faces a reported regulator order, and the plant site is not published." }
];

if (typeof module !== "undefined") module.exports = { SOURCES, SCRAP_CURVE, AHMEDABAD, COMPANIES };
