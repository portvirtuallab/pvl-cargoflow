/* PVL CargoFlow · groupage (LTL) tariff engine
   Plain JavaScript with no DOM: the same file runs in the browser and, pasted as Tariff.gs,
   in Google Apps Script, so the server recomputes every quotation with the same rules.

   Pricing model (editable by the trainer):
   1. Three weights per consignment: loading metres × kg/LDM, volume × kg/m³, gross weight.
   2. Chargeable weight = the highest of the three.
   3. Linehaul (terminal to terminal) = chargeable kg × €/kg of its band, with a minimum.
      Bands are NOT progressive: the band rate applies to every kg.
   4. Collection and delivery are priced separately with their own bands and minimum.
   5. Optional: distance zones multiply the linehaul; optional fuel surcharge on linehaul.
   Default preset "basic" reproduces the classroom mini-tariff shared by CIFP Plaiaundi. */
(function (root) {
  "use strict";
  const PRESETS = {
    basic: {
      id: "basic",
      ldmPerPallet: { EUR: 0.4, IND: 0.5 },   // linear metres per non-stacked pallet
      trailerWidth: 2.4,                      // custom sizes: LDM = width × length / 2.4
      kgPerLdm: 1800, kgPerM3: 333,
      linehaul: [[3000, 0.070], [10000, 0.060], [null, 0.055]], linehaulMin: 10,
      local: [[1000, 0.150], [3000, 0.120], [null, 0.100]], localMin: 20,
      zones: null, fuelPct: 0,
      trailer: { L: 13.6, W: 2.48, H: 2.7, payload: 24000 },
      ftl: { perKm: 1.55, min: 450 }
    },
    zoned: {
      id: "zoned",
      ldmPerPallet: { EUR: 0.4, IND: 0.5 }, trailerWidth: 2.4,
      kgPerLdm: 1800, kgPerM3: 333,
      linehaul: [[3000, 0.070], [10000, 0.060], [null, 0.055]], linehaulMin: 25,
      local: [[1000, 0.150], [3000, 0.120], [null, 0.100]], localMin: 20,
      zones: [[300, 1], [600, 1.35], [1000, 1.7], [null, 2.1]], fuelPct: 12,
      trailer: { L: 13.6, W: 2.48, H: 2.7, payload: 24000 },
      ftl: { perKm: 1.55, min: 450 }
    }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
  const band = (tbl, v) => { for (let i = 0; i < tbl.length; i++) if (tbl[i][0] == null || v <= tbl[i][0]) return { i, rate: tbl[i][1] }; return { i: tbl.length - 1, rate: tbl[tbl.length - 1][1] }; };

  /* Normalise a consignment line. type: EUR (1.2×0.8), IND (1.2×1.0) or CUSTOM. */
  function norm(l) {
    const type = ["EUR", "IND", "CUSTOM"].includes(l.type) ? l.type : "EUR";
    const def = type === "IND" ? [1.0, 1.2] : [0.8, 1.2];
    const pos = (v, d) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x > 0 ? x : d; };
    return {
      desc: String(l.desc || "").slice(0, 80), type,
      n: Math.max(1, Math.round(pos(l.n, 1))),
      w: type === "CUSTOM" ? pos(l.w, def[0]) : (l.w != null ? pos(l.w, def[0]) : def[0]),
      l: type === "CUSTOM" ? pos(l.l, def[1]) : (l.l != null ? pos(l.l, def[1]) : def[1]),
      h: pos(l.h, 1), kg: pos(l.kg, 100),
      stack: !!l.stack, pickup: l.pickup !== false, delivery: l.delivery !== false
    };
  }

  /* Measures of one line: loading metres, volume, the three weights and the chargeable weight. */
  function measure(line, cfg) {
    const c = cfg || PRESETS.basic, p = norm(line);
    const perPal = p.type === "CUSTOM" ? (p.w * p.l) / c.trailerWidth : c.ldmPerPallet[p.type];
    const floorPos = p.stack ? Math.ceil(p.n / 2) : p.n;
    const ldm = floorPos * perPal;
    const m3 = p.w * p.l * p.h * p.n;
    const kgLdm = ldm * c.kgPerLdm, kgM3 = m3 * c.kgPerM3, gross = p.n * p.kg;
    const chg = Math.max(kgLdm, kgM3, gross);
    const basis = chg === gross ? "gross" : chg === kgLdm ? "ldm" : "vol";
    const warn = [];
    if (p.h > c.trailer.H || (p.stack && p.h * 2 > c.trailer.H)) warn.push("height");
    if (Math.min(p.w, p.l) > c.trailer.W || Math.max(p.w, p.l) > c.trailer.L) warn.push("size");
    return { line: p, perPal, floorPos, ldm, m3, kgLdm, kgM3, gross, chg, basis, warn };
  }

  function zoneFactor(km, cfg) {
    if (!cfg.zones || !(km > 0)) return { i: -1, f: 1 };
    const b = band(cfg.zones, km); return { i: b.i, f: b.rate };
  }

  /* Price of one line for a destination at `km` (km only matters with zones). */
  function priceLine(line, km, cfg) {
    const c = cfg || PRESETS.basic, m = measure(line, c), k = m.chg;
    const lh = band(c.linehaul, k), lo = band(c.local, k), z = zoneFactor(km, c);
    const lhRate = lh.rate * z.f;
    const transport = k > 0 ? r2(Math.max(c.linehaulMin, k * lhRate)) : 0;
    const fuel = r2(transport * (c.fuelPct || 0) / 100);
    const service = k > 0 ? r2(Math.max(c.localMin, k * lo.rate)) : 0;
    const pickup = m.line.pickup ? service : 0, delivery = m.line.delivery ? service : 0;
    const total = r2(transport + fuel + pickup + delivery);
    return Object.assign(m, { lhBand: lh.i, lhBase: lh.rate, zone: z.i, zoneF: z.f, lhRate, loBand: lo.i, loRate: lo.rate,
      transport, transportRaw: k * lhRate, fuel, pickup, delivery, serviceRaw: k * lo.rate, total,
      minHit: { transport: k * lhRate < c.linehaulMin, local: k * lo.rate < c.localMin } });
  }

  /* Whole quotation: every line is an independent groupage consignment. */
  function quote(lines, km, cfg) {
    const c = cfg || PRESETS.basic;
    const rows = (lines || []).map(l => priceLine(l, km, c));
    const sum = k => r2(rows.reduce((a, r) => a + r[k], 0));
    const tot = { ldm: rows.reduce((a, r) => a + r.ldm, 0), m3: rows.reduce((a, r) => a + r.m3, 0), gross: rows.reduce((a, r) => a + r.gross, 0),
      chg: rows.reduce((a, r) => a + r.chg, 0), pallets: rows.reduce((a, r) => a + r.line.n, 0),
      transport: sum("transport"), fuel: sum("fuel"), pickup: sum("pickup"), delivery: sum("delivery"), total: sum("total") };
    const ftlNet = km > 0 ? r2(Math.max(c.ftl.min, km * c.ftl.perKm)) : null;
    const ftl = ftlNet == null ? null : { net: ftlNet, fuel: r2(ftlNet * (c.fuelPct || 0) / 100), total: r2(ftlNet * (1 + (c.fuelPct || 0) / 100)) };
    const fits = { ldm: tot.ldm <= c.trailer.L + 1e-9, kg: tot.gross <= c.trailer.payload };
    return { rows, tot, ftl, fits, cfg: c, km: km || 0 };
  }

  /* Validate an edited tariff; returns a clean copy or throws. */
  function validate(t) {
    const base = clone(PRESETS.basic), o = Object.assign(base, clone(t || {}));
    const num = (v, name) => { if (!(typeof v === "number" && isFinite(v) && v >= 0)) throw new Error(name); return v; };
    num(o.kgPerLdm, "kgPerLdm"); num(o.kgPerM3, "kgPerM3"); num(o.linehaulMin, "linehaulMin"); num(o.localMin, "localMin"); num(o.fuelPct || 0, "fuelPct");
    num(o.ldmPerPallet.EUR, "ldm EUR"); num(o.ldmPerPallet.IND, "ldm IND");
    const tbl = (a, name) => { if (!Array.isArray(a) || !a.length) throw new Error(name); a.forEach((r, i) => { if (!Array.isArray(r) || r.length !== 2) throw new Error(name); if (r[0] != null) num(r[0], name); num(r[1], name); if (i === a.length - 1) r[0] = null; }); return a; };
    tbl(o.linehaul, "linehaul"); tbl(o.local, "local"); if (o.zones) tbl(o.zones, "zones");
    return o;
  }

  root.CF_TARIFF = { PRESETS, clone, r2, band, norm, measure, priceLine, quote, validate };
})(typeof window !== "undefined" ? window : this);
