/* PVL CargoFlow · FCL server side — paste as FclServer.gs in Google Apps Script.
   Works with Fcl.gs (the whole of assets/fcl.js, which runs unchanged) and Code.gs.

   The network is the trainer's, not the code's: two tabs they edit without touching a
   line of JavaScript. The arithmetic is the same engine the browser runs, so the sheet
   never stores a figure the server has not worked out for itself. */

/* Membership of the Union and how preferential origin is claimed are law, not course
   settings, so they stay here rather than in an editable tab. */
const FCL_EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
                'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
const FCL_ORIGIN_CLAIM = { TN: 'eur1', EG: 'eur1', JO: 'eur1', LB: 'eur1', GB: 'statement' };

const FCL_CENTRES_SEED = [
  ['bcn', 'Barcelona', 'ES', 'Spain', 'hub', 0, 14], ['vlc', 'Valencia', 'ES', 'Spain', 'wh', 350, ''],
  ['alg', 'Algeciras', 'ES', 'Spain', 'wh', 1080, ''], ['bio', 'Bilbao', 'ES', 'Spain', 'wh', 610, ''],
  ['mrs', 'Marseille', 'FR', 'France', 'hub', 0, 19], ['lyo', 'Lyon', 'FR', 'France', 'wh', 315, ''],
  ['leh', 'Le Havre', 'FR', 'France', 'wh', 1000, ''], ['bod', 'Bordeaux', 'FR', 'France', 'wh', 650, ''],
  ['civ', 'Civitavecchia', 'IT', 'Italy', 'hub', 0, 6], ['mil', 'Milano', 'IT', 'Italy', 'wh', 580, ''],
  ['nap', 'Napoli', 'IT', 'Italy', 'wh', 250, ''], ['gen', 'Genova', 'IT', 'Italy', 'wh', 480, ''],
  ['rad', 'Rades', 'TN', 'Tunisia', 'hub', 0, 8], ['sfa', 'Sfax', 'TN', 'Tunisia', 'agent', 270, ''],
  ['sou', 'Sousse', 'TN', 'Tunisia', 'agent', 145, ''], ['biz', 'Bizerte', 'TN', 'Tunisia', 'agent', 65, ''],
  ['dam', 'Damietta', 'EG', 'Egypt', 'hub', 0, 12], ['aqj', 'Aqaba', 'JO', 'Jordan', 'hub', 0, 9],
  ['bey', 'Beirut', 'LB', 'Lebanon', 'hub', 0, 7], ['lon', 'London', 'GB', 'United Kingdom', 'hub-corr', 0, 35]
];
const FCL_TRUNKS_SEED = [
  ['bcn', 'mrs', 'road', 505, '', ''], ['mrs', 'civ', 'road', 720, '', ''], ['bcn', 'lon', 'road', 1490, '', ''],
  ['bcn', 'civ', 'sea', '', 389, 720], ['bcn', 'rad', 'sea', '', 486, 980], ['mrs', 'rad', 'sea', '', 450, 910],
  ['civ', 'rad', 'sea', '', 290, 780], ['bcn', 'dam', 'sea', '', 1180, 1280],
  ['bcn', 'bey', 'sea', '', 1620, 1340], ['bcn', 'aqj', 'sea', '', 1980, 1520]
];
const FCL_TARIFF_SEED = {
  equip: [
    { id: 'c40', L: 12.03, W: 2.35, H: 2.69, cap: { EUR: 25, AME: 21 }, payload: 26500 },
    { id: 'c20', L: 5.90, W: 2.35, H: 2.39, cap: { EUR: 11, AME: 10 }, payload: 28000 },
    { id: 'taut', L: 13.60, W: 2.48, H: 2.65, cap: { EUR: 33, AME: 26 }, payload: 24000 }
  ],
  pallet: { EUR: { L: 1.20, W: 0.80, ldm: 0.4 }, AME: { L: 1.22, W: 1.02, ldm: 0.5 } },
  perKm: 1.55, legMin: 120, trunkMin: 450, thcOrigin: 185, thcDest: 165, fuelPct: 6.5,
  clearExport: 65, clearImport: 85, marginPct: 14.7
};

/* Seeded by setup() so a fresh course starts with a working network. */
function fclSeed(ss) {
  const ce = ss.getSheetByName('Centres');
  if (ce && ce.getLastRow() < 2) ce.getRange(2, 1, FCL_CENTRES_SEED.length, 7).setValues(FCL_CENTRES_SEED);
  const tr = ss.getSheetByName('Trunks');
  if (tr && tr.getLastRow() < 2) tr.getRange(2, 1, FCL_TRUNKS_SEED.length, 6).setValues(FCL_TRUNKS_SEED);
}

