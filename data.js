/* PVL CargoFlow · data
   Routes, fleet, sample cargo and VAT rates. Everything here is sample classroom data.

   ADD A ROUTE FOR YOUR CENTRE
   Copy one entry in `routes` and edit it.
   - origin: [name, country code]
   - stops:  [name, km from origin, country code], in driving order (1 to 6 stops)
   - rates (optional): €/100 kg per stop for bands ≤500, ≤1000, ≤2500, ≤5000, >5000 kg.
     If omitted they are generated from the distance; `rateK` scales them.
   - clients / offerClients: shipper names shown in the simulator. */
window.CF_DATA = {
  company: "Play Haulier",

  // QUOTATION DATABASE + EMAIL
  // Paste here the Apps Script web app URL (ends in /exec) — see backend/SETUP.md.
  // Empty = preview mode: quotations stay in the browser and the email is only shown on screen.
  backend: { url: "" },

  vat: { ES: 21, FR: 20, IT: 22, PT: 23, DE: 19, NL: 21, BE: 21, RO: 19 },

  ftl: { perKm: 1.55, min: 450 },          // full truck load sale price (€/km, minimum)

  // Physical equipment. cap = floor positions per pallet type. Axle model:
  // a/b = support positions (m from the front wall of the body); tare on each support (kg).
  // semi: support a is the kingpin, shared between steer and drive axle of the tractor.
  fleet: [
    { id: "tautliner", L: 13.6, W: 2.48, H: 2.65, cap: { EUR: 33, IND: 26 }, payload: 24000, semi: true,
      a: 1.2, b: 10.4, tare: { steer: 5300, drive: 2600, a: 2600, b: 4400 },
      lim: { steer: 8000, drive: 11500, b: 24000 } },
    { id: "mega", L: 13.6, W: 2.48, H: 3.0, cap: { EUR: 33, IND: 26 }, payload: 23500, semi: true,
      a: 1.2, b: 10.4, tare: { steer: 5300, drive: 2700, a: 2700, b: 4800 },
      lim: { steer: 8000, drive: 11500, b: 24000 } },
    { id: "cont40", L: 12.03, W: 2.35, H: 2.69, cap: { EUR: 25, IND: 21 }, payload: 26500, semi: true,
      a: 1.0, b: 10.0, tare: { steer: 5300, drive: 2600, a: 3000, b: 5400 },
      lim: { steer: 8000, drive: 11500, b: 24000 } },
    { id: "rigid", L: 7.2, W: 2.45, H: 2.5, cap: { EUR: 18, IND: 14 }, payload: 9500, semi: false,
      a: -1.2, b: 4.9, tare: { a: 4600, b: 3900 },
      lim: { a: 7500, b: 11500 }, gvw: 18000 }
  ],

  // Sample consignments shared by every route. s = stop index (0 = first stop). g = goods index (see i18n "goods").
  cargo: [
    { s: 0, g: 0, tipo: "EUR", n: 2, h: 1.4, kg: 900, ap: false },
    { s: 3, g: 1, tipo: "EUR", n: 8, h: 1.6, kg: 440, ap: false },
    { s: 3, g: 2, tipo: "IND", n: 4, h: 1.1, kg: 900, ap: false },
    { s: 2, g: 3, tipo: "EUR", n: 6, h: 1.0, kg: 650, ap: true },
    { s: 1, g: 4, tipo: "IND", n: 5, h: 2.2, kg: 180, ap: false },
    { s: 0, g: 5, tipo: "EUR", n: 3, h: 1.2, kg: 300, ap: true }
  ],
  offers: [
    { s: 3, g: 6, tipo: "EUR", n: 5, h: 1.8, kg: 250, ap: false },
    { s: 2, g: 7, tipo: "IND", n: 2, h: 0.9, kg: 2400, ap: false },
    { s: 0, g: 8, tipo: "EUR", n: 4, h: 1.0, kg: 150, ap: true }
  ],

  routes: [
    { id: "bcn-milano", origin: ["Barcelona", "ES"], rateK: 1.1,
      stops: [["Montpellier", 340, "FR"], ["Marseille", 510, "FR"], ["Genova", 880, "IT"], ["Milano", 1010, "IT"]],
      clients: ["Cava Penedès", "Autoparts Martorell", "Olis Lleida", "Cartonatges Vallès", "Mobles Badalona", "Electrònica Terrassa"],
      offerClients: ["Electrodomèstics Rubí", "Bobines Castellbisbal", "Tèxtil Mataró"] },
    { id: "irun-paris", origin: ["Irun", "ES"],
      stops: [["Bordeaux", 235, "FR"], ["Poitiers", 470, "FR"], ["Tours", 570, "FR"], ["Paris", 810, "FR"]],
      rates: [[9.5, 8.0, 6.5, 5.2, 4.3], [12.0, 10.0, 8.2, 6.6, 5.4], [13.5, 11.2, 9.2, 7.4, 6.0], [15.5, 12.8, 10.5, 8.4, 6.9]],
      clients: ["Txakoli Getaria", "Talleres Bidasoa", "Conservas Hondarribia", "Papelera Oiartzun", "Mobiliario Irun", "Componentes Gipuzkoa"],
      offerClients: ["Electrodomésticos Lasarte", "Bobinas Andoain", "Fine Clothing Irun"] },
    { id: "algeciras-madrid", origin: ["Algeciras", "ES"],
      stops: [["Sevilla", 190, "ES"], ["Córdoba", 330, "ES"], ["Jaén", 440, "ES"], ["Madrid", 660, "ES"]],
      clients: ["Vinos Jerez", "Recambios Los Barrios", "Conservas Barbate", "Papelera San Roque", "Muebles La Línea", "Componentes Tarifa"],
      offerClients: ["Electrodomésticos Algeciras", "Bobinas Palmones", "Textil Ronda"] },
    { id: "valencia-lyon", origin: ["Valencia", "ES"], rateK: 1.12,
      stops: [["Tarragona", 260, "ES"], ["Perpignan", 520, "FR"], ["Montpellier", 680, "FR"], ["Lyon", 980, "FR"]],
      clients: ["Cítricos Sueca", "Cerámica Castellón", "Juguetes Ibi", "Papelera Alcoi", "Muebles Ontinyent", "Electrónica Paterna"],
      offerClients: ["Electrodomésticos Sagunto", "Bobinas Puerto de Sagunto", "Textil Crevillent"] },
    { id: "napoli-milano", origin: ["Napoli", "IT"],
      stops: [["Roma", 225, "IT"], ["Firenze", 470, "IT"], ["Bologna", 575, "IT"], ["Milano", 770, "IT"]],
      clients: ["Vini Irpinia", "Ricambi Nola", "Conserve Salerno", "Cartiera Caserta", "Mobili Marcianise", "Elettronica Pomigliano"],
      offerClients: ["Elettrodomestici Acerra", "Bobine Torre Annunziata", "Tessile San Giuseppe"] }
  ]
};
