# PVL CargoFlow · Play Haulier road freight lab

Road groupage (LTL) and full-truck (FTL) training module of **Port Virtual Lab · PVL.ONE**, by Escola Europea – Intermodal Transport.

- **`index.html`** · CargoFlow lab: Academy, Quote desk (multi-consignment groupage quotation, 12-step worksheet, LTL vs FTL), Load & run simulator (load plan, axle loads, driving time, invoices), Missions, Click & Cargo workbook, Trainers (tariff editor + quotation database).
- **`playhaulier.html`** · Public website of Play Haulier, the simulated road carrier of the PVL port community: services, network, fleet, pricing explained, online quotation and tracking.
- **`backend/`** · Google Apps Script + Google Sheet: stores every quotation and worksheet, recomputes prices server-side and emails the quotation to the student with the trainer in copy. See `backend/SETUP.md`.

Static site, no build step. Works on GitHub Pages. English and Spanish.

## Configure

| What | Where |
|---|---|
| Database / email URL | `assets/data.js` → `backend.url` |
| Routes, fleet, sample cargo | `assets/data.js` |
| Groupage tariff (presets) | `assets/tariff.js` → `PRESETS` (live tariff: Sheet `Settings → tariff`) |
| Texts | `assets/i18n-en.js`, `assets/i18n-es.js`, `assets/quote.js` (`S`), `assets/site.js` (`S`) |

URL options: `?embed=1` (compact, for Google Sites), `?lang=es`, `#calculator`, `#simulator`, `#trainer`.

Step-by-step guide in Spanish: [`INSTRUCCIONES.md`](INSTRUCCIONES.md).

© Escola Europea – Intermodal Transport. Port Virtual Lab® is a trademark of The Escola Europea de Short Sea Shipping AEIE. Play Haulier is a fictitious company used for training only.
