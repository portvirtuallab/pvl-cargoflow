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
  ],

  /* ---- FCL · full loads, centre to centre -----------------------------------
     Groupage is Play Forwarding's business; a whole unit moving between two of Play
     Haulier's centres is this one. Same engine, same sheet, two different doors.

     The network is hub and spoke, which is how a real groupage network is actually
     built and what makes the distances knowable in advance. Every centre stores ONE
     number: the road kilometres to its own country's hub. Every pair of hubs that has
     a service stores ONE row. Any journey is then origin → its hub → destination's hub
     → destination, and the kilometres add up without asking a routing service.

     That is the whole reason this tool needs no API key: 16 centres have 120 possible
     pairs, but only 16 spoke figures and a handful of trunks ever have to be written
     down. (The groupage quote desk still calls the Routes API, because there the
     student types any origin and destination they like.)

     Nothing below says "customs". Whether a lane needs it follows from the two country
     codes against `eu`, so a trainer cannot forget to tick a box. */
  eu: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT",
       "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"],

  countries: [
    { cc: "ES", name: "Spain",          hub: "bcn" },
    { cc: "FR", name: "France",         hub: "mrs" },
    { cc: "IT", name: "Italy",          hub: "civ" },
    { cc: "TN", name: "Tunisia",        hub: "rad" },
    { cc: "EG", name: "Egypt",          hub: "dam" },
    { cc: "JO", name: "Jordan",         hub: "aqj" },
    { cc: "LB", name: "Lebanon",        hub: "bey" },
    { cc: "GB", name: "United Kingdom", hub: "lon" }
  ],

  /* toHub: road km from this centre to its own country's hub. The hub itself is 0.
     role: a role beginning with "hub" makes that centre its country's gateway —
     "hub" is one of ours, "hub-corr" a corresponsal acting as one. Then wh (our own
     warehouse) and agent. The prefix rule is what lets the server derive the hubs from
     one column, so the two runtimes cannot disagree about where a country is entered.
     toPort: hubs only — the short run between the hub city and its own terminal. */
  centres: [
    { id: "bcn", city: "Barcelona",     cc: "ES", role: "hub",   toHub:    0, toPort: 14 },
    { id: "vlc", city: "Valencia",      cc: "ES", role: "wh",    toHub:  350 },
    { id: "alg", city: "Algeciras",     cc: "ES", role: "wh",    toHub: 1080 },
    { id: "bio", city: "Bilbao",        cc: "ES", role: "wh",    toHub:  610 },

    { id: "mrs", city: "Marseille",     cc: "FR", role: "hub",   toHub:    0, toPort: 19 },
    { id: "lyo", city: "Lyon",          cc: "FR", role: "wh",    toHub:  315 },
    { id: "leh", city: "Le Havre",      cc: "FR", role: "wh",    toHub: 1000 },
    { id: "bod", city: "Bordeaux",      cc: "FR", role: "wh",    toHub:  650 },

    { id: "civ", city: "Civitavecchia", cc: "IT", role: "hub",   toHub:    0, toPort: 6 },
    { id: "mil", city: "Milano",        cc: "IT", role: "wh",    toHub:  580 },
    { id: "nap", city: "Napoli",        cc: "IT", role: "wh",    toHub:  250 },
    { id: "gen", city: "Genova",        cc: "IT", role: "wh",    toHub:  480 },

    { id: "rad", city: "Rades",         cc: "TN", role: "hub",   toHub:    0, toPort: 8 },
    { id: "sfa", city: "Sfax",          cc: "TN", role: "agent", toHub:  270 },
    { id: "sou", city: "Sousse",        cc: "TN", role: "agent", toHub:  145 },
    { id: "biz", city: "Bizerte",       cc: "TN", role: "agent", toHub:   65 },

    { id: "dam", city: "Damietta",      cc: "EG", role: "hub",   toHub:    0, toPort: 12 },
    { id: "aqj", city: "Aqaba",         cc: "JO", role: "hub",   toHub:    0, toPort: 9 },
    { id: "bey", city: "Beirut",        cc: "LB", role: "hub",   toHub:    0, toPort: 7 },
    { id: "lon", city: "London",        cc: "GB", role: "hub-corr", toHub: 0, toPort: 35 }
  ],

  /* One row per pair of hubs that actually has a service. Sea rows carry the sailing
     distance and the rate for one unit, neither of which a road routing service knows.
     Road rows are priced per km like any other haulage. */
  trunks: [
    { a: "bcn", b: "mrs", mode: "road", km:  505 },
    { a: "mrs", b: "civ", mode: "road", km:  720 },
    { a: "bcn", b: "lon", mode: "road", km: 1490 },
    { a: "bcn", b: "civ", mode: "sea",  nm:  389, rate:  720 },
    { a: "bcn", b: "rad", mode: "sea",  nm:  486, rate:  980 },
    { a: "mrs", b: "rad", mode: "sea",  nm:  450, rate:  910 },
    { a: "civ", b: "rad", mode: "sea",  nm:  290, rate:  780 },
    { a: "bcn", b: "dam", mode: "sea",  nm: 1180, rate: 1280 },
    { a: "bcn", b: "bey", mode: "sea",  nm: 1620, rate: 1340 },
    { a: "bcn", b: "aqj", mode: "sea",  nm: 1980, rate: 1520 }
  ],

  fcl: {
    equip: [
      { id: "c40",  L: 12.03, W: 2.35, H: 2.69, cap: { EUR: 25, AME: 21 }, payload: 26500 },
      { id: "c20",  L:  5.90, W: 2.35, H: 2.39, cap: { EUR: 11, AME: 10 }, payload: 28000 },
      { id: "taut", L: 13.60, W: 2.48, H: 2.65, cap: { EUR: 33, AME: 26 }, payload: 24000 }
    ],
    pallet: { EUR: { L: 1.20, W: 0.80, ldm: 0.4 }, AME: { L: 1.22, W: 1.02, ldm: 0.5 } },
    /* Every figure here is the trainer's to set; these are a course's starting point. */
    perKm: 1.55, legMin: 120, trunkMin: 450,
    thcOrigin: 185, thcDest: 165, fuelPct: 6.5,
    clearExport: 65, clearImport: 85, marginPct: 14.7
  },

  /* How preferential origin is claimed leaving the Union. The Euro-Med association
     agreements use a certificate; the agreement with the United Kingdom does not,
     origin is declared on the invoice itself. */
  originClaim: { TN: "eur1", EG: "eur1", JO: "eur1", LB: "eur1", GB: "statement" },

  playCustoms: {
    hub:    "https://sites.google.com/playpcs.com/playcustoms/resources",
    export: "https://sites.google.com/playpcs.com/playcustoms/resources/export",
    import: "https://sites.google.com/playpcs.com/playcustoms/resources/import"
  }
};
