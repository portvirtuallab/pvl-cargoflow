/* PVL CargoFlow · FCL — full loads between Play Haulier's centres.
   Groupage (quote.js) prices one consignment on its chargeable weight. This prices a
   whole unit moving across a hub-and-spoke network, which is a different problem: the
   answer is a chain of legs, not a weight band.

   The network keeps one number per centre (road km to its own hub) and one row per
   pair of hubs that has a service. Every journey is built from those, so no routing
   service is called and no API key exists to leak. */
(() => {
  "use strict";
  const D = window.CF_DATA;

  const num = (v, d = 0) => { const n = parseFloat(v); return isFinite(n) ? n : d; };
  const centre = id => D.centres.find(c => c.id === id) || null;
  const country = cc => D.countries.find(c => c.cc === cc) || null;
  const hubOf = cc => { const k = country(cc); return k ? centre(k.hub) : null; };
  const isEU = cc => D.eu.includes(cc);
  const trunk = (a, b) => D.trunks.find(t => (t.a === a && t.b === b) || (t.a === b && t.b === a)) || null;

  /* Road kilometres of a trunk, or its sailing distance: a sea trunk has no km. */
  const trunkKm = t => (t.mode === "road" ? num(t.km) : 0);

  /* How a unit actually travels. Within one country it still goes through the hub,
     because that is what a hub network does — and seeing Valencia to Bilbao routed
     through Barcelona is half the lesson. Between countries: collection to the origin
     hub, the trunk, then delivery from the destination hub.
     Returns null when no service joins the two hubs, directly or through one more. */
  function legs(fromId, toId) {
    const A = centre(fromId), B = centre(toId);
    if (!A || !B || A.id === B.id) return null;

    const out = [];
    const collect = () => { if (A.toHub > 0) out.push({ kind: "collect", mode: "road", km: A.toHub, from: A.city, to: hubOf(A.cc).city }); };
    const deliver = () => { if (B.toHub > 0) out.push({ kind: "deliver", mode: "road", km: B.toHub, from: hubOf(B.cc).city, to: B.city }); };

    if (A.cc === B.cc) { collect(); deliver(); return out.length ? out : null; }

    const hA = hubOf(A.cc), hB = hubOf(B.cc);
    if (!hA || !hB) return null;

    /* A sea trunk is port to port, so the box still has to reach the quay and leave it
       at the far end. Those two short runs are real cost and real time, and leaving them
       out is exactly the mistake the exercise should catch. */
    const push = (t, aId, bId) => {
      const X = centre(aId), Y = centre(bId);
      if (t.mode !== "sea") { out.push({ kind: "trunk", mode: "road", km: num(t.km), nm: 0, rate: 0, from: X.city, to: Y.city }); return; }
      if (X.toPort > 0) out.push({ kind: "drayage", mode: "road", km: X.toPort, from: X.city, to: X.city + " terminal" });
      out.push({ kind: "trunk", mode: "sea", km: 0, nm: num(t.nm), rate: num(t.rate), from: X.city, to: Y.city });
      if (Y.toPort > 0) out.push({ kind: "drayage", mode: "road", km: Y.toPort, from: Y.city + " terminal", to: Y.city });
    };

    const direct = trunk(hA.id, hB.id);
    if (direct) { collect(); push(direct, hA.id, hB.id); deliver(); return out; }

    /* No direct service: try one transhipment hub. Real networks do this and the
       student should see the extra leg rather than be told "no route". */
    for (const k of D.countries) {
      if (k.hub === hA.id || k.hub === hB.id) continue;
      const t1 = trunk(hA.id, k.hub), t2 = trunk(k.hub, hB.id);
      if (t1 && t2) { collect(); push(t1, hA.id, k.hub); push(t2, k.hub, hB.id); deliver(); return out; }
    }
    return null;
  }

  /* Does the load fit, and which limit bites first. */
  function capacity(op, cfg) {
    const e = (cfg.equip || []).find(x => x.id === op.equip) || cfg.equip[0];
    const P = cfg.pallet, eur = Math.max(0, num(op.eur)), ame = Math.max(0, num(op.ame));
    const spots = eur / e.cap.EUR + ame / e.cap.AME;          // one unit of floor between them
    const ldm = eur * P.EUR.ldm + ame * P.AME.ldm;
    const kg = Math.max(0, num(op.kg));
    const checks = [
      { id: "spots", used: eur + ame, max: e.cap.EUR, ratio: spots },
      { id: "ldm", used: ldm, max: e.L, ratio: e.L ? ldm / e.L : 0 },
      { id: "weight", used: kg, max: e.payload, ratio: e.payload ? kg / e.payload : 0 }
    ];
    const over = checks.filter(c => c.ratio > 1);
    const worst = checks.reduce((a, b) => (b.ratio > a.ratio ? b : a), checks[0]);
    return { equip: e, checks, over, worst, fits: over.length === 0 };
  }

  /* Which papers the border asks for. Nothing is hard-coded per lane: it falls out of
     the two country codes. Same country, nothing. Both inside the Union, nothing. */
  function customs(fromCc, toCc) {
    if (fromCc === toCc) return { needed: false, docs: [] };
    const a = isEU(fromCc), b = isEU(toCc);
    if (a && b) return { needed: false, docs: [] };

    const docs = [];
    if (a) docs.push({ code: "SAD", id: "export" });
    docs.push({ code: "CMR", id: "cmr" }, { code: "INV", id: "invoice" }, { code: "PKL", id: "packing" });
    const claim = D.originClaim[toCc];
    if (claim === "eur1") docs.push({ code: "EUR.1", id: "eur1" });
    else if (claim === "statement") docs.push({ code: "ORI", id: "statement" });
    docs.push({ code: toCc === "GB" ? "H1" : "IMP", id: "import" });
    return { needed: true, docs, leavingEU: a, enteringEU: b, claim: claim || "" };
  }

  /* The price, opened up line by line. Rates are costs; the margin turns them into the
     price the customer sees, so the two never get confused. */
  function price(op, cfg) {
    const A = centre(op.from), B = centre(op.to);
    const ls = legs(op.from, op.to);
    if (!ls) return { ok: false, reason: "no-service" };

    const rows = [], perKm = num(cfg.perKm, 1.55);
    let roadCost = 0, seaLegs = 0;

    ls.forEach(l => {
      if (l.mode === "road") {
        const min = l.kind === "trunk" ? num(cfg.trunkMin) : num(cfg.legMin);
        const raw = l.km * perKm, amount = Math.max(raw, min);
        roadCost += amount;
        rows.push({ id: l.kind, leg: l, amount, how: { km: l.km, perKm, min, applied: amount > raw ? "min" : "km" } });
      } else {
        seaLegs++;
        rows.push({ id: "sea", leg: l, amount: num(l.rate), how: { nm: l.nm } });
      }
    });

    /* Terminal handling is per sea leg: every time the box goes on or off a ship. */
    if (seaLegs) {
      rows.push({ id: "thcOrigin", amount: num(cfg.thcOrigin) * seaLegs, how: { each: num(cfg.thcOrigin), times: seaLegs } });
      rows.push({ id: "thcDest", amount: num(cfg.thcDest) * seaLegs, how: { each: num(cfg.thcDest), times: seaLegs } });
    }

    const cus = customs(A.cc, B.cc);
    if (cus.needed) {
      rows.push({ id: "clearExport", amount: num(cfg.clearExport), how: {} });
      rows.push({ id: "clearImport", amount: num(cfg.clearImport), how: { cc: B.cc } });
    }

    const fuelPct = num(cfg.fuelPct);
    const fuel = roadCost * fuelPct / 100;
    if (fuel > 0) rows.push({ id: "fuel", amount: fuel, how: { pct: fuelPct, base: roadCost } });

    const cost = rows.reduce((s, r) => s + r.amount, 0);
    const marginPct = num(cfg.marginPct);
    const margin = cost * marginPct / 100;

    return {
      ok: true, rows, legs: ls, customs: cus, from: A, to: B,
      roadKm: ls.filter(l => l.mode === "road").reduce((s, l) => s + l.km, 0),
      seaNm: ls.filter(l => l.mode === "sea").reduce((s, l) => s + l.nm, 0),
      mode: ls.some(l => l.mode === "sea") ? (ls.some(l => l.mode === "road") ? "road-sea" : "sea") : "road",
      cost, marginPct, margin, total: cost + margin
    };
  }

  const cfgOf = () => Object.assign({}, D.fcl);

  window.CF_FCL = { centre, country, hubOf, isEU, trunk, legs, capacity, customs, price, cfg: cfgOf };
})();