/* The network as the trainer has it, read fresh so an edit takes effect at once. */
function fclNetwork() {
  const cs = sheet('Centres'), ts = sheet('Trunks');
  const crow = cs && cs.getLastRow() > 1 ? cs.getRange(2, 1, cs.getLastRow() - 1, 7).getValues() : [];
  const trow = ts && ts.getLastRow() > 1 ? ts.getRange(2, 1, ts.getLastRow() - 1, 6).getValues() : [];

  const centres = crow.filter(function (r) { return String(r[0]).trim(); }).map(function (r) {
    return { id: String(r[0]).trim(), city: String(r[1]).trim(), cc: String(r[2]).trim().toUpperCase(),
      role: String(r[4]).trim().toLowerCase() || 'wh',
      toHub: Math.max(0, Number(r[5]) || 0), toPort: Math.max(0, Number(r[6]) || 0) };
  });

  /* One hub per country: the first centre whose role begins with "hub" — "hub" for one
     of ours, "hub-corr" for a corresponsal acting as our gateway, as London does. The
     same prefix rule the browser follows. A country with none is left out rather than
     silently pointed at someone else's hub. */
  const countries = [];
  centres.forEach(function (c, i) {
    if (countries.some(function (k) { return k.cc === c.cc; })) return;
    const hub = centres.find(function (x) { return x.cc === c.cc && x.role.indexOf('hub') === 0; });
    if (hub) countries.push({ cc: c.cc, name: String(crow[i][3]).trim() || c.cc, hub: hub.id });
  });

  const trunks = trow.filter(function (r) { return String(r[0]).trim() && String(r[1]).trim(); }).map(function (r) {
    return { a: String(r[0]).trim(), b: String(r[1]).trim(),
      mode: String(r[2]).trim().toLowerCase() === 'sea' ? 'sea' : 'road',
      km: Math.max(0, Number(r[3]) || 0), nm: Math.max(0, Number(r[4]) || 0), rate: Math.max(0, Number(r[5]) || 0) };
  });

  return { centres: centres, countries: countries, trunks: trunks, eu: FCL_EU, originClaim: FCL_ORIGIN_CLAIM };
}

function fclTariff() {
  try {
    const t = JSON.parse(setting('fclTariff', ''));
    /* A trainer can empty a cell; a missing figure must not silently become zero. */
    const out = {};
    Object.keys(FCL_TARIFF_SEED).forEach(function (k) { out[k] = t[k] == null ? FCL_TARIFF_SEED[k] : t[k]; });
    return out;
  } catch (e) { return FCL_TARIFF_SEED; }
}

function saveFcl(b) {
  const c = course(b.pin); if (!c) return { ok: false, error: 'pin' };
  const email = clean(b.email, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'email' };

  const net = fclNetwork();
  CF_FCL.useNetwork(net);
  const from = clean(b.from, 10), to = clean(b.to, 10);
  const known = function (id) { return net.centres.some(function (x) { return x.id === id; }); };
  if (!known(from) || !known(to)) return { ok: false, error: 'centre' };

  const cfg = fclTariff();
  const op = { from: from, to: to, equip: clean(b.equip, 10),
    eur: Math.max(0, Math.min(40, Number(b.euroPallets) || 0)),
    ame: Math.max(0, Math.min(40, Number(b.americanPallets) || 0)),
    kg: Math.max(0, Math.min(40000, Number(b.grossKg) || 0)) };

  /* Priced again here from the trainer's own network and tariff. Whatever the browser
     worked out is not written anywhere. */
  const q = CF_FCL.price(op, cfg);
  if (!q.ok) return { ok: false, error: 'no-service' };
  const cap = CF_FCL.capacity(op, cfg);
  const a = CF_FCL.centre(from), z = CF_FCL.centre(to);

  const sh = sheet('Fcl'), ref = nextRef('FC', sh);
  sh.appendRow([ref, new Date(), c.pin, c.institution, clean(b.student, 60), clean(b.team, 40), email,
    a.city, a.cc, z.city, z.cc, op.equip, op.eur, op.ame, op.kg,
    cap.fits ? 'fits' : 'OVER ' + cap.over.map(function (o) { return o.id; }).join('+'),
    q.mode, q.roadKm, q.seaNm,
    q.legs.map(function (l) { return l.from + ' > ' + l.to + ' ' + (l.mode === 'sea' ? l.nm + 'nm' : l.km + 'km'); }).join(' | '),
    fclR2(q.cost), q.marginPct, fclR2(q.margin), fclR2(q.total),
    q.customs.needed ? q.customs.docs.map(function (d) { return d.code; }).join(', ') : '',
    clean(b.source, 30)]);
  return { ok: true, ref: ref, total: fclR2(q.total), cost: fclR2(q.cost) };
}

function fclR2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
