# Battery pilot finder

An interactive web page that answers one question: **which Indian battery plant should an in-line inspection startup approach first, and what could the product be worth to that plant?**

![Dashboard showing the yearly saving, five adjustable inputs and three decisions](screenshots/dashboard.png)

## What it does
- Estimates the yearly saving and payback from better inspection at 8 Indian battery plants.
- Turns five inputs into three decisions: when to install, how few false alarms are needed, and what to charge.
- Ranks the plants by who to call first.

## Screenshots
**Plant ranking and saving by year**

![Ranking of eight battery plants and a chart of the saving by year of operation](screenshots/ranking-and-timing.png)

**On a phone**

<img src="screenshots/mobile.png" alt="The dashboard on a phone screen" width="300">

## How it works
Scrap cost = cells made × scrap rate × cell price × share of value not recovered.
Saving = scrap cost × share starting in electrode making × share caught early − good material wrongly rejected.

The model is checked against a published figure: one scrap point at a 40 GWh plant costs about €10 million a year (Fraunhofer FFB and RWTH Aachen, 2024).

Pilot score weights: readiness 40, plant size 25, evidence 20, distance 15. Readiness and evidence are rated 1 to 5 by judgement.

## Limits
Scrap rates are European averages because no published Indian figures were found. Cell price, output level, electrode share, catch rate, false alarms and system price are assumptions. Company data comes from news and industry sites, and some sources disagree. Savings are estimates, not results.

## Run it
Open `index.html`. No build step or server is needed. Run the checks with `node test.js`.

| File | Purpose |
|---|---|
| `data.js` | Companies, scrap curve and sources |
| `model.js` | All calculations |
| `app.js` | Inputs, decisions and charts |
| `analysis.js` | Simulations behind the deck figures (`node analysis.js`) |
| `test.js` | Checks on the model |

Independent student study by Stuti Savaliya. Not affiliated with any company named.
