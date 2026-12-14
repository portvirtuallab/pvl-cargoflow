/* PVL CargoFlow · FCL — full loads between Play Haulier's centres.
   Groupage (quote.js) prices one consignment on its chargeable weight. This prices a
   whole unit moving across a hub-and-spoke network, which is a different problem: the
   answer is a chain of legs, not a weight band.

   The network keeps one number per centre (road km to its own hub) and one row per
   pair of hubs that has a service. Every journey is built from those, so no routing
   service is called and no API key exists to leak.

   No DOM below the view: the same file runs in the browser and, pasted as Fcl.gs, in
   Google Apps Script, so the server recomputes every operation with the same rules —
   the network and the tariff it uses are the trainer's, read from the course sheet, not
   whatever the browser happened to send. */
(function (root) {
  "use strict";
  /* In the browser the network comes from data.js. On the server it is handed over with
     useNetwork(), built from the Centres and Trunks tabs of the course sheet. */
  let D = (typeof window !== "undefined" && window.CF_DATA) || null;
  const useNetwork = n => { D = n; };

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
  /* ---- the student's desk ---------------------------------------------------
     English only, by the product owner's instruction: the FCL module does not
     follow the groupage desk's EN/ES toggle. */
  const EQUIP = { c40: "40' container", c20: "20' container", taut: "13.6 m tautliner" };
  const DOCS = {
    export: "Export declaration · DUA / SAD",
    cmr: "CMR consignment note",
    invoice: "Commercial invoice",
    packing: "Packing list",
    eur1: "EUR.1 · preferential origin certificate",
    statement: "Statement on origin, made out on the invoice",
    import: "Import declaration"
  };

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f = (n, d = 0) => (+n || 0).toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
  const eur = n => "€" + f(n, 2);

  function mount(el, opts) {
    opts = opts || {};
    const B = root.CF_BACKEND;
    const KEY = "cf2-fclop";
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(op)); } catch (e) {} };

    let op = read() || { from: "vlc", to: "rad", equip: "c40", eur: 12, ame: 0, kg: 10800, student: "", team: "", email: "", pin: "" };
    /* a centre that no longer exists would break every later lookup */
    if (!centre(op.from)) op.from = "vlc";
    if (!centre(op.to) || op.to === op.from) op.to = op.from === "rad" ? "bcn" : "rad";

    const cfg = Object.assign(cfgOf(), opts.tariff || {});
    let msg = "";

    const options = sel => D.countries.map(k => {
      const list = D.centres.filter(c => c.cc === k.cc);
      return `<optgroup label="${esc(k.name)}">` + list.map(c =>
        `<option value="${c.id}"${c.id === sel ? " selected" : ""}>${esc(c.city)}${c.role === "hub" ? " · hub" : c.role === "hub-corr" ? " · partner hub" : ""}</option>`).join("") + `</optgroup>`;
    }).join("");

    const legName = l => {
      if (l.kind === "collect") return "Collection";
      if (l.kind === "deliver") return "Delivery";
      if (l.kind === "drayage") return "Drayage";
      return l.mode === "sea" ? "Sea freight" : "Trunk haulage";
    };

    /* The "how" column is the point of the whole table: a figure with no arithmetic
       behind it teaches nothing. */
    const how = r => {
      const h = r.how || {};
      if (h.km != null) return h.applied === "min"
        ? `minimum ${eur(h.min)} · ${f(h.km)} km × ${eur(h.perKm)} = ${eur(h.km * h.perKm)}`
        : `${f(h.km)} km × ${eur(h.perKm)}`;
      if (h.nm != null) return `${f(h.nm)} nautical miles · one unit`;
      if (h.each != null) return `${eur(h.each)} × ${h.times} sea leg${h.times > 1 ? "s" : ""}`;
      if (h.pct != null) return `${f(h.pct, 1)}% of ${eur(h.base)} of road haulage`;
      if (h.cc) return `flat fee · ${esc(h.cc)}`;
      return "flat fee";
    };

    function render() {
      const A = centre(op.from), Z = centre(op.to);
      const q = price(op, cfg), cap = capacity(op, cfg);
      const cus = customs(A.cc, Z.cc);

      const bars = [
        { k: "spots", t: "Floor spots", u: f(cap.checks[0].used), m: f(cap.checks[0].max) + " pallets", r: cap.checks[0].ratio },
        { k: "ldm", t: "Loading metres", u: f(cap.checks[1].used, 1), m: f(cap.checks[1].max, 2) + " m", r: cap.checks[1].ratio },
        { k: "weight", t: "Gross weight", u: f(cap.checks[2].used), m: f(cap.checks[2].max) + " kg", r: cap.checks[2].ratio }
      ].map(b => `<div class="fc-bar${b.r > 1 ? " over" : ""}"><span>${esc(b.t)}</span><b>${b.u} <i>of ${b.m}</i></b>
        <u><s style="width:${Math.min(100, b.r * 100).toFixed(1)}%"></s></u></div>`).join("");

      const route = q.ok ? q.legs.map(l => `<li class="fc-leg ${l.mode}">
        <span class="fc-legk">${esc(legName(l))}</span>
        <b>${esc(l.from)} → ${esc(l.to)}</b>
        <span class="fc-legd">${l.mode === "sea" ? f(l.nm) + " nm" : f(l.km) + " km"}</span></li>`).join("") : "";

      const ROWNAME = {
        thcOrigin: "Terminal handling, origin", thcDest: "Terminal handling, destination",
        clearExport: "Export clearance", clearImport: "Import clearance", fuel: "Fuel surcharge"
      };
      const rows = q.ok ? q.rows.map(r => {
        const name = r.leg ? legName(r.leg) + " · " + r.leg.from + " → " + r.leg.to : (ROWNAME[r.id] || r.id);
        return `<tr><td>${esc(name)}</td><td class="fc-how">${esc(how(r))}</td><td class="fc-amt">${eur(r.amount)}</td></tr>`;
      }).join("") : "";

      el.innerHTML = `<div class="fc">
      <div class="fc-grid">

        <section class="card fc-card">
          <span class="eyebrow">The operation</span>
          <div class="fc-r2">
            <label>From<select data-ff="from">${options(op.from)}</select></label>
            <label>To<select data-ff="to">${options(op.to)}</select></label>
          </div>
          <div class="fc-badges">
            ${q.ok ? `<span class="fc-b">${esc(q.mode === "road-sea" ? "Road + short sea" : q.mode === "sea" ? "Short sea" : "Road")}</span>` : ""}
            <span class="fc-b ${cus.needed ? "warn" : "ok"}">${cus.needed
              ? esc(isEU(A.cc) ? "Leaves the Union · customs applies" : "Crosses a customs border")
              : "Inside the Union · no customs"}</span>
          </div>
          <label>Equipment<select data-ff="equip">${cfg.equip.map(e =>
            `<option value="${e.id}"${e.id === op.equip ? " selected" : ""}>${esc(EQUIP[e.id] || e.id)} · ${e.cap.EUR} euro pallets · ${f(e.payload / 1000, 1)} t</option>`).join("")}</select></label>
          <div class="fc-r3">
            <label>Euro pallets<input data-ff="eur" type="number" min="0" step="1" value="${esc(op.eur)}"></label>
            <label>American pallets<input data-ff="ame" type="number" min="0" step="1" value="${esc(op.ame)}"></label>
            <label>Gross weight, kg<input data-ff="kg" type="number" min="0" step="10" value="${esc(op.kg)}"></label>
          </div>
          <div class="fc-bars">${bars}</div>
          ${cap.fits ? "" : `<p class="fc-note bad">The load does not fit this equipment. ${esc(cap.over.map(o =>
            ({ spots: "too many pallets", ldm: "too many loading metres", weight: "over the payload" })[o.id]).join(" and "))}.</p>`}
        </section>

        <section class="card fc-card">
          <span class="eyebrow">The route</span>
          ${q.ok ? `<ol class="fc-legs">${route}</ol>
            <p class="fc-sum">${f(q.roadKm)} km by road${q.seaNm ? " · " + f(q.seaNm) + " nautical miles by sea" : ""}</p>
            ${A.cc === Z.cc && q.legs.length === 2 ? `<p class="fc-note">Both centres are in the same country, and the unit still routes through ${esc(hubOf(A.cc).city)}. That is what a hub network does.</p>` : ""}`
          : `<p class="fc-note bad">No service joins these two centres, directly or through another hub.</p>`}
        </section>

        ${q.ok ? `<section class="card fc-card fc-wide">
          <span class="eyebrow">How the price is built</span>
          <table class="fc-tab"><thead><tr><th>Item</th><th>How it is worked out</th><th class="fc-amt">Amount</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot>
              <tr><td colspan="2">Supplier cost</td><td class="fc-amt">${eur(q.cost)}</td></tr>
              <tr><td colspan="2">Margin · ${f(q.marginPct, 1)}% of cost</td><td class="fc-amt">${eur(q.margin)}</td></tr>
              <tr class="fc-tot"><td colspan="2">Price to the customer, excl. VAT</td><td class="fc-amt">${eur(q.total)}</td></tr>
            </tfoot></table>
        </section>` : ""}

        <section class="card fc-card fc-wide">
          <span class="eyebrow">Papers this lane needs</span>
          ${cus.needed ? `<ul class="fc-docs">${cus.docs.map(d => `<li><span class="fc-code">${esc(d.code)}</span>${
            esc(d.id === "import" && Z.cc === "GB" ? "H1 import declaration" : DOCS[d.id] || d.id)}</li>`).join("")}</ul>
          <p class="fc-note">Draft · to be validated with the customs team.</p>
          <div class="fc-hand">
            <a class="btn primary" href="${esc(D.playCustoms.hub)}" target="_blank" rel="noopener">Process customs with Play Customs →</a>
            <a class="btn ghost sm" href="${esc(D.playCustoms.export)}" target="_blank" rel="noopener">Export side · DUA / SAD</a>
            <a class="btn ghost sm" href="${esc(D.playCustoms.import)}" target="_blank" rel="noopener">Import side · H1</a>
          </div>`
          : `<p class="fc-note ok">Both centres are inside the Union. Goods move freely: no declaration, no clearance fee, and nothing to hand over at a border.</p>`}
        </section>

        ${q.ok ? `<section class="card fc-card fc-wide fc-send">
          <span class="eyebrow">Send this operation to your trainer</span>
          <div class="fc-r4">
            <label>Your name<input data-ff="student" value="${esc(op.student)}"></label>
            <label>Team<input data-ff="team" value="${esc(op.team)}"></label>
            <label>Email<input data-ff="email" type="email" value="${esc(op.email)}"></label>
            <label>PVL PIN<input data-ff="pin" inputmode="numeric" maxlength="8" value="${esc(op.pin)}" placeholder="••••"></label>
          </div>
          <div class="fc-hand"><button type="button" class="btn primary" data-fa="send">Send this operation →</button>
            <span class="small" id="fc-msg">${esc(msg)}</span></div>
        </section>` : ""}

      </div></div>`;
    }

    let redraw = null;
    el.addEventListener("change", e => {
      const f = e.target.closest("[data-ff]"); if (!f) return;
      clearTimeout(redraw);
      const k = f.dataset.ff;
      op[k] = ["eur", "ame", "kg"].includes(k) ? Math.max(0, Math.round(num(f.value))) : f.value;
      /* the same centre at both ends has no journey to price */
      if ((k === "from" || k === "to") && op.from === op.to) {
        const other = k === "from" ? "to" : "from";
        op[other] = D.centres.find(c => c.id !== op[k]).id;
      }
      msg = ""; save(); render();
    });
    /* Typing a weight used to be impossible: every keystroke redrew the desk, and the
       focus was then looked for inside the old input instead of the desk, so it was
       never restored and only the spinner arrows worked. The redraw now waits until
       typing stops, and the caret goes back where it was rather than to the end. */
    el.addEventListener("input", e => {
      const f = e.target.closest("[data-ff]"); if (!f || f.tagName === "SELECT") return;
      const k = f.dataset.ff;
      if (!["eur", "ame", "kg"].includes(k)) { op[k] = f.value; save(); return; }
      op[k] = Math.max(0, Math.round(num(f.value)));
      save();
      const caret = f.selectionStart;
      clearTimeout(redraw);
      redraw = setTimeout(() => {
        render();
        const again = el.querySelector(`[data-ff="${k}"]`);
        if (!again) return;
        again.focus();
        try { again.setSelectionRange(caret, caret); } catch (err) { /* number inputs may refuse */ }
      }, 450);
    });

    el.addEventListener("click", async e => {
      if (!e.target.closest('[data-fa="send"]')) return;
      const out = el.querySelector("#fc-msg");
      const miss = [];
      if (!op.student.trim()) miss.push("your name");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(op.email || "")) miss.push("a valid email");
      if (!String(op.pin).trim()) miss.push("your PVL PIN");
      if (miss.length) { out.textContent = "Still missing: " + miss.join(", ") + "."; out.className = "small badc"; return; }

      const q = price(op, cfg), A = centre(op.from), Z = centre(op.to);
      out.textContent = "Sending…"; out.className = "small";
      try {
        const res = await B.submit("fcl", {
          pin: op.pin, student: op.student, team: op.team, email: op.email,
          origin: A.city, originCc: A.cc, destination: Z.city, destinationCc: Z.cc,
          equip: op.equip, euroPallets: op.eur, americanPallets: op.ame, grossKg: op.kg,
          mode: q.mode, roadKm: q.roadKm, seaNm: q.seaNm,
          legs: q.legs.map(l => `${l.from}>${l.to} ${l.mode === "sea" ? l.nm + "nm" : l.km + "km"}`).join(" | "),
          cost: +q.cost.toFixed(2), marginPct: q.marginPct, margin: +q.margin.toFixed(2), total: +q.total.toFixed(2),
          customs: q.customs.needed ? q.customs.docs.map(d => d.code).join(", ") : ""
        });
        msg = "Saved as " + res.ref + "."; out.textContent = msg; out.className = "small okc";
      } catch (err) {
        out.textContent = err.message === "no-backend"
          ? "This course has no database connected yet, so nothing was saved."
          : "Could not save: " + err.message;
        out.className = "small badc";
      }
    });

    render();
    return { render };
  }

  root.CF_FCL = { centre, country, hubOf, isEU, trunk, legs, capacity, customs, price, cfg: cfgOf, useNetwork, mount };
})(typeof window !== "undefined" ? window : this);
