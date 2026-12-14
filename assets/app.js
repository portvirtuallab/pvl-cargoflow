/* PVL CargoFlow · application (vanilla JS, no build step). */
(() => {
"use strict";
const D = window.CF_DATA, I = window.CF_I18N;

/* ================= storage & i18n ================= */
const sget = (k, d) => { try { const v = localStorage.getItem("cf2-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const sset = (k, v) => { try { localStorage.setItem("cf2-" + k, JSON.stringify(v)); } catch (e) {} };
/* English only, by the product owner's instruction. The dictionary machinery stays
   because every screen reads through it; there is simply one language in it now. */
const lang = "en";
const pick = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const t = (k, v) => {
  let s = pick(I[lang], k); if (s == null) s = pick(I.en, k); if (s == null) return k;
  if (v && typeof s === "string") for (const x in v) s = s.split("{" + x + "}").join(v[x]);
  return s;
};
const loc = () => "en-GB";
const fmt = (n, d = 0) => (+n || 0).toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const $ = id => document.getElementById(id);
const hm = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`; };
const dt = d => d.toLocaleString(loc(), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const dOnly = d => d.toLocaleDateString(loc(), { day: "numeric", month: "long", year: "numeric" });
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const tomorrow8 = () => { const d = addDays(new Date(), 1); d.setHours(8, 0, 0, 0); return d; };

/* ================= model ================= */
const PAL = { EUR: { area: 0.96, label: "EUR" }, IND: { area: 1.2, label: "ISO" } };
const COLS = ["--s1", "--s2", "--s3", "--s4", "--s5", "--s6"];
const BANDS = [500, 1000, 2500, 5000, Infinity], MIN_CHARGE = 45, STOP_COST = 35;
const BAND_F = [1, .826, .677, .542, .445];
const rateFor = (km, k = 1) => BAND_F.map(f => Math.round((6.9 + 0.0106 * km) * k * f * 10) / 10);
const DEF_P = { vol: 333, ldm: 1750, km: 1.30, fuel: 12, gvw: 40000 };
const P = Object.assign({}, DEF_P);
const FLEET = D.fleet, fleetBy = id => FLEET.find(f => f.id === id) || FLEET[0];
const TRIP = { speed: 70, loadH: 1, unloadH: 0.75 };

const routes = D.routes.concat(sget("routes", []));
let rIdx = Math.min(Math.max(0, sget("route", 0)), routes.length - 1);
let route, ORIGIN, STOPS, load, offers, seq = 100;
let equipId = sget("equip", "tautliner");
const EQ = () => fleetBy(equipId);

function loadRoute(i) {
  route = routes[i]; rIdx = i;
  ORIGIN = { name: route.origin[0], cc: route.origin[1] || "ES" };
  STOPS = route.stops.map(([name, km, cc], j) => ({ id: "S" + j, name, km: +km, cc: cc || ORIGIN.cc, col: COLS[j % COLS.length],
    rates: (route.rates && route.rates[j] ? route.rates[j] : rateFor(+km, route.rateK || 1)).map(Number) }));
  resetCargo();
}
function mk(c, j, id, names) {
  const last = STOPS.length - 1;
  return { id, cli: (names && names[j]) || `Shipper ${id}`, dest: "S" + Math.min(c.s, last), g: c.g, tipo: c.tipo, n: c.n, h: c.h, kg: c.kg, ap: c.ap };
}
function resetCargo() {
  load = D.cargo.map((c, j) => mk(c, j, j + 1, route.clients));
  offers = D.offers.map((c, j) => mk(c, j, j + 7, route.offerClients));
  payer = {};
}
const stop = id => STOPS.find(s => s.id === id), stopIdx = id => STOPS.findIndex(s => s.id === id);
const goods = g => (t("goods")[g] || ["Goods", "Packages"]);

function measure(p, eq = EQ()) {
  const pal = PAL[p.tipo];
  const canStack = !!p.ap && 2 * p.h <= eq.H + 1e-9;
  const slots = canStack ? Math.ceil(p.n / 2) : p.n;
  const ldm = slots * pal.area / 2.4;
  const floor = slots * eq.L / eq.cap[p.tipo];
  const m3 = p.n * pal.area * p.h;
  const gross = p.n * p.kg, volKg = m3 * P.vol, ldmKg = ldm * P.ldm;
  const chg = Math.max(gross, volKg, ldmKg);
  const base = chg === gross ? "peso" : (chg === volKg ? "vol" : "ldm");
  return { slots, ldm, floor, m3, gross, volKg, ldmKg, chg, base, stacked: canStack && p.n > 1, stackRefused: !!p.ap && !canStack };
}
function priceFor(chg, s) {
  const b = BANDS.findIndex(x => chg <= x), rate = +s.rates[b] || 0;
  const net = Math.max(MIN_CHARGE, Math.ceil(chg / 100 - 1e-9) * rate);
  return { band: b, rate, net, fuel: net * P.fuel / 100, total: net * (1 + P.fuel / 100) };
}
function calc(p, eq) { const m = measure(p, eq); return Object.assign(m, priceFor(m.chg, stop(p.dest))); }
function maxPallets(eqId, tipo, h, stack, kg) {
  const eq = fleetBy(eqId), layers = stack && 2 * h <= eq.H + 1e-9 ? 2 : 1, pos = eq.cap[tipo];
  const byW = Math.floor(eq.payload / kg);
  return { n: Math.min(pos * layers, byW), pos, layers, byW };
}
function plan(eq = EQ()) {
  let x = 0, M = 0, W = 0;
  const items = load.map(p => { const c = calc(p, eq); const it = { p, c, x0: x, x1: x + c.floor }; x += c.floor; M += c.gross * (it.x0 + c.floor / 2); W += c.gross; return it; });
  const span = eq.b - eq.a, Rb = W ? (M - W * eq.a) / span : 0, Ra = W - Rb;
  let axles, gvwLim, driveV;
  if (eq.semi) {
    const king = eq.tare.a + Ra;
    const steer = eq.tare.steer + 0.2 * king, drive = eq.tare.drive + 0.8 * king, grp = eq.tare.b + Rb;
    axles = [{ k: "steer", v: steer, lim: eq.lim.steer }, { k: "drive", v: drive, lim: eq.lim.drive }, { k: "grp", v: grp, lim: eq.lim.b }];
    gvwLim = P.gvw; driveV = drive;
  } else {
    const fr = eq.tare.a + Ra, rr = eq.tare.b + Rb;
    axles = [{ k: "rigidFront", v: fr, lim: eq.lim.a }, { k: "rigidRear", v: rr, lim: eq.lim.b }];
    gvwLim = eq.gvw; driveV = rr;
  }
  const gvw = axles.reduce((a, b) => a + b.v, 0);
  const blocked = [];
  items.forEach((a, i) => items.slice(i + 1).forEach(b => { if (stopIdx(a.p.dest) < stopIdx(b.p.dest)) blocked.push([a, b]); }));
  const dests = STOPS.filter(s => load.some(p => p.dest === s.id)).map(s => s.id);
  const farStop = dests.length ? dests.map(stop).reduce((a, b) => (b.km > a.km ? b : a)) : null;
  const far = farStop ? farStop.km : 0;
  const revenue = items.reduce((s, i) => s + i.c.total, 0);
  const cost = far * P.km + Math.max(0, dests.length - 1) * STOP_COST;
  const axOk = W > 0 && axles.every(a => a.v <= a.lim) && gvw <= gvwLim && driveV >= 0.25 * gvw;
  const payloadOk = W <= eq.payload;
  return { eq, items, used: x, W, axles, gvw, gvwLim, driveV, axOk, payloadOk, fits: x <= eq.L + 1e-9 && payloadOk, blocked, far, farStop, dests,
    revenue, cost, margin: revenue - cost, pct: revenue ? 100 * (revenue - cost) / revenue : 0, cg: W ? M / W : 0 };
}
/* Driving-time planner (Reg. 561/2006 simplified): break 45 min after 4.5 h, daily rest 11 h after 9 h driving. */
function tripFor(stopList, dep, speed = TRIP.speed) {
  const ev = [], arrivals = []; let tH = 0, dsb = 0, day = 0, drv = 0, pos = 0;
  const push = (k, d, label) => { if (d <= 1e-9) return; const last = ev[ev.length - 1]; if (k === "drive" && last && last.k === "drive") { last.d += d; } else ev.push({ k, t0: tH, d, label }); tH += d; };
  push("load", TRIP.loadH, ORIGIN.name);
  stopList.forEach((s, i) => {
    let dist = s.km - pos;
    while (dist > 1e-6) {
      const can = Math.min(4.5 - dsb, 9 - day, dist / speed);
      if (can <= 1e-9) { if (day >= 9 - 1e-9) { push("rest", 11); day = 0; dsb = 0; } else { push("brk", 0.75); dsb = 0; } continue; }
      push("drive", can); dist -= can * speed; dsb += can; day += can; drv += can;
    }
    pos = s.km;
    arrivals.push({ s, h: tH });
    ev.push({ k: "arr", t0: tH, d: 0, label: s.name });
    if (i < stopList.length - 1 || true) push("unload", TRIP.unloadH, s.name);
  });
  const lastArr = arrivals.length ? arrivals[arrivals.length - 1].h : 0;
  return { ev, arrivals, drv, toLast: lastArr, end: tH, dep };
}
function invoiceFor(item, who) {
  const s = stop(item.p.dest), c = item.c;
  const custCC = who === "consignee" ? s.cc : ORIGIN.cc, carrierCC = ORIGIN.cc;
  const rc = custCC !== carrierCC, vatRate = rc ? 0 : (D.vat[carrierCC] || 21);
  const base = c.net + c.fuel, vat = base * vatRate / 100;
  return { s, net: c.net, fuel: c.fuel, base, rc, vatRate, vat, total: base + vat, custCC };
}

/* ================= state ================= */
const user = { name: sget("name", ""), team: sget("team", "") };
const progress = sget("progress", {});
const quiz = {};
let unitIdx = 0, simTab = "plan", payer = {}, terms = 30;
let tripDep = sget("dep", null);
const lab = { tipo: "EUR", n: 6, h: 1.6, kg: 250, ap: false };
const fitW = { eq: "cont40", tipo: "IND", h: 1.65, kg: 450, ap: false };
const hrsW = { km: 810, speed: 70 };
const cq = { cli: "", dest: "S3", tipo: "EUR", n: 4, h: 1.4, kg: 350, ap: false, g: 1, date: isoDay(addDays(new Date(), 2)) };
let mission = null, answers = {}, lastReport = null;
/* set when the consignments were pushed across from the quote desk, so Load & run
   can say the load is the one the student just sold rather than a sample. */
let fromQuote = false;

/* ================= missions ================= */
const MISSIONS = [
  { id: "order", lvl: 1, type: "load", obj: { blocked: 100 }, g: "gc0" },
  { id: "axle", lvl: 1, type: "load", obj: { blocked: 40, axles: 60 }, g: "gc3" },
  { id: "price", lvl: 2, type: "quiz", obj: { q0: 34, q1: 33, q2: 33 }, g: "gc1" },
  { id: "fit", lvl: 2, type: "quiz", obj: { q0: 34, q1: 33, q2: 33 }, g: "gc2" },
  { id: "fill", lvl: 2, type: "load", obj: { offer: 20, fill: 30, blocked: 25, axles: 25 }, g: "gc0" },
  { id: "eta", lvl: 3, type: "quiz", obj: { q0: 60, q1: 40 }, g: "gc3" },
  { id: "invoice", lvl: 3, type: "quiz", obj: { q0: 50, q1: 50 }, g: "gc1" },
  { id: "margin", lvl: 3, type: "load", obj: { margin: 40, fits: 20, blocked: 20, axles: 20 }, g: "gc2" }
];
const mdef = id => MISSIONS.find(m => m.id === id);
const sample = i => mk(D.cargo[i], i, i + 1, route.clients);
function quizItems(id) {
  const taut = fleetBy("tautliner"), L = t("mis.qLabels");
  const desc = p => `${esc(p.cli)} → ${esc(stop(p.dest).name)} · ${p.n} × ${esc(t(p.tipo === "EUR" ? "sim.eur" : "sim.ind"))} · ${fmt(p.h, 2)} m · ${fmt(p.kg)} kg/${PAL[p.tipo].label} · ${p.ap ? esc(t("sim.fStack")) : "—"}`;
  if (id === "price") return [1, 4, 3].map((i, k) => { const p = sample(i); const c = measure(p, taut).chg; return { label: L[["A", "B", "C"][k]], detail: desc(p), ans: c, tol: Math.max(5, c * 0.01), unit: "kg" }; });
  if (id === "fit") return [
    { label: t("mis.list.fit.o.q0"), ans: maxPallets("cont40", "IND", 1.65, false, 450).n, tol: 0, unit: "" },
    { label: t("mis.list.fit.o.q1"), ans: maxPallets("tautliner", "IND", 1.65, false, 450).n, tol: 0, unit: "" },
    { label: t("mis.list.fit.o.q2"), ans: maxPallets("mega", "EUR", 1.2, true, 300).n, tol: 0, unit: "" }];
  if (id === "eta") { const tr = tripFor(STOPS, null); return [
    { label: t("mis.list.eta.o.q0"), detail: `${esc(ORIGIN.name)} → ${STOPS.map(s => `${esc(s.name)} (${fmt(s.km)} km)`).join(" → ")}`, ans: tr.toLast, tol: 0.25, unit: "h" },
    { label: t("mis.list.eta.o.q1"), ans: tr.drv, tol: 0.15, unit: "h" }]; }
  if (id === "invoice") { const p = sample(0), c = calc(p, taut), it = { p, c }, s = stop(p.dest);
    const det = `${desc(p)}<br>${esc(t("calc.rate"))} ${esc(s.name)}: ${s.rates.map((r, b) => `${["≤500", "≤1000", "≤2500", "≤5000", ">5000"][b]} kg ${fmt(r, 2)} €`).join(" · ")}<br>${esc(t("sim.inv.vat"))}: ${esc(ORIGIN.name)} (${ORIGIN.cc}) ${D.vat[ORIGIN.cc]} % · ${esc(s.name)} (${s.cc})`;
    return [{ label: t("mis.list.invoice.o.q0"), detail: det, ans: invoiceFor(it, "sender").total, tol: 0.05, unit: "€" },
            { label: t("mis.list.invoice.o.q1"), ans: invoiceFor(it, "consignee").total, tol: 0.05, unit: "€" }]; }
  return [];
}
function objectives(m, R) {
  const st = {}; const qi = m.type === "quiz" ? quizItems(m.id) : [];
  for (const k in m.obj) {
    if (k[0] === "q" && /^q\d$/.test(k)) { const q = qi[+k.slice(1)], v = parseFloat(String(answers[k] ?? "").replace(",", ".")); st[k] = !!q && isFinite(v) && Math.abs(v - q.ans) <= q.tol + 1e-9; continue; }
    st[k] = k === "blocked" ? (R.items.length > 0 && R.blocked.length === 0)
      : k === "axles" ? R.axOk
      : k === "offer" ? offers.length < D.offers.length
      : k === "fill" ? (R.used >= 12.4 && R.fits)
      : k === "fits" ? (R.fits && R.gvw <= R.gvwLim)
      : k === "margin" ? (R.fits && R.pct >= 40) : false;
  }
  return st;
}
const scoreOf = (m, st) => Object.keys(m.obj).reduce((a, k) => a + (st[k] ? m.obj[k] : 0), 0);
function startMission(id) {
  Object.assign(P, DEF_P); equipId = "tautliner"; resetCargo(); answers = {}; lastReport = null;
  mission = { id, t0: Date.now() }; go("simulator"); renderAll(); try { scrollTo(0, 0); } catch (e) {}
}
function finishMission() {
  const m = mdef(mission.id), st = objectives(m, plan()), sc = scoreOf(m, st), secs = Math.round((Date.now() - mission.t0) / 1000);
  const best = sget("best", {}); if (!(best[m.id] >= sc)) { best[m.id] = sc; sset("best", best); }
  lastReport = { id: m.id, sc, secs, st, route: routeName(), when: new Date() };
  mission = null; go("missions"); renderAll(); try { scrollTo(0, 0); } catch (e) {}
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const routeName = () => `${ORIGIN.name} → ${STOPS.map(s => s.name).join(" → ")}`;

/* ================= routing ================= */
const MODES = ["home", "academy", "calculator", "fcl", "docs", "simulator", "missions", "erp", "admin"];
/* admin is reachable at #admin but never drawn in the menu: it is the trainer's
   page, and the panel on it is not gated in the browser. */
const NAV = MODES.filter(m => m !== "admin");
const NAVK = { home: "home", academy: "academy", calculator: "calculator", fcl: "fcl", docs: "docs", simulator: "simulator", missions: "missions", erp: "erp", admin: "admin" };
let mode = MODES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
function go(m) { mode = m; if (location.hash.slice(1) !== m) { try { history.replaceState(null, "", "#" + m); } catch (e) { location.hash = m; } } showMode(); }
function showMode() {
  MODES.forEach(m => { $("v-" + m).hidden = m !== mode; });
  document.querySelectorAll("nav.modes a").forEach(a => { if (a.dataset.mode === mode) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (mode === "simulator") drawTrailerIfVisible();
}
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (MODES.includes(h)) { mode = h; showMode(); } });

/* ================= shell ================= */
function renderShell() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach(el => { el.textContent = t(el.dataset.i); });
  document.querySelectorAll("[data-ph]").forEach(el => { el.placeholder = t(el.dataset.ph); el.setAttribute("aria-label", t(el.dataset.ph)); });
  $("u-name").value = sget("name", ""); $("u-team").value = sget("team", ""); $("u-mail").value = sget("mail", ""); $("u-pin").value = sget("pin", ""); sessLabel();
  $("scn").innerHTML = routes.map((r, i) => `<option value="${i}">${esc(r.origin[0])} → ${esc(r.stops[r.stops.length - 1][0])}</option>`).join("");
  $("scn").value = rIdx; $("scn").setAttribute("aria-label", t("route"));
  let n = 0;
  const IC = { home: "M3 10.5 10 4l7 6.5V17h-4.5v-4h-5v4H3z", academy: "M2 7l8-4 8 4-8 4zM5 9v4c0 1.5 2.2 3 5 3s5-1.5 5-3V9", calculator: "M5 2h10v16H5zM7.5 5h5M7.5 9h1M11.5 9h1M7.5 12h1M11.5 12h1M7.5 15h1M11.5 15h1",
    fcl: "M2 5h16v10H2zM6 5v10M10 5v10M14 5v10",
  docs: "M5 2h7l3 3v13H5zM12 2v4h3M8 10h5M8 13h5",
    simulator: "M1 6h11v8H1zM12 9h4l3 3v2h-7zM5 16.5a1.5 1.5 0 1 0 0-.1M15 16.5a1.5 1.5 0 1 0 0-.1", missions: "M10 2l2.4 5 5.6.6-4.2 3.8 1.2 5.6L10 14.2 5 17l1.2-5.6L2 7.6 7.6 7z", erp: "M3 4h14v12H3zM3 8h14M8 8v8", admin: "M10 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM4 17c0-3.3 2.7-6 6-6s6 2.7 6 6" };
  $("nav").innerHTML = NAV.map(m => { const num = m === "home" ? "" : `<span class="sq">${++n}</span>`; return `<a href="#${m}" data-mode="${m}"><svg class="nic" viewBox="0 0 20 20" aria-hidden="true"><path d="${IC[m]}"/></svg>${num}<span>${esc(t("nav." + NAVK[m]))}</span></a>`; }).join("");
}

function sessLabel() {
  const n = sget("name", "").trim(), tm = sget("team", "").trim(), el = $("sess-lbl"); if (!el) return;
  el.textContent = n ? n + (tm ? " · " + tm : "") : t("sess.sign");
  $("sess-av").textContent = n ? n.split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase() : "?";
}
document.addEventListener("click", e => {
  const pop = $("sess-pop"), btn = e.target.closest("#sess-btn");
  if (btn) { pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); if (!pop.hidden) $("u-name").focus(); return; }
  if (pop && !pop.hidden && !e.target.closest("#sess-pop")) { pop.hidden = true; $("sess-btn").setAttribute("aria-expanded", "false"); }
});
addEventListener("scroll", () => document.documentElement.classList.toggle("scrolled", scrollY > 8), { passive: true });
if (/[?&]embed=1/.test(location.search)) document.documentElement.classList.add("embed");

/* ================= home ================= */
function truckArt() {
  return `<svg viewBox="0 0 560 330" role="img" aria-label="Play Haulier truck">
  <circle cx="440" cy="70" r="40" fill="#f9b233" opacity=".9"/>
  <g fill="#ffffff" opacity=".10"><rect x="20" y="120" width="60" height="120" rx="6"/><rect x="90" y="90" width="44" height="150" rx="6"/><rect x="144" y="130" width="70" height="110" rx="6"/></g>
  <rect x="0" y="262" width="560" height="68" fill="#0b2d63" opacity=".55"/>
  <g stroke="#7fd4f5" stroke-width="5" stroke-dasharray="30 22" opacity=".7"><line x1="0" y1="298" x2="560" y2="298"/></g>
  <rect x="40" y="128" width="340" height="122" rx="12" fill="#ffffff"/>
  <g>${[0, 1, 2, 3, 4].map(i => `<rect x="${54 + i * 64}" y="142" width="52" height="44" rx="8" fill="${["#164194", "#009fe3", "#f9b233", "#009fe3", "#164194"][i]}"/>`).join("")}
  ${[0, 1, 2, 3].map(i => `<rect x="${86 + i * 64}" y="194" width="52" height="44" rx="8" fill="${["#f9b233", "#164194", "#009fe3", "#e84e1b"][i]}"/>`).join("")}<rect x="54" y="194" width="26" height="44" rx="8" fill="#dfe7ef"/></g>
  <path d="M392 168 h70 q18 0 26 16 l22 40 v26 h-118 z" fill="#009fe3"/>
  <path d="M410 180 h46 q10 0 15 10 l12 24 h-73 z" fill="#0b2d63" opacity=".55"/>
  <rect x="380" y="236" width="140" height="16" rx="6" fill="#0b2d63"/>
  <rect x="40" y="246" width="340" height="12" rx="5" fill="#0b2d63"/>
  ${[96, 136, 300, 340, 470].map(x => `<circle cx="${x}" cy="262" r="20" fill="#0b2d63"/><circle cx="${x}" cy="262" r="8" fill="#dfe7ef"/>`).join("")}
  </svg>`;
}
function renderHome() {
  const H = t("home");
  $("v-home").innerHTML = `
  <section class="hero on-navy">
    <div class="hero-txt">
      <span class="eyebrow">${esc(H.eyebrow)}</span>
      <h1>${esc(H.title1)} <span class="hl">${esc(H.hl)}</span>${H.title2 === "." ? "." : " " + esc(H.title2)}</h1>
      <p class="lead">${esc(H.lead)}</p>
      <div class="row"><span class="tag amber">${esc(H.tag)}</span></div>
      <div class="ctas"><a class="btn primary" href="#academy">${esc(H.start)} →</a><a class="btn ghost" href="#simulator">${esc(H.open)}</a></div>
    </div>
    <div class="hero-art">${truckArt()}</div>
  </section>
  <section class="section promo">
    <div class="promo-txt"><span class="eyebrow">${esc(t("promo.eyebrow"))}</span><h2>${esc(t("promo.title"))}</h2><p class="lead">${esc(t("promo.lead"))}</p>
      <div class="ctas"><a class="btn primary" href="#calculator">${esc(t("promo.a"))} →</a><a class="btn" href="playhaulier.html">${esc(t("promo.b"))}</a></div></div>
    <ul class="promo-pts">${t("promo.pts").map((x, i) => `<li><span>${["€", "✎", "✉", "⚙"][i]}</span>${esc(x)}</li>`).join("")}</ul>
  </section>
  <section class="section">
    <div class="sec-head"><span class="eyebrow">${esc(H.pathEyebrow)}</span><h2>${esc(H.pathTitle)}</h2></div>
    <div class="path">${H.path.map(([a, b], i) => `<a class="card" href="#${["academy", "calculator", "simulator", "simulator", "simulator"][i]}" style="text-decoration:none;color:inherit"><span class="sq ${i === 0 ? "active" : ""}">0${i + 1}</span><h3>${esc(a)}</h3><p class="small">${esc(b)}</p></a>`).join("")}</div>
  </section>
  <section class="section">
    <div class="sec-head"><span class="eyebrow">${esc(H.insideEyebrow)}</span><h2>${esc(H.insideTitle)}</h2></div>
    <div class="grid3">${H.inside.map(([a, b], i) => `<a class="gcard gc${i % 4}" href="#${["academy", "calculator", "fcl", "docs", "simulator", "missions", "erp"][i]}" style="text-decoration:none"><span class="code">${["ACD", "CAL", "FCL", "DOC", "SIM", "MIS", "ERP"][i]}</span><h3>${esc(a)}</h3><p>${esc(b)}</p></a>`).join("")}</div>
  </section>
  <section class="section card big">
    <div class="figs">${H.figures.map(([a, b]) => `<div class="fig"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>
  </section>
  <section class="section">
    <div class="sec-head"><span class="eyebrow">${esc(H.whoEyebrow)}</span><h2>${esc(H.whoTitle)}</h2></div>
    <div class="grid3">${H.who.map(([a, b], i) => `<div class="card wcard"><span class="sq">0${i + 1}</span><h3>${esc(a)}</h3><p class="small">${esc(b)}</p></div>`).join("")}</div>
  </section>`;
}

/* ================= academy ================= */
function renderAcademy() {
  const U = t("units"), A = t("acad"), done = U.filter((_, i) => progress[i]).length;
  const nav = A.blocks.map((bn, b) => { const list = U.map((u, i) => [u, i]).filter(([u]) => u.b === b); if (!list.length) return "";
    return `<div class="ublock"><h4>${esc(bn)}</h4>${list.map(([u, i]) => `<button type="button" data-unit="${i}" aria-current="${i === unitIdx}"><span class="sq ${progress[i] ? "done" : (i === unitIdx ? "active" : "")}">${progress[i] ? "✓" : i + 1}</span><span>${esc(u.t)}</span></button>`).join("")}</div>`; }).join("");
  const u = U[unitIdx];
  const quizHtml = u.quiz.map((q, qi) => { const k = unitIdx + "-" + qi, ch = quiz[k];
    return `<div class="q"><p>${esc(q[0])}</p><div class="opts">${q[1].map((o, oi) => { const c = ch == null ? "" : (oi === q[2] && ch === q[2] ? "right" : (oi === ch ? "wrong" : "")); return `<button type="button" data-q="${k}" data-o="${oi}" class="${c}">${esc(o)}</button>`; }).join("")}</div>${ch == null ? "" : `<div class="fb ${ch === q[2] ? "" : "no"}"><strong>${esc(ch === q[2] ? A.right : A.wrong)}</strong> ${esc(q[3])}</div>`}</div>`; }).join("");
  $("v-academy").innerHTML = `
  <div class="sec-head"><span class="eyebrow">${esc(A.eyebrow)}</span><h2>${esc(A.title)}</h2><p class="lead">${esc(A.lead)}</p></div>
  <div class="acad">
    <aside class="unitnav card"><div class="small">${esc(t("acad.progress", { d: done, t: U.length }))}</div><div class="progress"><i style="width:${100 * done / U.length}%"></i></div>${nav}</aside>
    <article class="unit" id="unit">
      <header class="unit-head on-navy"><span class="eyebrow">${esc(t("acad.unit", { n: unitIdx + 1 }))} · ${esc(A.blocks[u.b])}</span><h2>${esc(u.t)}</h2><p>${esc(u.lead)}</p></header>
      <div class="card prose">${u.sec.map(([h, body]) => `<section><h3>${esc(h)}</h3>${body}</section>`).join("")}</div>
      <div class="grid2">
        <div class="card flat"><span class="eyebrow">${esc(A.example)}</span><h3 style="margin:6px 0 12px">${esc(u.ex[0])}</h3><ol class="steps">${u.ex[1].map(x => `<li><span>${esc(x)}</span></li>`).join("")}</ol></div>
        ${u.wid ? `<div class="card" id="widget"></div>` : `<div class="card"><span class="eyebrow">${esc(A.check)}</span><div class="quiz" style="margin-top:10px">${quizHtml}</div></div>`}
      </div>
      ${u.wid ? `<div class="card"><span class="eyebrow">${esc(A.check)}</span><div class="quiz" style="margin-top:10px">${quizHtml}</div></div>` : ""}
      <div class="card flat"><span class="eyebrow">${esc(A.erpLink)}</span><div class="erp-links" style="margin-top:10px">${u.erp.map(a => `<button type="button" class="btn sm" data-erp="${a}"><span class="modchip">${esc(t("erp.acts." + a + ".m"))}</span>${esc(t("erp.acts." + a + ".t"))}</button>`).join("")}<a class="btn sm" href="#simulator">${esc(A.tryIt)} →</a></div></div>
      <div class="unit-nav"><button class="btn" type="button" data-unav="-1" ${unitIdx === 0 ? "disabled" : ""}>← ${esc(A.prev)}</button><button class="btn primary" type="button" data-unav="1" ${unitIdx === U.length - 1 ? "disabled" : ""}>${esc(A.next)} →</button></div>
    </article>
  </div>`;
  if (u.wid === "lab") renderLab(); else if (u.wid === "fit") renderFit(); else if (u.wid === "hours") renderHours();
}
function renderLab() {
  $("widget").innerHTML = `<span class="eyebrow">${esc(t("lab.title"))}</span><p class="small" style="margin:6px 0 12px">${esc(t("lab.hint"))}</p>
    <div class="inputs">
      <label>${esc(t("sim.fType"))}<select id="lab-tipo"><option value="EUR" ${lab.tipo === "EUR" ? "selected" : ""}>${esc(t("sim.eur"))}</option><option value="IND" ${lab.tipo === "IND" ? "selected" : ""}>${esc(t("sim.ind"))}</option></select></label>
      <label>${esc(t("sim.fN"))}<input id="lab-n" type="number" min="1" max="33" value="${lab.n}"></label>
      <label>${esc(t("sim.fH"))}<input id="lab-h" type="number" min="0.2" max="2.6" step="0.05" value="${lab.h}"></label>
      <label>${esc(t("sim.fKg"))}<input id="lab-kg" type="number" min="1" max="3000" value="${lab.kg}"></label>
      <label class="check"><input id="lab-ap" type="checkbox" ${lab.ap ? "checked" : ""}> ${esc(t("sim.fStack"))}</label>
    </div><div id="lab-out" style="margin-top:14px;display:flex;flex-direction:column;gap:10px"></div>`;
  renderLabOut();
}
function renderLabOut() {
  const m = measure(lab, fleetBy("tautliner")), max = Math.max(m.gross, m.volKg, m.ldmKg) || 1, B = t("sim.basis");
  const row = (k, v, col) => `<div class="meter ${m.base === k ? "win" : ""}"><span>${esc(B[k])}${m.base === k ? " ◂" : ""}</span><div class="track"><i style="width:${100 * v / max}%;background:var(${col})"></i></div><b>${fmt(v)} kg</b></div>`;
  $("lab-out").innerHTML = row("peso", m.gross, "--green") + row("vol", m.volKg, "--s5") + row("ldm", m.ldmKg, "--warn") +
    `<div class="formula">${lab.n} × ${fmt(lab.kg)} kg = ${fmt(m.gross)} kg
${lab.n} × ${fmt(PAL[lab.tipo].area, 2)} m² × ${fmt(lab.h, 2)} m = ${fmt(m.m3, 2)} m³ × ${P.vol} = ${fmt(m.volKg)} kg
${m.slots} × ${fmt(PAL[lab.tipo].area, 2)} ÷ 2,4 = ${fmt(m.ldm, 2)} LDM × ${fmt(P.ldm)} = ${fmt(m.ldmKg)} kg${m.stacked ? "  (" + t("sim.stacked") + ")" : ""}${m.stackRefused ? "  (" + t("sim.noStack") + ")" : ""}
→ ${fmt(m.chg)} kg (${B[m.base]})</div>`;
}
function renderFit() {
  $("widget").innerHTML = `<span class="eyebrow">${esc(t("fit.title"))}</span><p class="small" style="margin:6px 0 12px">${esc(t("fit.hint"))}</p>
    <div class="inputs">
      <label>${esc(t("equipment"))}<select id="fit-eq">${FLEET.map(f => `<option value="${f.id}" ${fitW.eq === f.id ? "selected" : ""}>${esc(t("fleet." + f.id)[0])}</option>`).join("")}</select></label>
      <label>${esc(t("sim.fType"))}<select id="fit-tipo"><option value="EUR" ${fitW.tipo === "EUR" ? "selected" : ""}>${esc(t("sim.eur"))}</option><option value="IND" ${fitW.tipo === "IND" ? "selected" : ""}>${esc(t("sim.ind"))}</option></select></label>
      <label>${esc(t("sim.fH"))}<input id="fit-h" type="number" min="0.2" max="2.9" step="0.05" value="${fitW.h}"></label>
      <label>${esc(t("sim.fKg"))}<input id="fit-kg" type="number" min="1" max="3000" value="${fitW.kg}"></label>
      <label class="check"><input id="fit-ap" type="checkbox" ${fitW.ap ? "checked" : ""}> ${esc(t("sim.fStack"))}</label>
    </div><div id="fit-out" style="margin-top:14px"></div>`;
  renderFitOut();
}
function renderFitOut() {
  const r = maxPallets(fitW.eq, fitW.tipo, fitW.h, fitW.ap, fitW.kg), eq = fleetBy(fitW.eq);
  $("fit-out").innerHTML = `<div class="bigres">${esc(t("fit.fits", { n: r.n }))}</div><p class="small" style="margin-top:6px">${esc(t("fit.reason", { p: r.pos, l: r.layers, w: fmt(r.byW) }))}</p>
    <p class="small">${esc(t("fleet." + eq.id)[0])}: ${fmt(eq.L, 2)} × ${fmt(eq.W, 2)} × ${fmt(eq.H, 2)} m · ${fmt(eq.payload)} kg</p>`;
}
function renderHours() {
  $("widget").innerHTML = `<span class="eyebrow">${esc(t("hrs.title"))}</span><p class="small" style="margin:6px 0 12px">${esc(t("hrs.hint"))}</p>
    <div class="inputs"><label>${esc(t("hrs.km"))}<input id="hrs-km" type="number" min="10" max="3000" value="${hrsW.km}"></label><label>${esc(t("hrs.speed"))}<input id="hrs-speed" type="number" min="40" max="90" value="${hrsW.speed}"></label></div>
    <div id="hrs-out" style="margin-top:14px"></div>`;
  renderHoursOut();
}
function renderHoursOut() {
  const saved = ORIGIN; const tr = tripFor([{ name: "B", km: hrsW.km }], null, hrsW.speed);
  $("hrs-out").innerHTML = `<div class="bigres">${esc(t("hrs.total"))}: ${hm(tr.toLast)}</div><p class="small" style="margin:4px 0 10px">${esc(t("sim.trip.drv"))}: ${hm(tr.drv)}</p>${timelineHtml(tr)}`;
}
function timelineHtml(tr) {
  const tot = tr.end || 1;
  return `<div class="tl">${tr.ev.filter(e => e.d > 0).map(e => `<i class="k-${e.k}" style="width:${100 * e.d / tot}%" title="${esc(t("sim.trip." + (e.k === "brk" ? "brk" : e.k)))} ${hm(e.d)}"></i>`).join("")}</div>
  <div class="tl-legend">${[["load", "load"], ["drive", "drive"], ["brk", "brk"], ["rest", "rest"], ["unload", "unload"]].map(([k, l]) => `<span><i class="dot k-${k}" style="background:${{ load: "var(--s3)", drive: "var(--cyan)", brk: "var(--amber)", rest: "var(--navy)", unload: "var(--s3)" }[k]}"></i>${esc(t("sim.trip." + l))}</span>`).join("")}</div>`;
}

/* ================= calculator ================= */
function renderCalculator() {
  const C = t("calc"), Q = (window.CF_QUOTE.S[lang] || window.CF_QUOTE.S.en);
  $("v-calculator").innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(Q.reqEyebrow)}</span><h2>${esc(Q.reqTitle)}</h2><p class="lead">${esc(Q.reqLead)}</p></div><div id="qdesk"></div>`;
  window.CF_QUOTE.mount($("qdesk"), {
    lang: () => lang, source: "cargoflow",
    origin: () => ({ name: ORIGIN.name, cc: ORIGIN.cc }),
    stops: () => STOPS.map(s => ({ name: s.name, cc: s.cc, km: s.km })),
    compare: el => renderCompare(el),
    onToSim: (lines, di) => { const st = STOPS[di] || STOPS[STOPS.length - 1];
      lines.forEach(x => load.push({ id: ++seq, cli: x.desc || t("sim.newCli"), dest: st.id, g: 1, tipo: x.type === "IND" ? "IND" : "EUR", n: x.n, h: x.h, kg: x.kg, ap: x.stack }));
      fromQuote = true; refreshAfterCargo(); go("simulator"); }
  });
}
function renderCompare(host) {
  const C = t("calc");
  if (!cq.cli) cq.cli = (route.clients && route.clients[1]) || "Customer";
  if (!STOPS.some(s => s.id === cq.dest)) cq.dest = STOPS[STOPS.length - 1].id;
  host.innerHTML = `
  <p class="lead" style="margin-bottom:18px">${esc(C.lead)}</p>
  <div class="calc">
    <form class="card" id="calcForm" autocomplete="off">
      <label class="full">${esc(C.customer)}<input id="cq-cli" value="${esc(cq.cli)}"></label>
      <label>${esc(C.from)}<input value="${esc(ORIGIN.name)} (${esc(ORIGIN.cc)})" disabled></label>
      <label>${esc(C.to)}<select id="cq-dest">${STOPS.map(s => `<option value="${s.id}" ${s.id === cq.dest ? "selected" : ""}>${esc(s.name)} (${esc(s.cc)}) · ${fmt(s.km)} km</option>`).join("")}</select></label>
      <label class="full">${esc(C.goods)}<select id="cq-g">${t("goods").map((g, i) => `<option value="${i}" ${i === cq.g ? "selected" : ""}>${esc(g[0])}</option>`).join("")}</select></label>
      <label>${esc(t("sim.fType"))}<select id="cq-tipo"><option value="EUR" ${cq.tipo === "EUR" ? "selected" : ""}>${esc(t("sim.eur"))}</option><option value="IND" ${cq.tipo === "IND" ? "selected" : ""}>${esc(t("sim.ind"))}</option></select></label>
      <label>${esc(t("sim.fN"))}<input id="cq-n" type="number" min="1" max="66" value="${cq.n}"></label>
      <label>${esc(t("sim.fH"))}<input id="cq-h" type="number" min="0.2" max="2.6" step="0.05" value="${cq.h}"></label>
      <label>${esc(t("sim.fKg"))}<input id="cq-kg" type="number" min="1" max="3000" value="${cq.kg}"></label>
      <label class="check full"><input id="cq-ap" type="checkbox" ${cq.ap ? "checked" : ""}> ${esc(t("sim.fStack"))}</label>
      <label class="full">${esc(C.loadDate)}<input id="cq-date" type="date" value="${esc(cq.date)}"></label>
    </form>
    <div class="stack" id="calcOut"></div>
  </div>`;
  renderCalcOut();
}
function calcResult() {
  const s = stop(cq.dest), p = { id: 0, cli: cq.cli, dest: cq.dest, g: cq.g, tipo: cq.tipo, n: cq.n, h: cq.h, kg: cq.kg, ap: cq.ap };
  const c = calc(p, fleetBy("tautliner"));
  const ftlNet = Math.max(D.ftl.min, s.km * D.ftl.perKm), ftl = { net: ftlNet, fuel: ftlNet * P.fuel / 100, total: ftlNet * (1 + P.fuel / 100) };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const ld = new Date(cq.date + "T08:00"); const badDate = !(ld >= today) || isNaN(ld);
  const dep = isNaN(ld) ? tomorrow8() : ld;
  const tr = tripFor([s], dep); const eta = new Date(dep.getTime() + tr.toLast * 3600e3);
  const ref = `CF-${isoDay(new Date()).replace(/-/g, "").slice(2)}-${String((cq.n * 37 + cq.kg + stopIdx(cq.dest) * 101) % 10000).padStart(4, "0")}`;
  return { s, p, c, ftl, best: c.total <= ftl.total ? "ltl" : "ftl", badDate, dep, tr, eta, ref, issue: new Date(), valid: addDays(new Date(), 15) };
}
/* Full loads. The desk is English only, by the product owner's instruction, so its
   heading is not run through the EN/ES dictionary the rest of the lab uses. */
function renderDocs() {
  const el = $("v-docs"); if (!el || !window.CF_CMR) return;
  el.innerHTML = '<div class="sec-head"><span class="eyebrow">Documents</span>' +
    '<h2>Read the consignment note, then issue the right document</h2>' +
    '<p class="lead">A DeCA is not a CMR turned into something else. One is Spain\'s domestic control document, the other the international consignment note, and the route decides which you need. Drop a note and see what it does and does not give you.</p></div>' +
    '<div id="docsdesk"></div>';
  window.CF_CMR.mount($("docsdesk"), {});
}

function renderFcl() {
  const el = $("v-fcl"); if (!el || !window.CF_FCL) return;
  el.innerHTML = '<div class="sec-head"><span class="eyebrow">Full loads</span>' +
    '<h2>Quote a unit, centre to centre</h2>' +
    '<p class="lead">A whole container or trailer moving between two Play Haulier centres. ' +
    'Pick the two ends and the load: the route is built through the network, the price is ' +
    'opened up line by line, and the papers follow from the two countries.</p></div>' +
    '<div id="fcldesk"></div>';
  window.CF_FCL.mount($("fcldesk"), {});
}

function renderCalcOut() {
  const C = t("calc"), r = calcResult(), B = t("sim.basis"), c = r.c;
  const opt = (k, title, o, extra) => `<div class="offer-opt ${r.best === k ? "win" : ""}"><div class="row" style="justify-content:space-between"><h3>${esc(title)}</h3>${r.best === k ? `<span class="tag amber">${esc(C.rec)}</span>` : ""}</div><div class="price">${fmt(o.total, 2)} €</div>
    <dl class="kv"><dt>${esc(C.netFreight)}</dt><dd>${fmt(o.net, 2)} €</dd><dt>${esc(C.fuel)} ${fmt(P.fuel, 1)} %</dt><dd>${fmt(o.fuel, 2)} €</dd>${extra}</dl></div>`;
  const ltlExtra = `<dt>${esc(C.chg)}</dt><dd>${fmt(c.chg)} kg <span class="chip ${c.base}">${esc(B[c.base])}</span></dd><dt>${esc(C.band)} · ${esc(C.rate)}</dt><dd>${["≤500", "≤1000", "≤2500", "≤5000", ">5000"][c.band]} kg · ${fmt(c.rate, 2)} €/100 kg</dd>`;
  const ftlExtra = `<dt>${fmt(r.s.km)} km × ${fmt(D.ftl.perKm, 2)} €</dt><dd>min. ${fmt(D.ftl.min)} €</dd>`;
  const diff = Math.abs(r.ftl.total - c.total);
  $("calcOut").innerHTML = `
    ${r.badDate ? `<div class="warnbox">${esc(C.dateWarn)}</div>` : ""}
    <div class="offerpair">${opt("ltl", C.ltl, c, ltlExtra)}${opt("ftl", C.ftl, r.ftl, ftlExtra)}</div>
    <p class="small">${esc(t("calc.cheaper", { m: r.best === "ltl" ? C.ltl : C.ftl, d: fmt(diff, 2) }))}</p>
    <div class="card">
      <div class="row" style="justify-content:space-between"><div><span class="eyebrow">${esc(C.quote)}</span><h3 style="margin-top:4px">${esc(r.ref)}</h3></div><span class="badge info">${esc(t("sample"))}</span></div>
      <dl class="kv" style="margin-top:12px">
        <dt>${esc(C.issue)}</dt><dd>${dOnly(r.issue)}</dd><dt>${esc(C.validity)}</dt><dd>${dOnly(r.valid)}</dd>
        <dt>${esc(C.loadDate)}</dt><dd>${dt(r.dep)}</dd><dt>${esc(C.tt)}</dt><dd>${hm(r.tr.toLast - TRIP.loadH)}</dd><dt>${esc(C.eta)}</dt><dd>${dt(r.eta)}</dd>
      </dl>
      <div class="row" style="margin-top:14px"><button class="btn sm" type="button" data-copy="quoteTxt">${esc(t("copy"))}</button><button class="btn sm primary" type="button" id="addCalc">${esc(C.addSim)}</button><span class="small" id="calcMsg" aria-live="polite"></span></div>
      <pre class="sheet" id="quoteTxt">${esc(quoteText(r))}</pre>
    </div>`;
}
function quoteText(r) {
  const C = t("calc"), c = r.c, best = r.best === "ltl" ? c : r.ftl;
  return [`${D.company.toUpperCase()} · ${C.quote.toUpperCase()} ${r.ref}`, `${C.issue}: ${dOnly(r.issue)} · ${C.validity}: ${dOnly(r.valid)}`, "",
    `${C.customer}: ${cq.cli}`, `${C.from}: ${ORIGIN.name} (${ORIGIN.cc}) → ${C.to}: ${r.s.name} (${r.s.cc}) · ${fmt(r.s.km)} km`,
    `${C.goods}: ${goods(cq.g)[0]} · ${cq.n} × ${PAL[cq.tipo].label} · ${fmt(cq.h, 2)} m · ${fmt(cq.n * cq.kg)} kg · ${fmt(c.m3, 2)} m³ · ${fmt(c.ldm, 2)} LDM`, "",
    `${C.ltl}: ${C.chg} ${fmt(c.chg)} kg · ${fmt(c.rate, 2)} €/100 kg · ${C.netFreight} ${fmt(c.net, 2)} € + ${C.fuel} ${fmt(c.fuel, 2)} € = ${fmt(c.total, 2)} €`,
    `${C.ftl}: ${fmt(r.ftl.net, 2)} € + ${C.fuel} ${fmt(r.ftl.fuel, 2)} € = ${fmt(r.ftl.total, 2)} €`,
    `${C.rec}: ${r.best === "ltl" ? C.ltl : C.ftl} · ${fmt(best.total, 2)} € (${C.total.toLowerCase()})`, "",
    `${C.loadDate}: ${dt(r.dep)} · ${C.tt}: ${hm(r.tr.toLast - TRIP.loadH)} · ${C.eta}: ${dt(r.eta)}`, "",
    t("calc.conditions", { v: P.vol, l: fmt(P.ldm) })].join("\n");
}

/* ================= simulator ================= */
function renderSim() {
  const v = $("v-simulator"), S = t("sim");
  const m = mission ? mdef(mission.id) : null, isQuiz = m && m.type === "quiz";
  v.innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(S.eyebrow)}</span><h2>${esc(S.title)}</h2></div>
    <div id="mbar"></div>
    ${isQuiz ? `<div id="qpanel"></div>` : `
    <div class="sim">
      <div class="stack">
        <div class="card"><h3>${esc(S.h1)}</h3><p class="small" style="margin:4px 0 12px">${esc(S.h1hint)}</p>
          <div class="tbl-wrap"><table class="cargo"><thead><tr><th></th><th>#</th><th>${esc(S.thClient)}</th><th class="num">${esc(S.thPal)}</th><th class="num">${esc(S.thGross)}</th><th class="num">m³</th><th class="num">LDM</th><th class="num">${esc(S.thChg)}</th><th>${esc(S.thRule)}</th><th class="num">${esc(S.thPrice)}</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>
          <form class="add" id="addForm" autocomplete="off">
            <label>${esc(S.fDest)}<select id="f-dest">${STOPS.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></label>
            <label>${esc(S.fGoods)}<select id="f-g">${t("goods").map((g, i) => `<option value="${i}">${esc(g[0])}</option>`).join("")}</select></label>
            <label>${esc(S.fType)}<select id="f-tipo"><option value="EUR">${esc(S.eur)}</option><option value="IND">${esc(S.ind)}</option></select></label>
            <label>${esc(S.fN)}<input id="f-n" type="number" min="1" max="33" value="2" required></label>
            <label>${esc(S.fM3)}<input id="f-m3" type="number" min="0.1" max="90" step="0.1" value="2.3" required></label>
            <label>${esc(S.fKg)}<input id="f-kg" type="number" min="1" max="26000" step="10" value="800" required></label>
            <label class="check"><input id="f-ap" type="checkbox"> ${esc(S.fStack)}</label>
            <div style="display:flex;align-items:flex-end"><button class="btn primary" type="submit">${esc(S.fAdd)}</button></div>
          </form></div>
        <div class="card"><h3>${esc(S.h2)}</h3><p class="small" style="margin:4px 0 12px">${esc(S.h2hint)}</p><div class="offers" id="offers"></div></div>
        <div class="card"><h3>${esc(S.hParams)}</h3>
          <div class="params" style="margin-top:12px">
            <label>${esc(S.pVol)}<input id="p-vol" type="number" min="100" max="500" value="${P.vol}"></label>
            <label>${esc(S.pLdm)}<input id="p-ldm" type="number" min="1000" max="2500" step="10" value="${P.ldm}"></label>
            <label>${esc(S.pKm)}<input id="p-km" type="number" min="0.5" max="3" step="0.05" value="${P.km}"></label>
            <label>${esc(S.pFuel)}<input id="p-fuel" type="number" min="0" max="40" step="0.5" value="${P.fuel}"></label>
            <label>${esc(S.pGvw)}<select id="p-gvw"><option value="40000" ${P.gvw === 40000 ? "selected" : ""}>40 t</option><option value="44000" ${P.gvw === 44000 ? "selected" : ""}>44 t</option></select></label>
          </div>
          <details class="rates"><summary>${esc(S.ratesSum)}</summary><p class="small" style="margin-top:8px">${esc(S.ratesHint)}</p>
            <div class="tbl-wrap"><table><thead><tr><th>${esc(S.rStop)}</th><th class="num">km</th><th class="num">≤500</th><th class="num">≤1000</th><th class="num">≤2500</th><th class="num">≤5000</th><th class="num">&gt;5000</th></tr></thead><tbody id="rates"></tbody></table></div></details>
        </div>
      </div>
      <div class="stack">
        <div class="card">
          <div class="tabs" role="tablist">${Object.keys(S.tabs).map(k => `<button type="button" role="tab" data-tab="${k}" aria-selected="${simTab === k}">${esc(S.tabs[k])}</button>`).join("")}</div>
          <div id="tabCtl"></div><div id="tabOut"></div>
        </div>
      </div>
    </div>`}`;
  renderMbar();
  if (isQuiz) renderQpanel(); else { renderRates(); renderSimDyn(); }
}
function renderMbar() {
  const S = t("sim"), el = $("mbar"); if (!el) return;
  if (!mission) {
    /* Free practice told the student nothing about why they were here. The trailer
       already knows: it fits or it does not, the axles are legal or they are not, the
       trip pays or it does not. Those three answers are the point of this screen, so
       they go at the top instead of being buried three tabs down. */
    const R = plan(), V = S.verdict, empty = !load.length;
    const worst = R.axles.reduce((w, a) => (!w || a.v / a.lim > w.v / w.lim ? a : w), null);
    const t1 = (s, n) => String(s).split("{n}").join(n);
    const card = (q, ok, head, detail) =>
      `<div class="vb-c ${empty ? "na" : ok ? "ok" : "no"}"><span class="vb-q">${esc(q)}</span>
        <strong>${esc(empty ? V.na : head)}</strong><span class="vb-d">${empty ? "" : esc(detail)}</span></div>`;
    el.innerHTML = `<div class="freebar vb">
      <div class="vb-head"><span class="eyebrow">${esc(V.eyebrow)}</span>
        <p class="small">${esc(fromQuote ? V.fromQuote : V.lead)}</p></div>
      <div class="vb-row">
        ${card(V.fitQ, R.fits, R.fits ? V.fitOk : V.fitNo,
          `${fmt(R.used, 2)} / ${fmt(R.eq.L, 2)} m · ${fmt(R.W)} / ${fmt(R.eq.payload)} kg`)}
        ${card(V.axleQ, R.axOk, R.axOk ? V.axleOk : V.axleNo,
          worst ? `${S[worst.k] || worst.k} ${fmt(worst.v / 1000, 2)} / ${fmt(worst.lim / 1000, 2)} t · ${S.gvw} ${fmt(R.gvw / 1000, 2)} / ${fmt(R.gvwLim / 1000, 2)} t` : "")}
        ${card(V.payQ, R.margin > 0, R.margin > 0 ? V.payOk : V.payNo,
          `${fmt(R.margin, 2)} € · ${fmt(R.pct, 1)} %`)}
      </div>
      ${!empty && R.blocked.length ? `<p class="vb-warn">${esc(t1(V.blocked, R.blocked.length))}</p>` : ""}
      ${empty ? `<p class="vb-warn">${esc(V.empty)} <a href="#calculator">${esc(V.goQuote)}</a></p>` : ""}
      <div class="routebar" style="margin-top:12px"><span class="stop">${esc(ORIGIN.name)}</span>${STOPS.map((s, i) => `<span class="arrow">→</span><span class="stop"><i class="dot" style="background:var(${s.col})"></i>${i + 1} · ${esc(s.name)}</span>`).join("")}</div>
      <div class="row" style="margin-top:12px"><label>${esc(t("equipment"))}<select id="eq-sel">${FLEET.map(f => `<option value="${f.id}" ${equipId === f.id ? "selected" : ""}>${esc(t("fleet." + f.id)[0])}</option>`).join("")}</select></label><button class="btn" type="button" id="resetBtn">${esc(S.reset)}</button></div></div>`;
    return;
  }
  const m = mdef(mission.id), M = t("mis.list." + m.id), st = objectives(m, plan()), sc = scoreOf(m, st);
  el.innerHTML = `<div class="mbar on-navy"><div><span class="eyebrow">${esc(t("nav.missions"))} · ${esc(t("mis.lvl." + m.lvl))} · ${esc(routeName())}</span><h3 style="margin-top:4px">${esc(M.t)}</h3><p style="color:rgba(255,255,255,.85);font-size:14px;margin-top:4px;max-width:80ch">${esc(M.d)}</p>
    <ul class="objs">${Object.keys(m.obj).map(k => `<li class="${st[k] ? "ok" : ""}"><i></i>${esc(M.o[k])} <span style="opacity:.7">(${m.obj[k]})</span></li>`).join("")}</ul></div>
    <div class="acts"><div class="score">${sc}<small>${esc(t("mis.points"))} · <span id="clock">${mmss(Math.round((Date.now() - mission.t0) / 1000))}</span></small></div>
    <button class="btn ghost sm" type="button" id="mRestart">${esc(t("mis.restart"))}</button><button class="btn ghost sm" type="button" id="mQuit">${esc(t("mis.quit"))}</button><button class="btn amber" type="button" id="mFinish">${esc(t("mis.finish"))}</button></div></div>`;
}
function renderQpanel() {
  const items = quizItems(mission.id);
  $("qpanel").innerHTML = `<div class="card qpanel">${mission.id === "price" ? `<div class="formula">${esc(t("sim.pVol"))}: ${P.vol} · ${esc(t("sim.pLdm"))}: ${fmt(P.ldm)} · EUR 0,96 m² · ISO 1,2 m² · LDM = m² ÷ 2,4 · ${esc(t("sim.fStack"))}: 2 × h ≤ 2,65 m</div>` : ""}
  ${items.map((q, i) => { const k = "q" + i, has = answers[k] != null && answers[k] !== "";
    return `<div class="qa"><div><strong>${esc(q.label)}</strong>${q.detail ? `<div class="small" style="margin-top:4px">${q.detail}</div>` : ""}</div>
    <label>${esc(t("mis.ask"))}${q.unit ? ` (${esc(q.unit)})` : ""}<input id="qa-${i}" data-qa="${k}" inputmode="decimal" value="${has ? esc(answers[k]) : ""}"></label>
    <div class="small" id="qv-${i}">${has ? verdict(q, answers[k]) : ""}</div></div>`; }).join("")}</div>`;
}
function verdict(q, v) { const x = parseFloat(String(v).replace(",", ".")); const ok = isFinite(x) && Math.abs(x - q.ans) <= q.tol + 1e-9; return `<span class="badge ${ok ? "ok" : "warn"}">${esc(ok ? t("mis.ok") : t("mis.no"))}</span>`; }
function renderRates() {
  const el = $("rates"); if (!el) return;
  el.innerHTML = STOPS.map((s, i) => `<tr><td><input id="r-name-${i}" data-ri="${i}" data-rk="name" value="${esc(s.name)}" aria-label="${esc(t("sim.rStop"))} ${i + 1}"></td><td><input id="r-km-${i}" type="number" min="1" data-ri="${i}" data-rk="km" value="${s.km}" aria-label="km"></td>${s.rates.map((r, b) => `<td><input id="r-${i}-${b}" type="number" min="0" step="0.1" data-ri="${i}" data-rb="${b}" value="${r}" aria-label="€/100 kg"></td>`).join("")}</tr>`).join("");
}
/* What a multi-drop load actually asks of the student: not only does it fit, but what
   comes off where. One stop and the answer is the whole trailer, which is the point. */
function dropTable(R, S) {
  if (!R.items.length) return "";
  const rows = R.dests.map(id => {
    const s = stop(id), mine = R.items.filter(it => it.p.dest === id);
    return { s, n: mine.reduce((a, it) => a + it.p.n, 0),
      kg: mine.reduce((a, it) => a + it.c.gross, 0),
      m3: mine.reduce((a, it) => a + it.c.m3, 0),
      ldm: mine.reduce((a, it) => a + it.c.ldm, 0) };
  });
  const one = rows.length < 2;
  return `<h3 style="margin-top:22px">${esc(S.dropT)}</h3>
    <p class="small" style="margin:4px 0 8px">${esc(one ? S.dropOne : S.dropHint)}</p>
    <div class="tbl-wrap"><table><thead><tr>${S.dropCols.map((h, i) =>
      `<th${i ? ' class="num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>
      ${rows.map(r => `<tr><td><i class="dot" style="background:var(${r.s.col})"></i> ${esc(r.s.name)}</td>
        <td class="num">${fmt(r.n)}</td><td class="num">${fmt(r.kg)}</td>
        <td class="num">${fmt(r.m3, 1)}</td><td class="num">${fmt(r.ldm, 2)}</td></tr>`).join("")}
      ${one ? "" : `<tr style="font-weight:700"><td>${esc(S.dropAll)}</td>
        <td class="num">${fmt(rows.reduce((a, r) => a + r.n, 0))}</td>
        <td class="num">${fmt(rows.reduce((a, r) => a + r.kg, 0))}</td>
        <td class="num">${fmt(rows.reduce((a, r) => a + r.m3, 0), 1)}</td>
        <td class="num">${fmt(rows.reduce((a, r) => a + r.ldm, 0), 2)}</td></tr>`}
    </tbody></table></div>`;
}
function renderSimDyn() {
  if (!$("tb")) return;
  const R = plan(), S = t("sim"), B = S.basis;
  $("tb").innerHTML = R.items.map((it, i) => { const p = it.p, c = it.c, s = stop(p.dest);
    return `<tr draggable="true" data-row="${p.id}"><td class="grip" aria-hidden="true">⋮⋮</td><td class="num">${i + 1}</td>
    <td><div class="client">${esc(p.cli)}</div><div class="dest small"><i class="dot" style="background:var(${s.col})"></i>${esc(s.name)} · ${p.n} ${PAL[p.tipo].label} ${fmt(p.h, 2)} m${c.stacked ? " · " + esc(S.stacked) : ""}${c.stackRefused ? " · " + esc(S.noStack) : ""}</div></td>
    <td class="num">${p.n}</td><td class="num">${fmt(c.gross)}</td><td class="num">${fmt(c.m3, 1)}</td><td class="num">${fmt(c.ldm, 2)}</td><td class="num">${fmt(c.chg)}</td><td><span class="chip ${c.base}">${esc(B[c.base])}</span></td><td class="num">${fmt(c.total, 2)}</td>
    <td><div class="actions"><button type="button" class="btn icon-btn" data-up="${p.id}" aria-label="▲ ${esc(p.cli)}" ${i === 0 ? "disabled" : ""}>▲</button><button type="button" class="btn icon-btn" data-dn="${p.id}" aria-label="▼ ${esc(p.cli)}" ${i === R.items.length - 1 ? "disabled" : ""}>▼</button><button type="button" class="btn icon-btn" data-rm="${p.id}" aria-label="✕ ${esc(p.cli)}">✕</button></div></td></tr>`; }).join("")
    || `<tr><td colspan="11" class="small">${esc(S.empty)}</td></tr>`;
  $("offers").innerHTML = offers.slice(0, 1).map(p => { const c = calc(p), s = stop(p.dest); return `<div class="offer"><div class="dest"><i class="dot" style="background:var(${s.col})"></i><span class="client">${esc(p.cli)}</span></div>
    <div class="meta">${esc(goods(p.g)[0])}</div><div class="meta">${esc(s.name)} · ${p.n} ${PAL[p.tipo].label} · ${fmt(p.h, 2)} m · ${fmt(c.gross)} kg${p.ap ? " · " + esc(S.fStack.toLowerCase()) : ""}</div>
    <div class="meta">${fmt(c.ldm, 2)} LDM · ${fmt(c.chg)} kg · ${fmt(c.total, 2)} €</div><button class="btn sm" type="button" data-acc="${p.id}">${esc(S.accept)}</button></div>`; }).join("") || `<p class="small">${esc(S.noOffers)}</p>`;
  /* one at a time: it is there to be copied, not chosen from */
  if (offers.length) $("offers").insertAdjacentHTML("afterbegin", `<p class="small" style="margin-bottom:10px">${esc(S.offerHint)}</p>`);
  renderTab(R); renderMbar();
}
function depDate() { const d = tripDep ? new Date(tripDep) : tomorrow8(); return isNaN(d) ? tomorrow8() : d; }
const localInput = d => `${isoDay(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
function renderTab(R = plan()) {
  const ctl = $("tabCtl"); if (!ctl) return; const S = t("sim");
  if (simTab === "trip") ctl.innerHTML = `<h3>${esc(S.trip.title)}</h3><p class="small" style="margin:4px 0 12px">${esc(S.trip.hint)}</p><div class="params"><label>${esc(S.trip.dep)}<input id="trip-dep" type="datetime-local" value="${localInput(depDate())}"></label><label>${esc(S.trip.speed)}<input id="trip-speed" type="number" min="40" max="90" value="${TRIP.speed}"></label></div>`;
  else if (simTab === "__gone") ctl.innerHTML = `<h3>${esc(S.inv.title)}</h3><p class="small" style="margin:4px 0 12px">${esc(S.inv.hint)}</p><div class="params"><label>${esc(S.inv.terms)}<input id="inv-terms" type="number" min="0" max="120" value="${terms}"></label></div>`;
  else ctl.innerHTML = "";
  renderTabOut(R);
}
function renderTabOut(R = plan()) {
  const out = $("tabOut"); if (!out) return; const S = t("sim");
  if (simTab === "plan") {
    out.innerHTML = `<h3>${esc(S.h3)}</h3><p class="small" style="margin:4px 0 12px">${esc(S.h3hint)} ${esc(t("fleet." + R.eq.id)[1])}</p><div class="trailer" id="trailer"></div><div class="legend" id="legend"></div><div class="kpis" id="kpis"></div><ul class="alerts" id="alerts"></ul>
      <h3 style="margin-top:22px">${esc(S.h4)}</h3><p class="small" style="margin:4px 0 8px">${esc(S.h4hint)}</p><div class="axles" id="axles"></div>
      ${dropTable(R, S)}`;
    drawTrailer(R); renderKpis(R); renderAxles(R);
  } else if (simTab === "trip") {
    const stops = R.dests.map(stop), dep = depDate(), tr = tripFor(stops, dep);
    const at = h => dt(new Date(dep.getTime() + h * 3600e3));
    out.innerHTML = stops.length ? `<div class="kpis"><div class="kpi ok"><b>${hm(tr.toLast)}</b><span>${esc(S.trip.total)}</span></div><div class="kpi"><b>${hm(tr.drv)}</b><span>${esc(S.trip.drv)}</span></div><div class="kpi"><b>${fmt(R.far)} km</b><span>${esc(t("route"))}</span></div><div class="kpi"><b>${stops.length}</b><span>${esc(S.kStops)}</span></div></div>
      <div style="margin-top:14px">${timelineHtml(tr)}</div>
      <ul class="events">${tr.ev.map(e => e.k === "arr" ? `<li class="arr"><b>${at(e.t0)}</b><span>${esc(S.trip.arrive)} · ${esc(e.label)}</span><span>ETA</span></li>` : `<li><b>${at(e.t0)}</b><span>${esc(S.trip[e.k])}${e.label ? " · " + esc(e.label) : ""}</span><span class="small">${hm(e.d)}</span></li>`).join("")}</ul>` : `<p class="small">${esc(S.empty)}</p>`;
  } else if (simTab === "money") {
    const extra = Math.max(0, R.dests.length - 1);
    out.innerHTML = `<h3>${esc(S.h5)}</h3><dl class="kv" style="margin-top:12px">${R.dests.map(stop).map(s => `<dt>${esc(t("sim.revStop", { s: s.name }))}</dt><dd>${fmt(R.items.filter(i => i.p.dest === s.id).reduce((a, i) => a + i.c.total, 0), 2)} €</dd>`).join("")}
      <dt class="total">${esc(S.rev)}</dt><dd class="total">${fmt(R.revenue, 2)} €</dd>
      <dt>${esc(t("sim.trac", { o: ORIGIN.name, d: R.farStop ? R.farStop.name : "–", k: fmt(R.far), r: fmt(P.km, 2) }))}</dt><dd>−${fmt(R.far * P.km, 2)} €</dd>
      <dt>${esc(t("sim.stopsC", { n: extra, c: STOP_COST }))}</dt><dd>−${fmt(extra * STOP_COST, 2)} €</dd>
      <dt class="total">${esc(S.margin)}</dt><dd class="total" style="color:var(${R.margin >= 0 ? "--green" : "--bad"})">${fmt(R.margin, 2)} € · ${fmt(R.pct, 1)} %</dd>
      <dt>${esc(S.perKm)}</dt><dd>${R.far ? fmt(R.revenue / R.far, 2) : "–"} €/km</dd></dl>`;
  } else if (simTab === "__gone") {
    const I2 = S.inv, dep = depDate(), due = addDays(dep, terms);
    let sn = 0, sv = 0;
    const rows = R.items.map((it, i) => { const who = payer[it.p.id] || "sender", v = invoiceFor(it, who); sn += v.base; sv += v.vat;
      return `<div class="inv"><div class="inv-head"><strong>${esc(I2.no)} ${String(i + 1).padStart(3, "0")} · ${esc(who === "sender" ? it.p.cli : `${it.s ? "" : ""}${v.s.name} Distribution`)}</strong>
        <label style="flex-direction:row;align-items:center;gap:8px">${esc(I2.payer)}<select data-payer="${it.p.id}"><option value="sender" ${who === "sender" ? "selected" : ""}>${esc(I2.sender)}</option><option value="consignee" ${who === "consignee" ? "selected" : ""}>${esc(I2.consignee)}</option></select></label></div>
        <dl class="kv"><dt>${esc(I2.net)}</dt><dd>${fmt(v.net, 2)} €</dd><dt>${esc(I2.fuel)} ${fmt(P.fuel, 1)} %</dt><dd>${fmt(v.fuel, 2)} €</dd><dt>${esc(I2.base)}</dt><dd>${fmt(v.base, 2)} €</dd>
        <dt>${v.rc ? esc(I2.rc) : `${esc(I2.vat)} ${v.vatRate} % (${v.custCC})`}</dt><dd>${fmt(v.vat, 2)} €</dd><dt class="total">${esc(I2.total)}</dt><dd class="total">${fmt(v.total, 2)} €</dd></dl>
        ${v.rc ? `<p class="small">${esc(I2.rcNote)}</p>` : ""}</div>`; }).join("");
    out.innerHTML = `<div class="kpis"><div class="kpi"><b>${fmt(sn, 2)} €</b><span>${esc(I2.sumNet)}</span></div><div class="kpi"><b>${fmt(sv, 2)} €</b><span>${esc(I2.sumVat)}</span></div><div class="kpi ok"><b>${fmt(sn + sv, 2)} €</b><span>${esc(I2.sum)}</span></div><div class="kpi"><b>${dOnly(due)}</b><span>${esc(I2.due)}</span></div></div><div class="invs" style="margin-top:14px">${rows || `<p class="small">${esc(S.empty)}</p>`}</div>`;
  } else if (simTab === "docs") {
    out.innerHTML = `<h3>${esc(S.hSheet)}</h3><p class="small" style="margin:4px 0 8px">${esc(S.hSheetHint)}</p><button class="btn sm" type="button" data-copy="sheetTxt">${esc(t("copy"))}</button> <span class="small" id="copyMsg" aria-live="polite"></span><pre class="sheet" id="sheetTxt">${esc(sheetText(R))}</pre>`;
  }
}
function drawTrailerIfVisible() { if (mode === "simulator" && simTab === "plan" && $("trailer")) drawTrailer(plan()); }
function drawTrailer(R) {
  const eq = R.eq, k = 58, ox = 220, L = eq.L * k, Wd = eq.W * k, ink = css("--ink"), muted = css("--muted"), surf = css("--surface"), navy = "#0b2d63", panel = css("--panel"), amber = "#f9b233", cyan = "#009fe3";
  const disp = "Inter,system-ui,sans-serif", oy = 44, sideTop = 330, Hs = eq.H * k, deck = sideTop + Hs, W = ox + 13.6 * k + 40, H = deck + 90;
  const lab = (x, y, s, a = "start", col = muted, sz = 12, w = 700) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="${disp}" font-size="${sz}" font-weight="${w}" letter-spacing="1.2" fill="${col}">${esc(s)}</text>`;
  const S = t("sim");
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(S.h3)}">`;
  s += lab(ox, oy - 22, S.top, "start", ink, 13, 800);
  s += `<rect x="${ox - 150}" y="${oy + 12}" width="128" height="${Wd - 24}" rx="16" fill="${cyan}"/><rect x="${ox - 66}" y="${oy + 20}" width="34" height="${Wd - 40}" rx="8" fill="${navy}" opacity=".45"/>`;
  s += `<rect x="${ox}" y="${oy}" width="${L}" height="${Wd}" rx="8" fill="${panel}" stroke="${ink}" stroke-width="2"/>`;
  for (let m = 1; m < Math.floor(eq.L) + 1; m++) { const x = ox + m * k; if (m * k < L) s += `<line x1="${x}" y1="${oy + Wd}" x2="${x}" y2="${oy + Wd + 6}" stroke="${muted}"/><text x="${x}" y="${oy + Wd + 19}" text-anchor="middle" font-size="10" font-family="${disp}" fill="${muted}">${m}</text>`; }
  R.items.forEach(it => {
    const x0 = ox + Math.min(it.x0, eq.L + 0.5) * k, w = it.c.floor * k, col = css(stop(it.p.dest).col), over = it.x1 > eq.L + 1e-9;
    s += `<rect x="${x0 + 1.5}" y="${oy + 2}" width="${Math.max(w - 3, 1)}" height="${Wd - 4}" rx="6" fill="${col}" fill-opacity="${over ? .22 : .14}" stroke="${over ? css("--bad") : col}" stroke-width="${over ? 2 : 1.2}" ${over ? 'stroke-dasharray="5 3"' : ""}/>`;
    const across = it.p.tipo === "EUR" ? (eq.W >= 2.4 ? 3 : 2) : 2, cols = Math.ceil(it.c.slots / across), cw = w / Math.max(cols, 1), ch = (Wd - 12) / across;
    let n = 0; for (let ci = 0; ci < cols; ci++) for (let r = 0; r < across && n < it.c.slots; r++, n++)
      s += `<rect x="${x0 + ci * cw + 4}" y="${oy + 6 + r * ch + 1.5}" width="${Math.max(cw - 8, 1)}" height="${ch - 3}" rx="4" fill="${col}" fill-opacity="${it.c.stacked ? .62 : .36}"/>`;
    const ord = R.dests.indexOf(it.p.dest) + 1;
    s += `<circle cx="${x0 + w / 2}" cy="${oy + Wd / 2}" r="13" fill="${surf}" stroke="${col}" stroke-width="3"/><text x="${x0 + w / 2}" y="${oy + Wd / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" font-family="${disp}" fill="${ink}">${ord}</text>`;
  });
  s += lab(ox + 4, oy + Wd + 36, "◂ " + S.front) + lab(ox + L, oy + Wd + 36, S.doors + " ▸", "end");
  const ky = oy + Wd + 62;
  if (eq.semi) { s += `<circle cx="${ox + eq.a * k}" cy="${ky}" r="6" fill="${ink}"/>` + lab(ox + eq.a * k + 12, ky + 4, S.kingpin); [-1.31, 0, 1.31].forEach(d => { s += `<rect x="${ox + (eq.b + d) * k - 15}" y="${ky - 6}" width="30" height="12" rx="4" fill="${ink}"/>`; }); s += lab(ox + eq.b * k, ky + 24, S.axles, "middle"); }
  else { [eq.a, eq.b].forEach(p => { s += `<rect x="${ox + p * k - 15}" y="${ky - 6}" width="30" height="12" rx="4" fill="${ink}"/>`; }); s += lab(ox + eq.b * k, ky + 24, S.axles, "middle"); }
  if (R.W) { const cx = ox + R.cg * k; s += `<line x1="${cx}" y1="${oy - 8}" x2="${cx}" y2="${oy + Wd + 4}" stroke="${amber}" stroke-width="3" stroke-dasharray="6 4"/><rect x="${cx - 58}" y="${oy - 34}" width="116" height="20" rx="6" fill="${amber}"/>` + lab(cx, oy - 19, `${S.cg} ${fmt(R.cg, 1)} m`, "middle", navy, 11, 800); }
  /* side view */
  s += lab(ox, sideTop - 20, S.side, "start", ink, 13, 800);
  s += `<line x1="10" y1="${deck + 74}" x2="${W - 10}" y2="${deck + 74}" stroke="${muted}" stroke-dasharray="16 10"/>`;
  s += `<path d="M ${ox - 205} ${deck + 18} L ${ox - 205} ${deck - 150} Q ${ox - 205} ${deck - 172} ${ox - 183} ${deck - 172} L ${ox - 74} ${deck - 172} L ${ox - 52} ${deck - 62} L ${ox - 52} ${deck + 18} Z" fill="${cyan}"/>`;
  s += `<rect x="${ox - 190}" y="${deck - 156}" width="72" height="56" rx="8" fill="${navy}" opacity=".45"/>`;
  s += `<rect x="${ox - 205}" y="${deck + 14}" width="${eq.semi ? eq.a * k + 255 : 200}" height="12" rx="4" fill="${navy}"/>`;
  s += `<rect x="${ox}" y="${sideTop}" width="${L}" height="${Hs}" rx="6" fill="${panel}" stroke="${ink}" stroke-width="2"/>`;
  s += `<rect x="${ox}" y="${deck}" width="${L}" height="14" rx="3" fill="${navy}"/>`;
  R.items.forEach(it => {
    const x0 = ox + Math.min(it.x0, eq.L + 0.5) * k, w = it.c.floor * k, col = css(stop(it.p.dest).col);
    const across = it.p.tipo === "EUR" ? (eq.W >= 2.4 ? 3 : 2) : 2, cols = Math.max(1, Math.ceil(it.c.slots / across)), cw = w / cols;
    const ph = Math.min(it.p.h, eq.H) * k, layers = it.c.stacked ? 2 : 1;
    for (let ci = 0; ci < cols; ci++) for (let ly = 0; ly < layers; ly++) {
      const y = deck - (ly + 1) * ph;
      s += `<rect x="${x0 + ci * cw + 2}" y="${y + 1}" width="${Math.max(cw - 4, 1)}" height="${ph - 2}" rx="3" fill="${col}" fill-opacity="${ly ? .48 : .32}" stroke="${col}"/><rect x="${x0 + ci * cw + 2}" y="${y + ph - 9}" width="${Math.max(cw - 4, 1)}" height="7" fill="${col}"/>`;
    }
  });
  const wheel = x => `<circle cx="${x}" cy="${deck + 42}" r="28" fill="${navy}"/><circle cx="${x}" cy="${deck + 42}" r="10" fill="${panel}"/>`;
  if (eq.semi) { s += wheel(ox - 160) + wheel(ox + eq.a * k); [-1.31, 0, 1.31].forEach(d => { s += wheel(ox + (eq.b + d) * k); }); s += `<rect x="${ox + eq.a * k - 20}" y="${deck + 12}" width="40" height="6" fill="${amber}"/>`; }
  else { s += wheel(ox + eq.a * k) + wheel(ox + eq.b * k); }
  s += lab(ox + L + 8, sideTop + 14, `${fmt(eq.H, 2)} m`, "start", muted, 11, 600);
  $("trailer").innerHTML = s + "</svg>";
  $("legend").innerHTML = STOPS.map((st, i) => `<span class="dest"><i class="dot" style="background:var(${st.col})"></i>${i + 1} · ${esc(st.name)} (${fmt(st.km)} km)</span>`).join("") + `<span>${esc(S.stackedTone)}</span>`;
}
const cls = (v, lim) => (v > lim ? "bad" : (v > lim * 0.95 ? "warn" : "ok"));
function renderKpis(R) {
  const S = t("sim"), eq = R.eq, ename = t("fleet." + eq.id)[0], free = eq.L - R.used;
  $("kpis").innerHTML = [[S.kFloor, `${fmt(R.used, 2)} / ${fmt(eq.L, 2)} m`, free < -1e-9 ? "bad" : (free < 0.8 ? "warn" : "ok")], [S.kGross, `${fmt(R.W / 1000, 2)} t`, cls(R.W, eq.payload)], [S.kGvw, `${fmt(R.gvw / 1000, 1)} t`, cls(R.gvw, R.gvwLim)], [S.kStops, `${R.dests.length}`, "ok"]]
    .map(([a, b, c]) => `<div class="kpi ${c}"><b>${b}</b><span>${esc(a)}</span></div>`).join("");
  const al = [];
  if (R.used > eq.L + 1e-9) al.push(["bad", t("sim.aOver", { u: fmt(R.used, 2), e: ename, L: fmt(eq.L, 2), x: fmt(R.used - eq.L, 2) })]);
  if (!R.payloadOk) al.push(["bad", t("sim.aPay", { w: fmt(R.W), e: ename, p: fmt(eq.payload) })]);
  R.blocked.slice(0, 4).forEach(([a, b]) => al.push(["bad", t("sim.aBlock", { a: esc(a.p.cli), sa: esc(stop(a.p.dest).name), b: esc(b.p.cli), sb: esc(stop(b.p.dest).name) })]));
  if (R.blocked.length > 4) al.push(["bad", t("sim.aMore", { n: R.blocked.length - 4 })]);
  R.axles.forEach(a => { if (a.v > a.lim) al.push(["bad", t("sim.aAxle", { ax: t("sim." + a.k), v: fmt(a.v), l: fmt(a.lim), dir: t(a.k === "grp" || a.k === "rigidRear" ? "sim.dirFront" : "sim.dirDoors") })]); });
  if (R.gvw > R.gvwLim) al.push(["bad", t("sim.aGvw", { v: fmt(R.gvw), l: fmt(R.gvwLim) })]);
  if (R.W && R.driveV < 0.25 * R.gvw) al.push(["warn", t("sim.aDrive", { p: fmt(100 * R.driveV / R.gvw) })]);
  load.forEach(p => { if (measure(p).stackRefused) al.push(["warn", t("sim.aStack", { c: esc(p.cli), h: fmt(p.h, 2), ih: fmt(eq.H, 2) })]); });
  if (!al.length && R.W) al.push(["ok", t("sim.aOk")]);
  $("alerts").innerHTML = al.map(([c, x]) => `<li class="${c}">${x}</li>`).join("");
}
function renderAxles(R) {
  const rows = R.axles.concat([{ k: "gvw", v: R.gvw, lim: R.gvwLim }]);
  $("axles").innerHTML = rows.map(a => { const c = cls(a.v, a.lim), nm = t("sim." + a.k);
    return `<div class="axle"><div class="r"><span>${esc(nm)}</span><b>${fmt(a.v)} / ${fmt(a.lim)} kg</b></div><div class="bar" role="img" aria-label="${esc(nm)}: ${fmt(a.v)} / ${fmt(a.lim)} kg"><i class="${c}" style="width:${Math.min(100, 100 * a.v / (a.lim * 1.25))}%"></i><em style="left:80%"></em></div></div>`; }).join("");
}
function sheetText(R) {
  const S = t("sheet"), B = t("sim.basis"), dep = depDate(), tr = tripFor(R.dests.map(stop), dep);
  const eta = id => { const a = tr.arrivals.find(x => x.s.id === id); return a ? dt(new Date(dep.getTime() + a.h * 3600e3)) : "–"; };
  const out = [S.title, `${S.carrier}: ${D.company} · ${S.veh}: ${t("fleet." + R.eq.id)[0]}`, `${S.route}: ${ORIGIN.name} > ${R.dests.map(d => stop(d).name).join(" > ")}`, ""];
  R.items.forEach((it, i) => { const p = it.p, c = it.c, s = stop(p.dest), g = goods(p.g);
    out.push(`${i + 1}. ${S.sender}: ${p.cli} · ${S.consignee}: ${s.name} Distribution`, `   ${S.taking}: ${ORIGIN.name} (${ORIGIN.cc}) · ${S.delivery}: ${s.name} (${s.cc}) · ${S.eta}: ${eta(s.id)}`,
      `   ${S.marks}: ${p.n} ${PAL[p.tipo].label} · ${S.nature}: ${g[0]}`, `   ${S.gross}: ${fmt(c.gross)} kg · ${S.volume}: ${fmt(c.m3, 2)} m³ · LDM ${fmt(c.ldm, 2)} · ${S.chg}: ${fmt(c.chg)} kg (${B[c.base].toLowerCase()})`,
      `   ${S.freight}: ${fmt(c.total, 2)} EUR · ${S.pos}: ${fmt(it.x0, 2)}–${fmt(it.x1, 2)} m`); });
  out.push("", `${S.total}: ${fmt(R.W)} kg · ${fmt(R.used, 2)} m · ${fmt(R.revenue, 2)} EUR`, `${S.axles}: ${R.axles.map(a => `${t("sim." + a.k)} ${fmt(a.v)} kg`).join(" · ")} · ${fmt(R.gvw)} kg`);
  return out.join("\n");
}

/* ================= missions view ================= */
function reportText(r) {
  const m = mdef(r.id), M = t("mis.list." + r.id), MI = t("mis");
  return [`PVL CARGOFLOW · ${MI.report.toUpperCase()}`, `${MI.rName}: ${user.name || "—"}`, `${MI.rTeam}: ${user.team || "—"}`, `${MI.rMission}: ${M.t}`, `${MI.rRoute}: ${r.route}`,
    `${MI.rScore}: ${r.sc} / 100`, `${MI.rTime}: ${mmss(r.secs)}`, `${MI.rDate}: ${r.when.toLocaleString(loc())}`, "",
    ...Object.keys(m.obj).map(k => `[${r.st[k] ? "x" : " "}] ${M.o[k]} (${m.obj[k]}) · ${r.st[k] ? MI.rDone : MI.rNot}`)].join("\n");
}
function renderMissions() {
  const MI = t("mis"), best = sget("best", {});
  $("v-missions").innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(MI.eyebrow)}</span><h2>${esc(MI.title)}</h2><p class="lead">${esc(MI.lead)}</p></div>
    ${lastReport ? `<section class="report"><h3>${esc(MI.report)} · ${lastReport.sc} / 100</h3><p class="small" style="margin:4px 0 10px">${esc(MI.reportHint)}</p><button class="btn primary sm" type="button" data-copy="repTxt">${esc(t("copy"))}</button> <span class="small" id="repMsg" aria-live="polite"></span><pre class="sheet" id="repTxt">${esc(reportText(lastReport))}</pre></section>` : ""}
    <div class="missions">${MISSIONS.map((m, i) => { const M = MI.list[m.id];
      return `<article class="mcard"><div class="head ${m.g}"><h3>${i + 1} · ${esc(M.t)}</h3><span class="lvl">${esc(MI.lvl[m.lvl])}${m.type === "quiz" ? " · Σ" : ""}</span></div>
      <div class="body"><p>${esc(M.d)}</p><ul>${Object.keys(m.obj).map(k => `<li>${esc(M.o[k])} · ${m.obj[k]} pts</li>`).join("")}</ul></div>
      <div class="foot"><span class="best">${best[m.id] != null ? esc(t("mis.best", { s: best[m.id] })) : esc(MI.noBest)}</span><button class="btn primary sm" type="button" data-start="${m.id}">${esc(MI.start)}</button></div></article>`; }).join("")}</div>`;
}

/* ================= Click & Cargo workbook ================= */
function erpData(key) {
  const R = plan(), S = t("sheet"), C = t("calc"), dep = depDate();
  if (key === "quote") return R.items.map(it => `${it.p.cli} → ${stop(it.p.dest).name}: ${C.chg} ${fmt(it.c.chg)} kg · ${fmt(it.c.rate, 2)} €/100 kg · ${C.netFreight} ${fmt(it.c.net, 2)} € · ${C.fuel} ${fmt(P.fuel, 1)} % ${fmt(it.c.fuel, 2)} € · ${C.total} ${fmt(it.c.total, 2)} €`).join("\n");
  if (key === "parties") return [`${S.carrier}: ${D.company} (${ORIGIN.cc})`, ...R.items.map(it => `${S.sender}: ${it.p.cli} (${ORIGIN.cc}) · ${S.consignee}: ${stop(it.p.dest).name} Distribution (${stop(it.p.dest).cc})`)].join("\n");
  if (key === "goods") return [`${S.veh}: ${t("fleet." + R.eq.id)[0]}`, ...R.items.map(it => `${it.p.cli}: ${it.p.n} ${PAL[it.p.tipo].label} · ${goods(it.p.g)[0]} · ${fmt(it.c.gross)} kg · ${fmt(it.c.m3, 2)} m³ · ${fmt(it.c.ldm, 2)} LDM`), `${S.total}: ${fmt(R.W)} kg · ${fmt(R.used, 2)} m`].join("\n");
  if (key === "cmr") return sheetText(R);
  if (key === "trip") { const tr = tripFor(R.dests.map(stop), dep); return [`ETD ${ORIGIN.name}: ${dt(new Date(dep.getTime() + TRIP.loadH * 3600e3))}`, ...tr.arrivals.map(a => `ETA ${a.s.name}: ${dt(new Date(dep.getTime() + a.h * 3600e3))}`)].join("\n"); }
  if (key === "invoices") return R.items.map((it, i) => { const who = payer[it.p.id] || "sender", v = invoiceFor(it, who); return `${t("sim.inv.no")} ${String(i + 1).padStart(3, "0")} · ${who === "sender" ? it.p.cli : stop(it.p.dest).name + " Distribution"} · ${t("sim.inv.base")} ${fmt(v.base, 2)} € · ${v.rc ? t("sim.inv.rc") : `${t("sim.inv.vat")} ${v.vatRate} % ${fmt(v.vat, 2)} €`} · ${t("sim.inv.total")} ${fmt(v.total, 2)} €`; }).join("\n") + `\n${t("sim.trac", { o: ORIGIN.name, d: R.farStop ? R.farStop.name : "–", k: fmt(R.far), r: fmt(P.km, 2) })}: ${fmt(R.far * P.km, 2)} €`;
  if (key === "money") return `${t("sim.rev")}: ${fmt(R.revenue, 2)} € · ${t("sim.margin")}: ${fmt(R.margin, 2)} € (${fmt(R.pct, 1)} %) · ${t("sim.perKm")}: ${R.far ? fmt(R.revenue / R.far, 2) : "–"} €/km`;
  return "";
}
function renderErp() {
  const E = t("erp"), U = t("units");
  const unitsFor = a => U.map((u, i) => [u, i]).filter(([u]) => u.erp.includes(a)).map(([u, i]) => `<button type="button" class="btn sm" data-gounit="${i}">${esc(t("acad.unit", { n: i + 1 }))}</button>`).join("");
  $("v-erp").innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(E.eyebrow)}</span><h2>${esc(E.title)}</h2><p class="lead">${esc(E.lead)}</p></div>
    <p class="note" style="margin-bottom:22px">${esc(E.note)}</p>
    <div class="actgrid">${Object.keys(E.acts).map((a, i) => { const A = E.acts[a], data = A.k === "incident" ? "" : erpData(A.k);
      return `<article class="card act" id="act-${a}"><div class="act-head"><span class="sq ${i === 0 ? "active" : ""}">0${i + 1}</span><div><div class="meta"><span class="modchip">${esc(A.m)}</span></div><h3 style="margin-top:6px">${esc(A.t)}</h3></div></div>
        <div><span class="eyebrow">${esc(E.steps)}</span><ol style="margin-top:6px">${A.s.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
        ${data ? `<details><summary>${esc(E.data)}</summary><button class="btn sm" type="button" data-copy="erp-${a}" style="margin-top:10px">${esc(E.copyData)}</button><pre class="sheet" id="erp-${a}">${esc(data)}</pre></details>` : ""}
        <p class="deliv"><strong>${esc(E.deliver)}:</strong> ${esc(A.d)}</p><div class="row">${unitsFor(a)}</div></article>`; }).join("")}</div>
    <div class="section"><div class="sec-head"><span class="eyebrow">BOMB · Quality</span><h2>${esc(E.deckTitle)}</h2><p class="lead">${esc(E.deckLead)}</p></div>
      <div class="deck">${E.deck.map(([a, b], i) => `<div class="card"><span class="eyebrow">#${i + 1}</span><h3>${esc(a)}</h3><p class="small">${esc(b)}</p></div>`).join("")}</div></div>`;
}

/* ================= course settings (trainers) ================= */
function renderAdmin() {
  const T = t("admin"), el = $("v-admin"); if (!el) return;
  el.innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(T.eyebrow)}</span><h2>${esc(T.title)}</h2><p class="lead">${esc(T.lead)}</p></div>
  <div id="qadmin" class="section-tight"></div>
  <div class="card" style="margin-top:28px"><h3>${esc(T.share)}</h3><p class="small" style="margin:4px 0 10px">${esc(T.importHint)}</p>
    <div class="row" style="margin-bottom:8px"><button class="btn sm" type="button" id="expBtn">${esc(T.exportBtn)}</button><label class="btn sm" style="flex-direction:row;color:var(--ink)">${esc(T.importBtn)} (.json)<input type="file" id="impFile" accept="application/json,.json" hidden></label></div>
    <textarea id="impTxt" spellcheck="false" aria-label="JSON"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn primary sm" type="button" id="impBtn">${esc(T.importBtn)}</button><span class="small" id="impMsg" aria-live="polite"></span></div></div>`;
}
function mountAdmin() { if ($("qadmin")) window.CF_QUOTE.mountAdmin($("qadmin"), { lang: () => lang, onTariff: () => {} }); }
function exportRoute() {
  return JSON.stringify({ id: route.id + "-custom", origin: [ORIGIN.name, ORIGIN.cc], stops: STOPS.map(s => [s.name, s.km, s.cc]), rates: STOPS.map(s => s.rates), clients: route.clients || [], offerClients: route.offerClients || [] }, null, 2);
}
function importRoute(txt) {
  const msg = $("impMsg");
  try {
    const r = JSON.parse(txt);
    const orig = Array.isArray(r.origin) ? r.origin : [r.origin, "ES"];
    if (typeof orig[0] !== "string" || !orig[0].trim()) throw new Error("origin");
    if (!Array.isArray(r.stops) || r.stops.length < 1 || r.stops.length > 6) throw new Error("stops (1–6)");
    const stops = r.stops.map(s => { if (!Array.isArray(s) || typeof s[0] !== "string" || !(+s[1] > 0)) throw new Error("stops: [name, km, country]"); return [s[0].slice(0, 40), +s[1], String(s[2] || orig[1] || "ES").slice(0, 2).toUpperCase()]; });
    if (r.rates && (!Array.isArray(r.rates) || r.rates.length !== stops.length || r.rates.some(x => !Array.isArray(x) || x.length !== 5 || x.some(v => !(+v >= 0))))) throw new Error("rates: 5 values per stop");
    const clean = { id: String(r.id || "custom").slice(0, 40), origin: [orig[0].slice(0, 40), String(orig[1] || "ES").slice(0, 2).toUpperCase()], stops, rates: r.rates ? r.rates.map(a => a.map(Number)) : undefined,
      clients: Array.isArray(r.clients) ? r.clients.map(x => String(x).slice(0, 50)) : [], offerClients: Array.isArray(r.offerClients) ? r.offerClients.map(x => String(x).slice(0, 50)) : [] };
    routes.push(clean); sset("routes", routes.slice(D.routes.length)); loadRoute(routes.length - 1); sset("route", rIdx); mission = null;
    renderAll(); $("impMsg").textContent = t("admin.importOk");
  } catch (e) { msg.textContent = t("admin.importErr", { e: e.message }); }
}

/* ================= copy ================= */
function copyFrom(id, msgEl) {
  const el = $(id); if (!el) return; const text = el.textContent;
  const sel = () => { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); if (msgEl) msgEl.textContent = t("selected"); };
  try { navigator.clipboard.writeText(text).then(() => { if (msgEl) msgEl.textContent = t("copied"); }, sel); } catch (e) { sel(); }
}

/* ================= render all ================= */
function renderAll() { renderShell(); renderHome(); renderAcademy(); renderCalculator(); renderFcl(); renderDocs(); renderSim(); renderMissions(); renderErp(); renderAdmin(); mountAdmin(); showMode(); }
const refreshAfterCargo = () => { renderSimDyn(); renderErp(); };

/* ================= events ================= */
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.unit != null) { unitIdx = +d.unit; renderAcademy(); $("unit").scrollIntoView?.({ block: "start" }); return; }
  if (d.unav) { unitIdx = Math.max(0, Math.min(t("units").length - 1, unitIdx + +d.unav)); renderAcademy(); try { scrollTo(0, 0); } catch (err) {} return; }
  if (d.gounit != null) { unitIdx = +d.gounit; renderAcademy(); go("academy"); try { scrollTo(0, 0); } catch (err) {} return; }
  if (d.q) { quiz[d.q] = +d.o; const u = t("units")[unitIdx]; if (u.quiz.every((q, qi) => quiz[unitIdx + "-" + qi] === q[2])) { progress[unitIdx] = true; sset("progress", progress); } renderAcademy(); return; }
  if (d.erp) { go("erp"); const el = $("act-" + d.erp); if (el) { el.scrollIntoView?.({ block: "start" }); el.querySelector("details")?.setAttribute("open", ""); } return; }
  if (d.start) { startMission(d.start); return; }
  if (d.tab) { simTab = d.tab; document.querySelectorAll(".tabs button").forEach(x => x.setAttribute("aria-selected", x.dataset.tab === simTab)); renderTab(); return; }
  if (d.copy) { const msg = b.parentElement.querySelector("[aria-live]") || null; copyFrom(d.copy, msg); return; }
  if (b.id === "mFinish") { finishMission(); return; }
  if (b.id === "mRestart") { startMission(mission.id); return; }
  if (b.id === "mQuit") { mission = null; renderSim(); return; }
  if (b.id === "resetBtn") { resetCargo(); refreshAfterCargo(); return; }
  if (b.id === "expBtn") { const j = exportRoute(); $("impTxt").value = j; try { navigator.clipboard.writeText(j).then(() => { $("impMsg").textContent = t("copied"); }, () => {}); } catch (err) {} return; }
  if (b.id === "impBtn") { importRoute($("impTxt").value); return; }
  if (b.id === "addCalc") { const r = calcResult(); load.push({ id: ++seq, cli: cq.cli || "Customer", dest: cq.dest, g: cq.g, tipo: cq.tipo, n: cq.n, h: cq.h, kg: cq.kg, ap: cq.ap }); refreshAfterCargo(); $("calcMsg").textContent = t("calc.added"); return; }
  const id = +(d.up || d.dn || d.rm || d.acc || 0); if (!id) return;
  if (d.up || d.dn) { const i = load.findIndex(p => p.id === id), j = d.up ? i - 1 : i + 1; if (j < 0 || j >= load.length) return; [load[i], load[j]] = [load[j], load[i]]; }
  else if (d.rm) { const i = load.findIndex(p => p.id === id); const [p] = load.splice(i, 1); if (p.id >= 7 && p.id <= 9) { offers.push(p); offers.sort((a, c) => a.id - c.id); } }
  else if (d.acc) { const i = offers.findIndex(p => p.id === id); load.push(offers.splice(i, 1)[0]); }
  refreshAfterCargo();
});
const num = (v, d) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x > 0 ? x : d; };
document.addEventListener("input", e => {
  const el = e.target, id = el.id || "";
  if (id === "u-name" || id === "u-team") { const k = id === "u-name" ? "name" : "team"; user[k] = el.value.slice(0, 60); sset(k, user[k]); sessLabel(); return; }
  if (id === "u-mail" || id === "u-pin") { sset(id === "u-mail" ? "mail" : "pin", el.value.slice(0, 120)); sessLabel(); return; }
  if (id.startsWith("lab-")) { const k = id.slice(4); lab[k] = k === "tipo" ? el.value : (k === "ap" ? el.checked : num(el.value, lab[k])); renderLabOut(); return; }
  if (id.startsWith("fit-")) { const k = id.slice(4); fitW[k] = (k === "eq" || k === "tipo") ? el.value : (k === "ap" ? el.checked : num(el.value, fitW[k])); renderFitOut(); return; }
  if (id.startsWith("hrs-")) { const k = id.slice(4); hrsW[k] = Math.min(k === "speed" ? 90 : 5000, num(el.value, hrsW[k])); renderHoursOut(); return; }
  if (id.startsWith("cq-")) { const k = id.slice(3); cq[k] = k === "cli" ? el.value.slice(0, 60) : (k === "dest" || k === "tipo" || k === "date") ? el.value : k === "ap" ? el.checked : k === "g" ? +el.value : num(el.value, cq[k]); renderCalcOut(); return; }
  if (el.dataset.qa) { answers[el.dataset.qa] = el.value; const i = +el.dataset.qa.slice(1), q = quizItems(mission.id)[i]; $("qv-" + i).innerHTML = el.value ? verdict(q, el.value) : ""; renderMbar(); return; }
  if (el.dataset.ri != null) { const i = +el.dataset.ri, s = STOPS[i]; if (!s) return;
    if (el.dataset.rk === "name") s.name = el.value || ("Stop " + (i + 1)); else if (el.dataset.rk === "km") { if (+el.value > 0) s.km = +el.value; } else if (+el.value >= 0) s.rates[+el.dataset.rb] = +el.value;
    renderSimDyn(); return; }
  if (id === "trip-dep") { tripDep = el.value; sset("dep", tripDep); renderTabOut(); return; }
  if (id === "trip-speed") { TRIP.speed = Math.min(90, Math.max(30, num(el.value, 70))); renderTabOut(); return; }
  if (id === "inv-terms") { terms = Math.max(0, Math.min(120, parseInt(el.value, 10) || 0)); renderTabOut(); return; }
  const map = { "p-vol": "vol", "p-ldm": "ldm", "p-km": "km", "p-gvw": "gvw" };
  if (map[id]) { if (+el.value > 0) { P[map[id]] = +el.value; renderSimDyn(); } return; }
  if (id === "p-fuel") { if (+el.value >= 0) { P.fuel = +el.value; renderSimDyn(); } return; }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "scn") { loadRoute(+el.value); sset("route", rIdx); mission = null; renderAll(); return; }
  if (el.id === "eq-sel") { equipId = el.value; sset("equip", equipId); renderSimDyn(); return; }
  if (el.dataset.payer) { payer[el.dataset.payer] = el.value; renderTabOut(); renderErp(); return; }
  if (el.id === "impFile" && el.files && el.files[0]) { const fr = new FileReader(); fr.onload = () => { $("impTxt").value = fr.result; importRoute(fr.result); }; fr.readAsText(el.files[0]); }
});
document.addEventListener("submit", e => {
  if (e.target.id === "calcForm") { e.preventDefault(); return; }
  if (e.target.id !== "addForm") return; e.preventDefault();
  const n = Math.round(num($("f-n").value, 0)), m3 = num($("f-m3").value, 0), gross = num($("f-kg").value, 0);
  if (!(n && m3 && gross)) return;
  const tipo = $("f-tipo").value, g = +$("f-g").value;
  /* The student books volume and weight, the way a consignment is offered. Height
     and kilos per pallet are ours to work out, and the height is clamped to what
     the equipment can physically take. */
  const h = Math.min(2.9, Math.max(0.2, m3 / (n * PAL[tipo].area)));
  load.push({ id: ++seq, cli: goods(g)[0], dest: $("f-dest").value, g: g, tipo: tipo,
    n: n, h: h, kg: gross / n, ap: $("f-ap").checked });
  refreshAfterCargo();
});
/* drag & drop */
let dragId = null;
document.addEventListener("dragstart", e => { const tr = e.target.closest && e.target.closest("tr[data-row]"); if (!tr) return; dragId = +tr.dataset.row; tr.classList.add("dragging"); try { e.dataTransfer.setData("text/plain", String(dragId)); e.dataTransfer.effectAllowed = "move"; } catch (err) {} });
document.addEventListener("dragover", e => { const tr = e.target.closest && e.target.closest("tr[data-row]"); if (!tr || dragId == null) return; e.preventDefault(); document.querySelectorAll("tr.over").forEach(x => x.classList.remove("over")); tr.classList.add("over"); });
document.addEventListener("drop", e => { const tr = e.target.closest && e.target.closest("tr[data-row]"); if (!tr || dragId == null) return; e.preventDefault();
  const to = +tr.dataset.row, i = load.findIndex(p => p.id === dragId), j = load.findIndex(p => p.id === to);
  if (i >= 0 && j >= 0 && i !== j) { const [p] = load.splice(i, 1); load.splice(j, 0, p); } dragId = null; refreshAfterCargo(); });
document.addEventListener("dragend", () => { dragId = null; document.querySelectorAll("tr.dragging,tr.over").forEach(x => x.classList.remove("dragging", "over")); });

setInterval(() => { if (mission && $("clock")) $("clock").textContent = mmss(Math.round((Date.now() - mission.t0) / 1000)); }, 1000);
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", drawTrailerIfVisible); } catch (e) {}
new MutationObserver(drawTrailerIfVisible).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

window.__cf = { measure, calc, plan, tripFor, invoiceFor, maxPallets, quizItems, objectives, MISSIONS, loadRoute, resetCargo, routes,
  setEquip: id => { equipId = id; }, setAnswer: (k, v) => { answers[k] = v; }, get load() { return load; }, get offers() { return offers; }, get STOPS() { return STOPS; } };

loadRoute(rIdx);
renderAll();
})();
