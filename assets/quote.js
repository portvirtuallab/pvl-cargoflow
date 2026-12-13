/* PVL CargoFlow · Quote desk
   Shared by the CargoFlow lab (index.html) and the Play Haulier website (playhaulier.html).
   - Quotation request: several consignments, chargeable weight per line, tariff bands,
     collection/delivery, trailer capacity check, FTL alternative, submit to the database + email.
   - Worksheet "You calculate": the 12 steps of the classroom pricing exercise, check and solution.
   - Trainer panel: tariff editor, database connection and quotation register. */
(function () {
  "use strict";
  const T = window.CF_TARIFF, B = window.CF_BACKEND;
  const LS = "cf2-";
  const get = (k, d) => { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v, d) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) ? x : d; };

  /* ---------------- strings ---------------- */
  const S = {
    en: {
      tabReq: "Quotation request", tabWs: "Worksheet · you calculate", tabCmp: "LTL vs FTL",
      reqEyebrow: "Groupage quotation", reqTitle: "Request a groupage quotation",
      reqLead: "Add every consignment of the shipment. Each line is priced on its chargeable weight: the highest of loading metres, volume and gross weight.",
      who: "Who is asking", company: "Customer company", student: "Your name", team: "Team", email: "Email for the quotation", pin: "Course PIN",
      pinHint: "Your trainer gives you the course PIN.", route: "Route and date", origin: "Origin", dest: "Destination", custom: "Other destination…",
      customName: "Destination name", customKm: "Distance km", loadDate: "Requested loading date",
      originRoute: "route origin", originCustom: "Other origin…", customOName: "Origin name", ccLabel: "Country",
      kmSrcL: "Distance", kmFromRoute: "from the route", kmManual: "entered by hand", kmCalc: "road distance",
      kmCalcBtn: "Calculate road km", kmCalcing: "Calculating…",
      kmCarEst: "car profile, teaching estimate", kmNoRoute: "no road route between those two places",
      kmPartial: "One of the places was not matched exactly. Check the names before you send the offer.",
      kmCalcOff: "Road distance is not set up for this course. Enter the kilometres by hand.",
      kmCalcErr: "Could not calculate the route ({e}). Enter the kilometres by hand.",
      freeNote: "Free origin: the stops of this route no longer apply, so the distance is yours to set.",
      needKm: "the distance in km",
      lines: "Consignments", add: "+ Add consignment", samples: "Load 3 sample cases", clear: "Clear",
      line: "Consignment", desc: "Description", type: "Pallet", eur: "Euro 1.2 × 0.8", ind: "Industrial 1.2 × 1.0", cus: "Other size",
      n: "Pallets", w: "Width m", l: "Length m", h: "Height m", kg: "kg / pallet", stack: "Stackable", pickup: "Collection", delivery: "Delivery", remove: "Remove",
      summary: "Your quotation", basis: { gross: "GROSS", ldm: "METRES", vol: "VOLUME" },
      cols: ["#", "LDM", "Gross kg", "Chargeable", "Linehaul", "Coll.", "Deliv.", "Total"],
      linehaul: "Linehaul (terminal–terminal)", fuel: "Fuel surcharge", coll: "Collections", deliv: "Deliveries", total: "Total excl. VAT",
      cap: "Trailer check · 13.6 m semi-trailer", capLdm: "Loading metres", capKg: "Payload", fitsOk: "The whole shipment fits in one trailer.",
      fitsNo: "The shipment does not fit in one trailer: split it or quote a full truck.",
      fitsNoLdm: "It does not fit: the shipment is over on loading metres.",
      fitsNoKg: "It does not fit: the shipment is over on payload.",
      fitsNoBoth: "It does not fit: over on loading metres and on payload.",
      takes: "Play Haulier takes consignment {on} on this trailer. Left for a second one: {off}.",
      takesNone: "Not even the first consignment fits on its own.", ftl: "Full truck (FTL) for this route", ftlBetter: "A full truck is cheaper than groupage for this shipment ({d} less).",
      ltlBetter: "Groupage is {d} cheaper than a full truck.", warnH: "Line {i}: height exceeds the trailer (or cannot be stacked).", warnS: "Line {i}: pallet size does not fit the trailer.",
      submit: "Send quotation request", toSim: "Load in the simulator", print: "Print / PDF",
      need: "Complete: {f}.", fEmail: "a valid email", fPin: "course PIN", fName: "your name", fCompany: "customer company",
      sending: "Sending…", sent: "Quotation {r} saved.", sentMail: "The quotation has been emailed to {e} with your trainer in copy.",
      demoMail: "Preview mode: nothing is emailed yet. This is the email the student and the trainer will receive.", viewMail: "View email", newReq: "New request",
      err: "Could not send: {e}", errPin: "the course PIN is not active", toSimOk: "Consignments added to Load & run.",
      tariffNote: "Tariff: {t}. Prices excl. VAT. Each consignment is a separate groupage shipment.",
      tBasic: "classroom mini-tariff", tZoned: "zoned tariff", tCustom: "custom tariff", rateCard: "See the tariff",
      // worksheet
      wsEyebrow: "Worksheet", wsTitle: "You calculate, you price",
      wsLead: "Work out each step yourself, then check. Checking says which steps are right without giving the answer. The solution is optional.",
      wsData: "Consignment data", wsFrom: "Use a line from my quotation", wsNew: "New case",
      s1: "1 · The three weights", s2: "2 · Tariff and amounts",
      steps: [["ldm", "Loading metres (m)", "Pallets × {a} (Euro) or × {b} (industrial)."], ["kgldm", "Loading-metre weight (kg)", "Loading metres × {c}."],
        ["m3", "Volume (m³)", "Width × length × height × pallets."], ["kgm3", "Volume weight (kg)", "Unrounded volume × {d}."],
        ["gross", "Gross weight (kg)", "kg per pallet × pallets."], ["chg", "Chargeable weight (kg)", "The highest of the three weights."],
        ["lh", "Linehaul rate (€/kg)", "Band of the chargeable weight."], ["lo", "Collection / delivery rate (€/kg)", "Band of the chargeable weight; same for both services."],
        ["transport", "Linehaul (€)", "Chargeable kg × rate. Minimum {m1} €."], ["pickup", "Collection (€)", "Chargeable kg × local rate. Minimum {m2} €. Not included: 0."],
        ["delivery", "Delivery (€)", "Chargeable kg × local rate. Minimum {m2} €. Not included: 0."], ["total", "Total (€)", "Linehaul + collection + delivery."]],
      pickRate: "Choose a rate", yours: "Your result", check: "Check my answers", solve: "Show solution", hide: "Hide solution", erase: "Clear answers",
      ok: "✓ Correct", ko: "Check this step", miss: "Not done yet", score: "{o} of {a} steps correct.", all: "All steps are correct. Well done!",
      wsSend: "Send my result to the trainer", wsSent: "Result {r} sent.", numHint: "Numbers without thousands separator. Comma or point for decimals. Round final amounts to 2 decimals.",
      solT: "Worked solution",
      // admin
      admEyebrow: "Trainer tools", admTitle: "Tariff and quotation database",
      tariff: "Tariff", preset: "Preset", pBasic: "Basic · classroom mini-tariff", pZoned: "Zoned · distance and fuel", pCustom: "Custom",
      coefs: "Conversion factors", ldmEur: "LDM per Euro pallet", ldmInd: "LDM per industrial pallet", kgLdm: "kg per loading metre", kgM3: "kg per m³",
      lhBands: "Linehaul bands (€/kg)", loBands: "Collection / delivery bands (€/kg)", upTo: "Up to kg", above: "Above", rate: "€/kg", minLh: "Minimum linehaul €", minLo: "Minimum per service €",
      zones: "Distance zones (factor on linehaul)", useZones: "Use distance zones", upToKm: "Up to km", factor: "Factor", fuelPct: "Fuel surcharge %",
      save: "Save tariff", reset: "Back to preset", export: "Export JSON", saved: "Tariff saved. Every new quotation uses it.",
      db: "Quotation database", dbLive: "Connected to Google Sheet", dbDemo: "Preview mode · quotations stay in this browser",
      dbUrl: "Apps Script web app URL (…/exec)", dbSave: "Connect", dbKey: "Trainer key", dbPin: "Course PIN (empty = all)", dbLoad: "Load quotations", dbCsv: "Export CSV",
      dbClear: "Clear preview data", dbEmpty: "No quotations yet.", dbCols: ["Ref", "Date", "Student", "Team", "Customer", "Route", "Lines", "Gross kg", "Total €"],
      setup: "How to connect the Google Sheet: backend/SETUP.md (Apps Script, 10 minutes)."
    },
    es: {
      tabReq: "Solicitud de cotización", tabWs: "Hoja de trabajo · tú calculas", tabCmp: "Grupaje vs completo",
      reqEyebrow: "Cotización de grupaje", reqTitle: "Solicita una cotización de grupaje",
      reqLead: "Añade todas las partidas del envío. Cada partida se tarifica por su peso tasable: el mayor entre metros lineales, volumen y peso bruto.",
      who: "Quién solicita", company: "Empresa cliente", student: "Tu nombre", team: "Equipo", email: "Email para recibir la cotización", pin: "PIN del curso",
      pinHint: "El PIN del curso te lo da tu formador.", route: "Ruta y fecha", origin: "Origen", dest: "Destino", custom: "Otro destino…",
      customName: "Nombre del destino", customKm: "Distancia km", loadDate: "Fecha de carga solicitada",
      originRoute: "origen de la ruta", originCustom: "Otro origen…", customOName: "Nombre del origen", ccLabel: "País",
      kmSrcL: "Distancia", kmFromRoute: "de la ruta", kmManual: "introducida a mano", kmCalc: "distancia por carretera",
      kmCalcBtn: "Calcular km por carretera", kmCalcing: "Calculando…",
      kmCarEst: "perfil de coche, estimación didáctica", kmNoRoute: "no hay ruta por carretera entre esos dos puntos",
      kmPartial: "Uno de los puntos no se ha reconocido con exactitud. Revisa los nombres antes de enviar la oferta.",
      kmCalcOff: "Este curso no tiene configurado el cálculo por carretera. Introduce los kilómetros a mano.",
      kmCalcErr: "No se ha podido calcular la ruta ({e}). Introduce los kilómetros a mano.",
      freeNote: "Origen libre: las paradas de esta ruta ya no sirven, así que la distancia la pones tú.",
      needKm: "la distancia en km",
      lines: "Partidas", add: "+ Añadir partida", samples: "Cargar 3 casos", clear: "Vaciar",
      line: "Partida", desc: "Descripción", type: "Palé", eur: "Europeo 1,2 × 0,8", ind: "Americano 1,2 × 1,0", cus: "Otra medida",
      n: "Palés", w: "Ancho m", l: "Largo m", h: "Alto m", kg: "kg / palé", stack: "Remontable", pickup: "Recogida", delivery: "Entrega", remove: "Eliminar",
      summary: "Tu cotización", basis: { gross: "BRUTO", ldm: "METROS", vol: "VOLUMEN" },
      cols: ["#", "m lin.", "Kg brutos", "Tasable", "Transp.", "Recog.", "Entrega", "Total"],
      linehaul: "Transporte (terminal–terminal)", fuel: "Recargo de combustible", coll: "Recogidas", deliv: "Entregas", total: "Total sin IVA",
      cap: "Comprobación del semirremolque de 13,6 m", capLdm: "Metros lineales", capKg: "Carga útil", fitsOk: "Todo el envío cabe en un semirremolque.",
      fitsNo: "El envío no cabe en un semirremolque: divídelo o cotiza un camión completo.",
      fitsNoLdm: "No cabe: el envío se pasa de metros lineales.",
      fitsNoKg: "No cabe: el envío se pasa de carga útil.",
      fitsNoBoth: "No cabe: se pasa de metros lineales y de carga útil.",
      takes: "Play Haulier acepta la partida {on} en este semirremolque. Para un segundo: {off}.",
      takesNone: "Ni la primera partida cabe por sí sola.", ftl: "Camión completo (FTL) en esta ruta", ftlBetter: "Para este envío sale más barato un camión completo que el grupaje ({d} menos).",
      ltlBetter: "El grupaje es {d} más barato que un camión completo.", warnH: "Partida {i}: la altura supera la del semirremolque (o no se puede remontar).", warnS: "Partida {i}: la medida del palé no cabe en el semirremolque.",
      submit: "Enviar solicitud de cotización", toSim: "Cargar en el simulador", print: "Imprimir / PDF",
      need: "Completa: {f}.", fEmail: "un email válido", fPin: "PIN del curso", fName: "tu nombre", fCompany: "empresa cliente",
      sending: "Enviando…", sent: "Cotización {r} guardada.", sentMail: "La cotización se ha enviado a {e} con tu formador en copia.",
      demoMail: "Modo vista previa: todavía no se envía ningún correo. Este es el email que recibirán el alumno y el formador.", viewMail: "Ver email", newReq: "Nueva solicitud",
      err: "No se ha podido enviar: {e}", errPin: "el PIN del curso no está activo", toSimOk: "Partidas añadidas a Carga y viaje.",
      tariffNote: "Tarifa: {t}. Precios sin IVA. Cada partida es un envío de grupaje independiente.",
      tBasic: "minitarifa didáctica", tZoned: "tarifa por zonas", tCustom: "tarifa personalizada", rateCard: "Ver la tarifa",
      wsEyebrow: "Hoja de trabajo", wsTitle: "Tú calculas, tú tarificas",
      wsLead: "Haz cada operación y comprueba. La comprobación indica qué pasos están bien sin mostrar el resultado. La solución es voluntaria.",
      wsData: "Datos de la partida", wsFrom: "Usar una partida de mi cotización", wsNew: "Caso nuevo",
      s1: "1 · Los tres pesos", s2: "2 · Tarifa e importes",
      steps: [["ldm", "Metros lineales (m)", "Palés × {a} (europeo) o × {b} (americano)."], ["kgldm", "Equivalente de metros lineales (kg)", "Metros lineales × {c}."],
        ["m3", "Volumen (m³)", "Ancho × largo × alto × palés."], ["kgm3", "Equivalente de volumen (kg)", "Volumen sin redondear × {d}."],
        ["gross", "Peso bruto (kg)", "Kg por palé × palés."], ["chg", "Peso tasable (kg)", "El mayor de los tres pesos."],
        ["lh", "Tarifa terminal–terminal (€/kg)", "Tramo del peso tasable."], ["lo", "Tarifa recogida / entrega (€/kg)", "Tramo del peso tasable; la misma para los dos servicios."],
        ["transport", "Transporte (€)", "Kg tasables × tarifa. Mínimo {m1} €."], ["pickup", "Recogida (€)", "Kg tasables × tarifa local. Mínimo {m2} €. Si no se incluye: 0."],
        ["delivery", "Entrega (€)", "Kg tasables × tarifa local. Mínimo {m2} €. Si no se incluye: 0."], ["total", "Total (€)", "Transporte + recogida + entrega."]],
      pickRate: "Elige una tarifa", yours: "Tu resultado", check: "Comprobar mis cálculos", solve: "Ver solución", hide: "Ocultar solución", erase: "Borrar respuestas",
      ok: "✓ Correcto", ko: "Revisa este paso", miss: "Pendiente", score: "{o} de {a} pasos correctos.", all: "Todos los pasos son correctos. ¡Muy bien!",
      wsSend: "Enviar mi resultado al formador", wsSent: "Resultado {r} enviado.", numHint: "Números sin separador de miles. Coma o punto decimal. Redondea los importes finales a 2 decimales.",
      solT: "Solución razonada",
      admEyebrow: "Herramientas del formador", admTitle: "Tarifa y base de datos de cotizaciones",
      tariff: "Tarifa", preset: "Plantilla", pBasic: "Básica · minitarifa de aula", pZoned: "Por zonas · distancia y combustible", pCustom: "Personalizada",
      coefs: "Conversores", ldmEur: "m lineales por palé europeo", ldmInd: "m lineales por palé americano", kgLdm: "kg por metro lineal", kgM3: "kg por m³",
      lhBands: "Tramos terminal–terminal (€/kg)", loBands: "Tramos recogida / entrega (€/kg)", upTo: "Hasta kg", above: "Más de", rate: "€/kg", minLh: "Mínimo transporte €", minLo: "Mínimo por servicio €",
      zones: "Zonas por distancia (factor sobre el transporte)", useZones: "Usar zonas por distancia", upToKm: "Hasta km", factor: "Factor", fuelPct: "Recargo combustible %",
      save: "Guardar tarifa", reset: "Volver a la plantilla", export: "Exportar JSON", saved: "Tarifa guardada. Las nuevas cotizaciones la usan.",
      db: "Base de datos de cotizaciones", dbLive: "Conectada a Google Sheet", dbDemo: "Modo vista previa · las cotizaciones se quedan en este navegador",
      dbUrl: "URL de la aplicación web de Apps Script (…/exec)", dbSave: "Conectar", dbKey: "Clave del formador", dbPin: "PIN del curso (vacío = todos)", dbLoad: "Cargar cotizaciones", dbCsv: "Exportar CSV",
      dbClear: "Borrar datos de prueba", dbEmpty: "Todavía no hay cotizaciones.", dbCols: ["Ref.", "Fecha", "Alumno", "Equipo", "Cliente", "Ruta", "Partidas", "Kg brutos", "Total €"],
      setup: "Cómo conectar la Google Sheet: backend/SETUP.md (Apps Script, 10 minutos)."
    }
  };

  /* ---------------- shared state ---------------- */
  const tariff = () => { const t = get("tariff", null); try { return t ? T.validate(t) : T.clone(T.PRESETS.basic); } catch (e) { return T.clone(T.PRESETS.basic); } };
  const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const blankLine = i => ({ desc: "", type: "EUR", n: 2, w: 0.8, l: 1.2, h: 1, kg: 400, stack: false, pickup: true, delivery: true, _k: Date.now() + i });
  const SAMPLES = [
    { desc: "Spare parts", type: "EUR", n: 2, w: 0.8, l: 1.2, h: 1, kg: 400, stack: false, pickup: true, delivery: true },
    { desc: "Furniture (light, bulky)", type: "IND", n: 2, w: 1, l: 1.2, h: 2.5, kg: 600, stack: false, pickup: true, delivery: true },
    { desc: "Canned food", type: "EUR", n: 2, w: 0.8, l: 1.2, h: 1, kg: 1000, stack: false, pickup: true, delivery: true }
  ];
  let req = get("qreq", null);
  if (!req || !Array.isArray(req.lines)) req = { company: "", omode: 0, oname: "", occ: "", dest: -1, cname: "", dcc: "", ckm: 500, kmSrc: "manual", date: isoDay(plus(2)), lines: [blankLine(0)] };
  /* quotations saved before free origin/destination existed */
  if (req.omode == null) { req.omode = 0; req.oname = ""; req.occ = ""; req.dcc = ""; req.kmSrc = "manual"; }
  /* A free origin and a route stop cannot go together: the stop's km are measured from
     the route's own origin. Settle it once here, and write it back, so what is stored is
     never contradictory. (saveReq is declared further down, hence set() directly.) */
  if (req.omode === -2 && req.dest !== -2) { req.dest = -2; set("qreq", req); }
  const who = () => ({ student: get("name", ""), team: get("team", ""), email: get("mail", ""), pin: get("pin", "") });
  const saveReq = () => set("qreq", req);

  /* ---------------- formatting ---------------- */
  function F(lang) {
    const loc = lang === "es" ? "es-ES" : "en-GB";
    const f = (n, d = 0) => (+n || 0).toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d });
    return { f, eur: n => f(n, 2) + " €", r3: n => f(n, 3) };
  }
  const tpl = (s, v) => { for (const k in v) s = s.split("{" + k + "}").join(v[k]); return s; };

  /* =========================================================
     QUOTE DESK (request + worksheet)
     ========================================================= */
  function mount(root, opts) {
    const o = Object.assign({ source: "cargoflow", worksheet: true, compare: null, tab: "req" }, opts);
    const L = () => S[o.lang()] || S.en;
    let tab = o.tab, result = null, ws = { line: Object.assign({}, SAMPLES[0]), ans: {}, checked: false, sol: false, msg: "" };

    const stops = () => o.stops();
    /* Origin: the route's own, or one the student types. */
    const orig = () => {
      if (req.omode === -2) return { name: (req.oname || "").trim() || "—", cc: req.occ || "" };
      const or = o.origin(); return { name: or.name, cc: or.cc };
    };
    /* Destination. The stops of a route carry km measured FROM THAT ROUTE'S ORIGIN,
       so as soon as the origin is a free one they stop meaning anything: force a free
       destination too, with its own distance. */
    const dest = () => {
      const st = stops();
      if (req.omode === -2 && req.dest !== -2) req.dest = -2;
      if (req.dest === -2) return { name: (req.cname || "").trim() || "—", cc: req.dcc || "", km: Math.max(0, num(req.ckm, 0)) };
      if (req.dest >= 0 && req.dest < st.length) return { name: st[req.dest].name, cc: st[req.dest].cc, km: st[req.dest].km };
      const last = st[st.length - 1]; req.dest = st.length - 1; return { name: last.name, cc: last.cc, km: last.km };
    };
    /* Where the kilometres came from — it must travel with the offer. */
    const kmSource = () => (req.dest === -2 ? (req.kmSrc === "calc" ? "calc" : "manual") : "route");
    /* A calculated distance always says which profile produced it: the Routes API only
       offers its truck mode in the United States and Japan, so in Europe it is a car
       profile and the student must be told it is an estimate, not truck routing. */
    const kmLabel = l => {
      const s = kmSource();
      if (s === "route") return l.kmFromRoute;
      if (s === "manual") return l.kmManual;
      return l.kmCalc + (req.kmProf === "car" ? " · " + l.kmCarEst : "");
    };

    function render() {
      const l = L();
      root.innerHTML = `
      <div class="qd-tabs" role="tablist">
        <button type="button" role="tab" data-qtab="req" aria-selected="${tab === "req"}"><span class="ic">€</span>${esc(l.tabReq)}</button>
        ${o.worksheet ? `<button type="button" role="tab" data-qtab="ws" aria-selected="${tab === "ws"}"><span class="ic">✎</span>${esc(l.tabWs)}</button>` : ""}
        ${o.compare ? `<button type="button" role="tab" data-qtab="cmp" aria-selected="${tab === "cmp"}"><span class="ic">⇄</span>${esc(l.tabCmp)}</button>` : ""}
      </div>
      <div class="qd-panel" id="qd-req" ${tab === "req" ? "" : "hidden"}></div>
      <div class="qd-panel" id="qd-ws" ${tab === "ws" ? "" : "hidden"}></div>
      <div class="qd-panel" id="qd-cmp" ${tab === "cmp" ? "" : "hidden"}></div>
      <dialog class="qd-dlg" id="qd-dlg"><div class="qd-dlg-head"><b id="qd-dlg-t"></b><button type="button" class="btn sm" data-qact="close">✕</button></div><div id="qd-dlg-b"></div></dialog>`;
      renderReq(); if (o.worksheet) renderWs();
      if (o.compare && tab === "cmp") o.compare(root.querySelector("#qd-cmp"));
    }

    /* ---------- request ---------- */
    function renderReq() {
      const l = L(), w = who(), st = stops(), d = dest(), el = root.querySelector("#qd-req");
      if (result) { el.innerHTML = successHtml(); return; }
      const opt = (v, txt, cur) => `<option value="${v}" ${String(v) === String(cur) ? "selected" : ""}>${esc(txt)}</option>`;
      el.innerHTML = `
      <div class="qd-grid">
        <form class="qd-form" id="qd-form" autocomplete="off" novalidate>
          <fieldset class="card qd-box"><legend><span class="qd-n">1</span>${esc(l.who)}</legend>
            <div class="qd-fields">
              <label class="span2">${esc(l.company)}<input data-qf="company" value="${esc(req.company)}" placeholder="Autoparts Bidasoa S.L."></label>
              <label>${esc(l.student)}<input data-qw="name" value="${esc(w.student)}"></label>
              <label>${esc(l.team)}<input data-qw="team" value="${esc(w.team)}"></label>
              <label>${esc(l.email)}<input data-qw="mail" type="email" inputmode="email" value="${esc(w.email)}" placeholder="name@school.eu"></label>
              <label>${esc(l.pin)}<input data-qw="pin" inputmode="numeric" maxlength="8" value="${esc(w.pin)}" placeholder="••••"><small>${esc(l.pinHint)}</small></label>
            </div></fieldset>
          <fieldset class="card qd-box"><legend><span class="qd-n">2</span>${esc(l.route)}</legend>
            <div class="qd-fields">
              <label>${esc(l.origin)}<select data-qf="omode">${opt(0, `${o.origin().name}${o.origin().cc ? " (" + o.origin().cc + ")" : ""} · ${l.originRoute}`, req.omode)}${opt(-2, l.originCustom, req.omode)}</select></label>
              ${req.omode === -2 ? `<label>${esc(l.customOName)}<input data-qf="oname" value="${esc(req.oname)}" placeholder="Irun"></label><label>${esc(l.ccLabel)}<input data-qf="occ" maxlength="2" value="${esc(req.occ)}" placeholder="ES"></label>` : ""}
              ${req.omode === -2 ? "" : `<label>${esc(l.dest)}<select data-qf="dest">${st.map((s, i) => opt(i, `${s.name}${s.cc ? " (" + s.cc + ")" : ""} · ${F(o.lang()).f(s.km)} km`, req.dest)).join("")}${opt(-2, l.custom, req.dest)}</select></label>`}
              ${req.dest === -2 ? `<label>${esc(l.customName)}<input data-qf="cname" value="${esc(req.cname)}" placeholder="Frankfurt"></label><label>${esc(l.ccLabel)}<input data-qf="dcc" maxlength="2" value="${esc(req.dcc)}" placeholder="DE"></label>
              <label>${esc(l.customKm)}<input data-qf="ckm" type="number" min="1" max="5000" value="${esc(req.ckm)}"><small>${esc(l.kmSrcL)}: ${esc(kmLabel(l))}</small></label>
              <div class="span2 qd-actions"><button type="button" class="btn sm" data-qact="calckm">${esc(l.kmCalcBtn)}</button><span class="small" id="qd-kmmsg" aria-live="polite"></span></div>` : ""}
              ${req.omode === -2 ? `<p class="small span2">${esc(l.freeNote)}</p>` : ""}
              <label>${esc(l.loadDate)}<input data-qf="date" type="date" value="${esc(req.date)}"></label>
            </div></fieldset>
          <fieldset class="card qd-box"><legend><span class="qd-n">3</span>${esc(l.lines)} <span class="qd-count">${req.lines.length}</span></legend>
            <div class="qd-lines">${req.lines.map((x, i) => lineHtml(x, i)).join("")}</div>
            <div class="qd-actions"><button type="button" class="btn primary sm" data-qact="add">${esc(l.add)}</button><button type="button" class="btn sm" data-qact="samples">${esc(l.samples)}</button><button type="button" class="btn sm ghost-ink" data-qact="clear">${esc(l.clear)}</button></div>
          </fieldset>
        </form>
        <aside class="qd-side"><div class="card qd-sum" id="qd-sum"></div></aside>
      </div>`;
      renderSum();
    }
    function lineHtml(x, i) {
      const l = L(), cus = x.type === "CUSTOM";
      return `<div class="qd-line" data-li="${i}">
        <div class="qd-line-head"><span class="qd-chip">${esc(l.line)} ${i + 1}</span><input class="qd-desc" data-lk="desc" value="${esc(x.desc)}" placeholder="${esc(l.desc)}" aria-label="${esc(l.desc)}">
          ${req.lines.length > 1 ? `<button type="button" class="qd-x" data-qact="rm" data-i="${i}" aria-label="${esc(l.remove)}">✕</button>` : ""}</div>
        <div class="qd-line-grid">
          <label>${esc(l.type)}<select data-lk="type"><option value="EUR" ${x.type === "EUR" ? "selected" : ""}>${esc(l.eur)}</option><option value="IND" ${x.type === "IND" ? "selected" : ""}>${esc(l.ind)}</option><option value="CUSTOM" ${cus ? "selected" : ""}>${esc(l.cus)}</option></select></label>
          <label>${esc(l.n)}<input data-lk="n" type="number" min="1" max="66" step="1" value="${esc(x.n)}"></label>
          <label>${esc(l.w)}<input data-lk="w" type="number" min="0.1" step="0.01" value="${esc(x.w)}" ${cus ? "" : "readonly tabindex=-1"}></label>
          <label>${esc(l.l)}<input data-lk="l" type="number" min="0.1" step="0.01" value="${esc(x.l)}" ${cus ? "" : "readonly tabindex=-1"}></label>
          <label>${esc(l.h)}<input data-lk="h" type="number" min="0.1" max="3" step="0.01" value="${esc(x.h)}"></label>
          <label>${esc(l.kg)}<input data-lk="kg" type="number" min="1" step="1" value="${esc(x.kg)}"></label>
        </div>
        <div class="qd-toggles">
          <label class="tog"><input type="checkbox" data-lk="pickup" ${x.pickup ? "checked" : ""}><span>${esc(l.pickup)}</span></label>
          <label class="tog"><input type="checkbox" data-lk="delivery" ${x.delivery ? "checked" : ""}><span>${esc(l.delivery)}</span></label>
          <label class="tog"><input type="checkbox" data-lk="stack" ${x.stack ? "checked" : ""}><span>${esc(l.stack)}</span></label>
          <span class="qd-line-out" id="qd-lo-${i}"></span>
        </div></div>`;
    }
    function tariffName(c) { const l = L(); return c.id === "basic" ? l.tBasic : c.id === "zoned" ? l.tZoned : l.tCustom; }
    function renderSum() {
      const l = L(), fm = F(o.lang()), cfg = tariff(), d = dest(), q = T.quote(req.lines, d.km, cfg), el = root.querySelector("#qd-sum"); if (!el) return;
      q.rows.forEach((r, i) => { const s = root.querySelector("#qd-lo-" + i); if (s) s.innerHTML = `${fm.f(r.chg)} kg <span class="chip ${r.basis}">${esc(l.basis[r.basis])}</span> · <b>${fm.eur(r.total)}</b>`; });
      const pct = (v, m) => Math.min(100, v / m * 100);
      /* Which consignments actually travel. "Split it" is not an answer: the forwarder
         needs to know what Play Haulier is accepting. Greedy in the order the student
         entered them, which is the order a traffic office would load them. */
      const splitLoad = () => {
        let ldm = 0, kg = 0; const on = [], off = [];
        q.rows.forEach((r, i) => {
          if (ldm + r.ldm <= cfg.trailer.L + 1e-9 && kg + r.gross <= cfg.trailer.payload) { ldm += r.ldm; kg += r.gross; on.push(i + 1); }
          else off.push(i + 1);
        });
        return { on, off };
      };
      const bar = (lab, v, m, unit, dec) => `<div class="qd-bar ${v > m ? "bad" : v > m * .9 ? "warn" : ""}"><div class="qd-bar-l"><span>${esc(lab)}</span><b>${fm.f(v, dec)} / ${fm.f(m, dec)} ${unit}</b></div><i><s style="width:${pct(v, m)}%"></s></i></div>`;
      const warns = []; q.rows.forEach((r, i) => { if (r.warn.includes("height")) warns.push(tpl(l.warnH, { i: i + 1 })); if (r.warn.includes("size")) warns.push(tpl(l.warnS, { i: i + 1 })); });
      const ftlCmp = q.ftl ? (q.ftl.total < q.tot.total ? `<div class="qd-note amber">${esc(tpl(l.ftlBetter, { d: fm.eur(q.tot.total - q.ftl.total) }))}</div>` : `<p class="small">${esc(tpl(l.ltlBetter, { d: fm.eur(q.ftl.total - q.tot.total) }))}</p>`) : "";
      el.innerHTML = `
        <div class="qd-sum-head"><span class="eyebrow">${esc(l.summary)}</span><div class="qd-route">${esc(orig().name)} <span>→</span> ${esc(d.name)}${d.km ? ` <em>${fm.f(d.km)} km</em>` : ""}</div>
          <p class="small">${esc(l.kmSrcL)}: ${esc(kmLabel(l))}</p></div>
        <div class="qd-total"><span>${esc(l.total)}</span><b>${fm.eur(q.tot.total)}</b></div>
        <div class="tbl-wrap qd-tbl"><table><thead><tr>${l.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>
          ${q.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${fm.f(r.ldm, 2)}</td><td>${fm.f(r.gross)}</td><td><b>${fm.f(r.chg)}</b><span class="dotb ${r.basis}" title="${esc(l.basis[r.basis])}"></span></td><td>${fm.eur(r.transport + r.fuel)}</td><td>${fm.eur(r.pickup)}</td><td>${fm.eur(r.delivery)}</td><td><b>${fm.eur(r.total)}</b></td></tr>`).join("")}
        </tbody></table></div>
        <dl class="kv qd-kv"><dt>${esc(l.linehaul)}</dt><dd>${fm.eur(q.tot.transport)}</dd>${q.tot.fuel ? `<dt>${esc(l.fuel)} ${fm.f(cfg.fuelPct, 1)} %</dt><dd>${fm.eur(q.tot.fuel)}</dd>` : ""}<dt>${esc(l.coll)}</dt><dd>${fm.eur(q.tot.pickup)}</dd><dt>${esc(l.deliv)}</dt><dd>${fm.eur(q.tot.delivery)}</dd></dl>
        <div class="qd-cap"><span class="qd-cap-t">${esc(l.cap)}</span>${bar(l.capLdm, q.tot.ldm, cfg.trailer.L, "m", 2)}${bar(l.capKg, q.tot.gross, cfg.trailer.payload, "kg", 0)}
          <p class="small ${q.fits.ldm && q.fits.kg ? "okc" : "badc"}">${esc(q.fits.ldm && q.fits.kg ? l.fitsOk
            : !q.fits.ldm && !q.fits.kg ? l.fitsNoBoth : !q.fits.ldm ? l.fitsNoLdm : l.fitsNoKg)}</p>
          ${(q.fits.ldm && q.fits.kg) ? "" : ((sp) => `<p class="small">${esc(sp.on.length ? tpl(l.takes, { on: sp.on.join(", "), off: sp.off.join(", ") }) : l.takesNone)}</p>`)(splitLoad())}</div>
        ${q.ftl ? `<div class="qd-ftl"><span>${esc(l.ftl)}</span><b>${fm.eur(q.ftl.total)}</b></div>` : ""}${ftlCmp}
        ${warns.map(w => `<div class="qd-note bad">${esc(w)}</div>`).join("")}
        <div class="qd-cta"><button type="button" class="btn primary block" data-qact="submit">${esc(l.submit)} →</button>
          <div class="row">${o.onToSim ? `<button type="button" class="btn sm" data-qact="tosim">${esc(l.toSim)}</button>` : ""}<button type="button" class="btn sm" data-qact="print">${esc(l.print)}</button></div>
          <p class="small qd-msg" id="qd-msg" aria-live="polite"></p></div>
        <p class="small qd-tn">${esc(tpl(l.tariffNote, { t: tariffName(cfg) }))} · <a href="#" data-qact="rates">${esc(l.rateCard)}</a></p>`;
    }
    function successHtml() {
      const l = L(), fm = F(o.lang()), r = result;
      return `<div class="card qd-done"><div class="qd-done-ic">✓</div><span class="eyebrow">${esc(l.reqEyebrow)}</span><h3>${esc(tpl(l.sent, { r: r.ref }))}</h3>
        <p class="lead">${r.demo ? esc(l.demoMail) : esc(tpl(l.sentMail, { e: r.email }))}</p>
        <div class="qd-total big"><span>${esc(l.total)}</span><b>${fm.eur(r.total)}</b></div>
        <div class="row" style="justify-content:center">${r.demo ? `<button type="button" class="btn primary" data-qact="mail">${esc(l.viewMail)}</button>` : ""}<button type="button" class="btn" data-qact="again">${esc(l.newReq)}</button></div></div>`;
    }
    function rateCardHtml(cfg) {
      const l = L(), fm = F(o.lang());
      const rows = tbl => tbl.map((r, i) => `<tr><td>${r[0] == null ? `${esc(l.above)} ${fm.f(tbl[i - 1] ? tbl[i - 1][0] : 0)} kg` : `≤ ${fm.f(r[0])} kg`}</td><td>${fm.r3(r[1])} €/kg</td></tr>`).join("");
      return `<p class="small">${esc(l.kgLdm)}: <b>${fm.f(cfg.kgPerLdm)}</b> · ${esc(l.kgM3)}: <b>${fm.f(cfg.kgPerM3)}</b> · ${esc(l.ldmEur)}: <b>${fm.f(cfg.ldmPerPallet.EUR, 2)}</b> · ${esc(l.ldmInd)}: <b>${fm.f(cfg.ldmPerPallet.IND, 2)}</b></p>
        <div class="grid2" style="margin-top:12px"><div><h4>${esc(l.lhBands)}</h4><table class="qd-rt"><tbody>${rows(cfg.linehaul)}</tbody></table><p class="small">${esc(l.minLh)}: ${fm.eur(cfg.linehaulMin)}</p></div>
        <div><h4>${esc(l.loBands)}</h4><table class="qd-rt"><tbody>${rows(cfg.local)}</tbody></table><p class="small">${esc(l.minLo)}: ${fm.eur(cfg.localMin)}</p></div></div>
        ${cfg.zones ? `<h4 style="margin-top:12px">${esc(l.zones)}</h4><table class="qd-rt"><tbody>${cfg.zones.map((z, i) => `<tr><td>${z[0] == null ? `> ${fm.f(cfg.zones[i - 1][0])} km` : `≤ ${fm.f(z[0])} km`}</td><td>× ${fm.f(z[1], 2)}</td></tr>`).join("")}</tbody></table><p class="small">${esc(l.fuelPct)}: ${fm.f(cfg.fuelPct, 1)} %</p>` : ""}`;
    }
    function dialog(title, html) { const dl = root.querySelector("#qd-dlg"); root.querySelector("#qd-dlg-t").textContent = title; root.querySelector("#qd-dlg-b").innerHTML = html; try { dl.showModal(); } catch (e) { dl.setAttribute("open", ""); } }

    /* Road kilometres between the two free points. The routing provider's key lives in
       the Apps Script, never in this page, so the browser only ever asks our own backend.
       With no backend configured there is nothing to ask and the student types the km. */
    async function calcKm() {
      const l = L(), m = root.querySelector("#qd-kmmsg"); if (!m) return;
      const a = orig(), b = dest();
      if (!B.distance || !B.live()) { m.textContent = l.kmCalcOff; m.className = "small badc"; return; }
      if (a.name === "—" || b.name === "—") { m.textContent = tpl(l.kmCalcErr, { e: l.needKm }); m.className = "small badc"; return; }
      m.textContent = l.kmCalcing; m.className = "small";
      try {
        const res = await B.distance({ name: a.name, cc: a.cc }, { name: b.name, cc: b.cc });
        req.ckm = Math.max(1, Math.round(res.km)); req.kmSrc = "calc";
        req.kmProf = res.profile || ""; req.kmPartial = !!res.partialMatch;
        saveReq(); renderReq();
        if (req.kmPartial) { const m2 = root.querySelector("#qd-kmmsg"); if (m2) { m2.textContent = l.kmPartial; m2.className = "small badc"; } }
      } catch (err) {
        /* The course has no routing key configured — that is a setup state, not an error. */
        const k = err.message === "no-key" || err.message === "no-backend";
        m.textContent = k ? l.kmCalcOff : tpl(l.kmCalcErr, { e: err.message === "no-route" ? l.kmNoRoute : err.message });
        m.className = "small badc";
      }
    }

    async function submit() {
      const l = L(), w = who(), msg = root.querySelector("#qd-msg"), miss = [];
      if (!req.company.trim()) miss.push(l.fCompany); if (!w.student.trim()) miss.push(l.fName);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(w.email)) miss.push(l.fEmail); if (!String(w.pin).trim()) miss.push(l.fPin);
      const d0 = dest();
      if (d0.km <= 0) miss.push(l.needKm);
      if (miss.length) { msg.textContent = tpl(l.need, { f: miss.join(", ") }); msg.className = "small qd-msg badc"; return; }
      const d = d0, or = orig(), cfg = tariff(), q = T.quote(req.lines, d.km, cfg);
      const payload = { pin: w.pin, student: w.student, team: w.team, email: w.email, company: req.company,
        origin: or.name, originCc: or.cc, destination: d.name, destinationCc: d.cc,
        km: d.km, kmSource: kmSource(), kmProfile: kmSource() === "calc" ? (req.kmProf || "") : "",
        loadDate: req.date, lines: req.lines.map(x => T.norm(x)), lang: o.lang(), source: o.source, total: q.tot.total, tariffId: cfg.id || "custom" };
      msg.textContent = l.sending; msg.className = "small qd-msg";
      try {
        const res = await B.submit("quote", payload);
        result = { ref: res.ref, demo: !!res.demo, email: w.email, total: res.total != null ? res.total : q.tot.total, payload, q };
        renderReq(); root.scrollIntoView?.({ block: "start", behavior: "smooth" });
      } catch (e) { msg.textContent = tpl(l.err, { e: /pin/.test(e.message) ? l.errPin : e.message }); msg.className = "small qd-msg badc"; }
    }

    /* ---------- worksheet ---------- */
    function wsTarget(cfg) { const r = T.priceLine(ws.line, 0, Object.assign({}, cfg, { zones: null, fuelPct: 0 })); return { r, v: { ldm: r.ldm, kgldm: r.kgLdm, m3: r.m3, kgm3: r.kgM3, gross: r.gross, chg: r.chg, lh: r.lhBase, lo: r.loRate, transport: r.transport, pickup: r.pickup, delivery: r.delivery, total: r.total } }; }
    function renderWs() {
      const l = L(), fm = F(o.lang()), cfg = tariff(), el = root.querySelector("#qd-ws"); if (!el) return;
      const x = ws.line, cus = x.type === "CUSTOM";
      const hint = h => tpl(h, { a: fm.f(cfg.ldmPerPallet.EUR, 2), b: fm.f(cfg.ldmPerPallet.IND, 2), c: fm.f(cfg.kgPerLdm), d: fm.f(cfg.kgPerM3), m1: fm.f(cfg.linehaulMin), m2: fm.f(cfg.localMin) });
      const field = ([k, lab, h]) => {
        const rates = k === "lh" ? cfg.linehaul.map(r => r[1]) : k === "lo" ? cfg.local.map(r => r[1]) : null;
        const inp = rates ? `<select data-wa="${k}"><option value="">${esc(l.pickRate)}</option>${rates.map(v => `<option value="${v}" ${String(ws.ans[k]) === String(v) ? "selected" : ""}>${fm.r3(v)} €/kg</option>`).join("")}</select>`
          : `<input data-wa="${k}" inputmode="decimal" placeholder="${esc(l.yours)}" value="${esc(ws.ans[k] || "")}" autocomplete="off">`;
        return `<label class="qd-ans" id="wa-${k}">${esc(lab)}${inp}<small>${esc(hint(h))}</small><span class="fb" aria-live="polite"></span></label>`;
      };
      const linesOpt = req.lines.map((y, i) => `<option value="${i}">${esc(l.line)} ${i + 1}${y.desc ? " · " + esc(y.desc) : ""}</option>`).join("");
      el.innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(l.wsEyebrow)}</span><h3 class="qd-h">${esc(l.wsTitle)}</h3><p class="lead">${esc(l.wsLead)}</p></div>
        <div class="card qd-box"><div class="row" style="justify-content:space-between"><h4>${esc(l.wsData)}</h4>
          <div class="row"><select id="ws-from" aria-label="${esc(l.wsFrom)}"><option value="">${esc(l.wsFrom)}</option>${linesOpt}</select><button type="button" class="btn sm" data-qact="wsnew">${esc(l.wsNew)}</button></div></div>
          <div class="qd-line-grid" style="margin-top:12px">
            <label>${esc(l.type)}<select data-wl="type"><option value="EUR" ${x.type === "EUR" ? "selected" : ""}>${esc(l.eur)}</option><option value="IND" ${x.type === "IND" ? "selected" : ""}>${esc(l.ind)}</option><option value="CUSTOM" ${cus ? "selected" : ""}>${esc(l.cus)}</option></select></label>
            <label>${esc(l.n)}<input data-wl="n" type="number" min="1" step="1" value="${esc(x.n)}"></label>
            <label>${esc(l.w)}<input data-wl="w" type="number" step="0.01" value="${esc(x.w)}" ${cus ? "" : "readonly tabindex=-1"}></label>
            <label>${esc(l.l)}<input data-wl="l" type="number" step="0.01" value="${esc(x.l)}" ${cus ? "" : "readonly tabindex=-1"}></label>
            <label>${esc(l.h)}<input data-wl="h" type="number" step="0.01" value="${esc(x.h)}"></label>
            <label>${esc(l.kg)}<input data-wl="kg" type="number" step="1" value="${esc(x.kg)}"></label></div>
          <div class="qd-toggles"><label class="tog"><input type="checkbox" data-wl="pickup" ${x.pickup ? "checked" : ""}><span>${esc(l.pickup)}</span></label><label class="tog"><input type="checkbox" data-wl="delivery" ${x.delivery ? "checked" : ""}><span>${esc(l.delivery)}</span></label></div></div>
        <div class="card qd-box"><h4>${esc(l.s1)}</h4><div class="qd-ansgrid">${l.steps.slice(0, 6).map(field).join("")}</div>
          <h4 style="margin-top:18px">${esc(l.s2)}</h4><div class="qd-ansgrid">${l.steps.slice(6).map(field).join("")}</div>
          <p class="small" style="margin-top:12px">${esc(l.numHint)}</p>
          <div class="qd-actions"><button type="button" class="btn primary" data-qact="wscheck">${esc(l.check)}</button><button type="button" class="btn" data-qact="wssol">${esc(ws.sol ? l.hide : l.solve)}</button><button type="button" class="btn ghost-ink" data-qact="wserase">${esc(l.erase)}</button>
            <button type="button" class="btn" data-qact="wssend" id="ws-send" ${ws.checked ? "" : "hidden"}>${esc(l.wsSend)}</button></div>
          <p class="qd-review" id="ws-review" role="status"></p><div class="qd-sol" id="ws-sol" ${ws.sol ? "" : "hidden"}></div></div>`;
      if (ws.checked) wsCheck(); if (ws.sol) wsSolution();
    }
    function wsClear() { ws.checked = false; root.querySelectorAll(".qd-ans").forEach(a => { a.classList.remove("good", "badv"); a.querySelector(".fb").textContent = ""; }); const r = root.querySelector("#ws-review"); if (r) r.textContent = ""; const s = root.querySelector("#ws-send"); if (s) s.hidden = true; }
    function wsCheck() {
      const l = L(), { v } = wsTarget(tariff()); let ok = 0, all = 0, miss = 0;
      Object.keys(v).forEach(k => { const box = root.querySelector("#wa-" + k); if (!box) return; const raw = String(ws.ans[k] || "").trim(), x = parseFloat(raw.replace(",", ".")), tol = (k === "lh" || k === "lo") ? 1e-6 : 0.011;
        const good = raw !== "" && isFinite(x) && Math.abs(x - v[k]) <= tol; all++; if (good) ok++; if (!raw) miss++;
        box.classList.toggle("good", good); box.classList.toggle("badv", !good); box.querySelector(".fb").textContent = good ? l.ok : raw ? l.ko : l.miss; });
      ws.checked = true; ws.score = { ok, all };
      root.querySelector("#ws-review").innerHTML = ok === all ? `<b class="okc">${esc(l.all)}</b>` : esc(tpl(l.score, { o: ok, a: all }));
      const s = root.querySelector("#ws-send"); if (s) s.hidden = false;
    }
    function wsSolution() {
      const l = L(), fm = F(o.lang()), cfg = tariff(), { r } = wsTarget(cfg), x = r.line, es = o.lang() === "es";
      const per = fm.f(r.perPal, 2);
      root.querySelector("#ws-sol").innerHTML = `<h4>${esc(l.solT)}</h4><ol>
        <li>${es ? "Metros lineales" : "Loading metres"}: ${r.floorPos} × ${per} = <b>${fm.f(r.ldm, 2)} m</b> → × ${fm.f(cfg.kgPerLdm)} = <b>${fm.f(r.kgLdm, 2)} kg</b></li>
        <li>${es ? "Volumen" : "Volume"}: ${fm.f(x.w, 2)} × ${fm.f(x.l, 2)} × ${fm.f(x.h, 2)} × ${x.n} = <b>${fm.f(r.m3, 3)} m³</b> → × ${fm.f(cfg.kgPerM3)} = <b>${fm.f(r.kgM3, 2)} kg</b></li>
        <li>${es ? "Peso bruto" : "Gross weight"}: ${fm.f(x.kg)} × ${x.n} = <b>${fm.f(r.gross, 2)} kg</b></li>
        <li>${es ? "Peso tasable (el mayor)" : "Chargeable weight (highest)"}: <b>${fm.f(r.chg, 2)} kg</b> <span class="chip ${r.basis}">${esc(l.basis[r.basis])}</span></li>
        <li>${es ? "Transporte" : "Linehaul"}: ${fm.f(r.chg, 2)} × ${fm.r3(r.lhBase)} = ${fm.eur(r.chg * r.lhBase)}${r.minHit.transport ? (es ? " → mínimo " : " → minimum ") + fm.eur(cfg.linehaulMin) : ""} = <b>${fm.eur(r.transport)}</b></li>
        <li>${es ? "Recogida / entrega" : "Collection / delivery"}: ${fm.f(r.chg, 2)} × ${fm.r3(r.loRate)} = ${fm.eur(r.chg * r.loRate)}${r.minHit.local ? (es ? " → mínimo " : " → minimum ") + fm.eur(cfg.localMin) : ""} · ${esc(l.pickup)} <b>${fm.eur(r.pickup)}</b> · ${esc(l.delivery)} <b>${fm.eur(r.delivery)}</b></li>
        <li>Total: ${fm.eur(r.transport)} + ${fm.eur(r.pickup)} + ${fm.eur(r.delivery)} = <b>${fm.eur(r.total)}</b></li></ol>`;
    }

    /* ---------- events ---------- */
    root.addEventListener("click", async e => {
      const b = e.target.closest("[data-qtab],[data-qact]"); if (!b || !root.contains(b)) return;
      if (b.dataset.qtab) { tab = b.dataset.qtab; render(); return; }
      const a = b.dataset.qact; if (b.tagName === "A") e.preventDefault();
      if (a === "add") { if (req.lines.length < 20) req.lines.push(blankLine(req.lines.length)); saveReq(); renderReq(); return; }
      if (a === "rm") { req.lines.splice(+b.dataset.i, 1); saveReq(); renderReq(); return; }
      if (a === "samples") { req.lines = SAMPLES.map(x => Object.assign({}, x)); saveReq(); renderReq(); return; }
      if (a === "clear") { req.lines = [blankLine(0)]; saveReq(); renderReq(); return; }
      if (a === "calckm") { calcKm(); return; }
      if (a === "submit") { submit(); return; }
      if (a === "print") { try { print(); } catch (err) {} return; }
      if (a === "tosim") { o.onToSim(req.lines.map(x => T.norm(x)), req.dest); const m = root.querySelector("#qd-msg"); m.textContent = L().toSimOk; m.className = "small qd-msg okc"; return; }
      if (a === "rates") { dialog(L().tariff, rateCardHtml(tariff())); return; }
      if (a === "close") { root.querySelector("#qd-dlg").close?.(); return; }
      if (a === "again") { result = null; renderReq(); return; }
      if (a === "mail") { dialog("Email · " + result.ref, `<div class="qd-mail">${emailPreview(result, o.lang())}</div>`); return; }
      if (a === "wscheck") { wsCheck(); return; }
      if (a === "wssol") { ws.sol = !ws.sol; ws.solViewed = ws.solViewed || ws.sol; renderWs(); return; }
      if (a === "wserase") { ws.ans = {}; ws.sol = false; renderWs(); return; }
      if (a === "wsnew") { const r = () => Math.random(); ws.line = { type: r() < .5 ? "EUR" : "IND", n: 1 + Math.floor(r() * 8), h: Math.round((0.6 + r() * 1.9) * 100) / 100, kg: Math.round(50 + r() * 1100), pickup: r() < .8, delivery: r() < .8 }; ws.line.w = ws.line.type === "IND" ? 1 : 0.8; ws.line.l = 1.2; ws.ans = {}; ws.sol = false; renderWs(); return; }
      if (a === "wssend") { const w = who(), l = L(); try { const res = await B.submit("worksheet", { pin: w.pin, student: w.student, team: w.team, email: w.email, correct: ws.score.ok, total: ws.score.all, solutionViewed: !!ws.solViewed, line: T.norm(ws.line), answers: ws.ans }); root.querySelector("#ws-review").innerHTML += ` · <span class="okc">${esc(tpl(l.wsSent, { r: res.ref }))}</span>`; } catch (err) { root.querySelector("#ws-review").textContent = tpl(l.err, { e: err.message }); } return; }
    });
    const onEdit = e => {
      const el = e.target; if (!root.contains(el)) return;
      if (el.dataset.qf) {
        const k = el.dataset.qf;
        req[k] = (k === "dest" || k === "omode") ? +el.value
          : (k === "occ" || k === "dcc") ? el.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2)
          : el.value;
        /* kilometres typed by hand stop being a calculated distance */
        if (k === "ckm") req.kmSrc = "manual";
        /* a new origin or destination invalidates the distance we had */
        if (k === "oname" || k === "occ" || k === "cname" || k === "dcc") req.kmSrc = "manual";
        /* choosing a free origin drops the route stops with it */
        if (k === "omode" && req.omode === -2) req.dest = -2;
        saveReq();
        if ((k === "dest" || k === "omode") && e.type === "change") { renderReq(); return; }
        renderSum(); return;
      }
      if (el.dataset.qw) { set(el.dataset.qw, el.value.slice(0, 120)); return; }
      if (el.dataset.lk) { const i = +el.closest("[data-li]").dataset.li, x = req.lines[i], k = el.dataset.lk;
        if (el.type === "checkbox") x[k] = el.checked; else if (k === "desc" || k === "type") x[k] = el.value; else x[k] = num(el.value, x[k]);
        if (k === "type" && e.type === "change") { if (x.type === "EUR") { x.w = 0.8; x.l = 1.2; } else if (x.type === "IND") { x.w = 1; x.l = 1.2; } saveReq(); renderReq(); return; }
        saveReq(); renderSum(); return; }
      if (el.dataset.wl) { const k = el.dataset.wl, x = ws.line; if (el.type === "checkbox") x[k] = el.checked; else if (k === "type") x[k] = el.value; else x[k] = num(el.value, x[k]);
        if (k === "type" && e.type === "change") { if (x.type === "EUR") { x.w = 0.8; x.l = 1.2; } else if (x.type === "IND") { x.w = 1; x.l = 1.2; } renderWs(); return; }
        wsClear(); if (ws.sol) wsSolution(); return; }
      if (el.dataset.wa) { ws.ans[el.dataset.wa] = el.value; if (ws.checked) wsClear(); return; }
      if (el.id === "ws-from" && e.type === "change" && el.value !== "") { ws.line = Object.assign({}, req.lines[+el.value]); ws.ans = {}; ws.sol = false; renderWs(); }
    };
    root.addEventListener("input", onEdit); root.addEventListener("change", onEdit);
    root.addEventListener("submit", e => e.preventDefault());

    render();
    return { render, setTab(t) { tab = t; render(); } };
  }

  /* Email shown in preview mode — same content the Apps Script sends. */
  function emailPreview(r, lang) {
    const fm = F(lang), es = lang === "es", p = r.payload, q = r.q;
    const cols = es ? ["#", "Partida", "Palés", "Peso bruto", "Tasable", "Transporte", "Recogida", "Entrega", "Total"] : ["#", "Consignment", "Pallets", "Gross", "Chargeable", "Linehaul", "Collection", "Delivery", "Total"];
    const issued = new Date(), valid = plus(15), fd = d => d.toLocaleDateString(es ? "es-ES" : "en-GB");
    return `<div class="mail-meta"><div><b>${es ? "Para" : "To"}:</b> ${esc(p.email)}</div><div><b>Cc:</b> ${es ? "formador del curso (PIN " : "course trainer (PIN "}${esc(p.pin)})</div>
      <div><b>${es ? "Asunto" : "Subject"}:</b> Play Haulier · ${es ? "Cotización" : "Quotation"} ${esc(r.ref)} · ${esc(p.origin)} → ${esc(p.destination)}</div></div>
      <div class="mail-card"><div class="mail-top">PVL<span>.</span>ONE · Play Haulier<small>${es ? "Cotización de grupaje" : "Groupage quotation"} · ${esc(r.ref)}</small></div>
      <div class="mail-body"><p><b>${es ? "Cliente" : "Customer"}:</b> ${esc(p.company)} · ${esc(p.student)}${p.team ? " (" + esc(p.team) + ")" : ""}<br>
      <b>${es ? "Ruta" : "Route"}:</b> ${esc(p.origin)} → ${esc(p.destination)}${p.km ? " · " + fm.f(p.km) + " km" : ""}<br>
      <b>${es ? "Fecha de carga" : "Loading date"}:</b> ${esc(p.loadDate)} · <b>${es ? "Emitida" : "Issued"}:</b> ${fd(issued)} · <b>${es ? "Válida hasta" : "Valid until"}:</b> ${fd(valid)}</p>
      <div class="tbl-wrap"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${q.rows.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.line.desc) || "—"}</td><td>${x.line.n} ${x.line.type}</td><td>${fm.f(x.gross)} kg</td><td><b>${fm.f(x.chg)} kg</b></td><td>${fm.eur(x.transport + x.fuel)}</td><td>${fm.eur(x.pickup)}</td><td>${fm.eur(x.delivery)}</td><td><b>${fm.eur(x.total)}</b></td></tr>`).join("")}</tbody></table></div>
      ${q.tot.fuel ? `<p class="mail-r">${es ? "Recargo combustible" : "Fuel surcharge"}: ${fm.eur(q.tot.fuel)}</p>` : ""}
      <p class="mail-r mail-tot">${es ? "Total sin IVA" : "Total excl. VAT"}: ${fm.eur(q.tot.total)}</p>
      ${q.ftl ? `<p class="mail-r small">${es ? "Alternativa camión completo (FTL)" : "Full truck alternative (FTL)"}: ${fm.eur(q.ftl.total)}</p>` : ""}
      <p class="small">${es ? "Simulación formativa de Port Virtual Lab. Play Haulier es una empresa ficticia; esta cotización no tiene validez comercial." : "Port Virtual Lab training simulation. Play Haulier is a fictitious company; this quotation has no commercial value."}</p></div></div>`;
  }

  /* =========================================================
     TRAINER PANEL
     ========================================================= */
  function mountAdmin(root, opts) {
    const L = () => S[opts.lang()] || S.en;
    let draft = tariff(), msg = "", dbMsg = "", recs = null;
    function render() {
      const l = L(), fm = F(opts.lang()), c = draft;
      const bandRows = (key) => c[key].map((r, i) => `<tr><td>${r[0] == null ? `<span class="small">${esc(l.above)} ${fm.f(c[key][i - 1] ? c[key][i - 1][0] : 0)}</span>` : `<input data-tb="${key}" data-i="${i}" data-j="0" type="number" min="0" value="${r[0]}">`}</td><td><input data-tb="${key}" data-i="${i}" data-j="1" type="number" step="0.001" min="0" value="${r[1]}"></td></tr>`).join("");
      const zones = c.zones || T.PRESETS.zoned.zones;
      const live = B.live();
      root.innerHTML = `<div class="sec-head"><span class="eyebrow">${esc(l.admEyebrow)}</span><h2>${esc(l.admTitle)}</h2></div>
      <div class="grid2 adm">
        <div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(l.tariff)}</h3>
          <select id="adm-preset" aria-label="${esc(l.preset)}"><option value="basic" ${c.id === "basic" ? "selected" : ""}>${esc(l.pBasic)}</option><option value="zoned" ${c.id === "zoned" ? "selected" : ""}>${esc(l.pZoned)}</option><option value="custom" ${c.id !== "basic" && c.id !== "zoned" ? "selected" : ""}>${esc(l.pCustom)}</option></select></div>
          <h4 class="adm-h">${esc(l.coefs)}</h4>
          <div class="qd-fields four"><label>${esc(l.ldmEur)}<input data-tc="ldmEUR" type="number" step="0.01" value="${c.ldmPerPallet.EUR}"></label><label>${esc(l.ldmInd)}<input data-tc="ldmIND" type="number" step="0.01" value="${c.ldmPerPallet.IND}"></label>
            <label>${esc(l.kgLdm)}<input data-tc="kgPerLdm" type="number" value="${c.kgPerLdm}"></label><label>${esc(l.kgM3)}<input data-tc="kgPerM3" type="number" value="${c.kgPerM3}"></label></div>
          <div class="grid2" style="margin-top:14px"><div><h4 class="adm-h">${esc(l.lhBands)}</h4><table class="adm-t"><thead><tr><th>${esc(l.upTo)}</th><th>${esc(l.rate)}</th></tr></thead><tbody>${bandRows("linehaul")}</tbody></table>
              <label class="adm-min">${esc(l.minLh)}<input data-tc="linehaulMin" type="number" value="${c.linehaulMin}"></label></div>
            <div><h4 class="adm-h">${esc(l.loBands)}</h4><table class="adm-t"><thead><tr><th>${esc(l.upTo)}</th><th>${esc(l.rate)}</th></tr></thead><tbody>${bandRows("local")}</tbody></table>
              <label class="adm-min">${esc(l.minLo)}<input data-tc="localMin" type="number" value="${c.localMin}"></label></div></div>
          <h4 class="adm-h">${esc(l.zones)}</h4><label class="tog"><input type="checkbox" id="adm-zon" ${c.zones ? "checked" : ""}><span>${esc(l.useZones)}</span></label>
          ${c.zones ? `<table class="adm-t" style="margin-top:8px"><thead><tr><th>${esc(l.upToKm)}</th><th>${esc(l.factor)}</th></tr></thead><tbody>${zones.map((z, i) => `<tr><td>${z[0] == null ? `<span class="small">&gt; ${fm.f(zones[i - 1][0])}</span>` : `<input data-tb="zones" data-i="${i}" data-j="0" type="number" value="${z[0]}">`}</td><td><input data-tb="zones" data-i="${i}" data-j="1" type="number" step="0.05" value="${z[1]}"></td></tr>`).join("")}</tbody></table>` : ""}
          <label class="adm-min">${esc(l.fuelPct)}<input data-tc="fuelPct" type="number" step="0.5" value="${c.fuelPct || 0}"></label>
          <div class="qd-actions"><button type="button" class="btn primary" data-aact="save">${esc(l.save)}</button><button type="button" class="btn" data-aact="reset">${esc(l.reset)}</button><button type="button" class="btn" data-aact="export">${esc(l.export)}</button></div>
          <p class="small okc" aria-live="polite">${esc(msg)}</p><textarea id="adm-json" hidden spellcheck="false" aria-label="JSON"></textarea></div>
        <div class="card"><h3>${esc(l.db)}</h3><p class="adm-status ${live ? "on" : ""}"><i></i>${esc(live ? l.dbLive : l.dbDemo)}</p>
          <label class="full">${esc(l.dbUrl)}<div class="row nowrap"><input id="adm-url" value="${esc(B.url())}" placeholder="https://script.google.com/macros/s/…/exec"><button type="button" class="btn sm" data-aact="url">${esc(l.dbSave)}</button></div></label>
          <div class="qd-fields" style="margin-top:10px"><label>${esc(l.dbPin)}<input id="adm-pin" value="${esc(get("admpin", ""))}"></label><label>${esc(l.dbKey)}<input id="adm-key" type="password" value="${esc(get("admkey", ""))}" ${live ? "" : "disabled"}></label></div>
          <div class="qd-actions"><button type="button" class="btn primary sm" data-aact="load">${esc(l.dbLoad)}</button><button type="button" class="btn sm" data-aact="csv" ${recs && recs.length ? "" : "disabled"}>${esc(l.dbCsv)}</button>${live ? "" : `<button type="button" class="btn sm ghost-ink" data-aact="clear">${esc(l.dbClear)}</button>`}</div>
          <p class="small" aria-live="polite">${esc(dbMsg)}</p>
          <div class="tbl-wrap adm-db">${recs == null ? "" : !recs.length ? `<p class="small">${esc(l.dbEmpty)}</p>` : `<table><thead><tr>${l.dbCols.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${recs.map(r => `<tr><td><b>${esc(r.ref)}</b></td><td>${esc(new Date(r.created).toLocaleDateString(opts.lang() === "es" ? "es-ES" : "en-GB"))}</td><td>${esc(r.student)}</td><td>${esc(r.team)}</td><td>${esc(r.company)}</td><td>${esc(r.origin)} → ${esc(r.destination)}</td><td>${Array.isArray(r.lines) ? r.lines.length : esc(r.lines)}</td><td>${fm.f(r.gross != null ? r.gross : (Array.isArray(r.lines) ? T.quote(r.lines, r.km, tariff()).tot.gross : 0))}</td><td><b>${fm.eur(r.total)}</b></td></tr>`).join("")}</tbody></table>`}</div>
          <p class="small" style="margin-top:12px">${esc(l.setup)}</p></div>
      </div>`;
    }
    const csv = () => { const l = L(), rows = [l.dbCols].concat(recs.map(r => [r.ref, r.created, r.student, r.team, r.company, `${r.origin} → ${r.destination}`, Array.isArray(r.lines) ? r.lines.length : r.lines, r.gross || "", r.total]));
      const s = rows.map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(";")).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + s], { type: "text/csv" })); a.download = "cargoflow-quotations.csv"; document.body.appendChild(a); a.click(); a.remove(); };
    root.addEventListener("click", async e => {
      const b = e.target.closest("[data-aact]"); if (!b) return; const a = b.dataset.aact, l = L();
      if (a === "save") { try { draft = T.validate(draft); set("tariff", draft); msg = l.saved; opts.onTariff && opts.onTariff(); } catch (err) { msg = "✕ " + err.message; } render(); return; }
      if (a === "reset") { draft = T.clone(T.PRESETS[draft.id === "zoned" ? "zoned" : "basic"]); msg = ""; render(); return; }
      if (a === "export") { const ta = root.querySelector("#adm-json"); ta.hidden = false; ta.value = JSON.stringify(draft); ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (err) {} return; }
      if (a === "url") { B.setUrl(root.querySelector("#adm-url").value); dbMsg = ""; recs = null; render(); return; }
      if (a === "load") { set("admpin", root.querySelector("#adm-pin").value); set("admkey", root.querySelector("#adm-key").value);
        try { const r = await B.list(root.querySelector("#adm-pin").value.trim(), root.querySelector("#adm-key").value); recs = r.records || []; dbMsg = ""; } catch (err) { dbMsg = "✕ " + err.message; } render(); return; }
      if (a === "csv") { csv(); return; }
      if (a === "clear") { B.clearDemo(); recs = []; render(); return; }
    });
    const onEdit = e => {
      const el = e.target;
      if (el.id === "adm-preset" && e.type === "change") { draft = el.value === "custom" ? Object.assign(T.clone(draft), { id: "custom" }) : T.clone(T.PRESETS[el.value]); msg = ""; render(); return; }
      if (el.id === "adm-zon" && e.type === "change") { draft.zones = el.checked ? T.clone(T.PRESETS.zoned.zones) : null; draft.id = "custom"; render(); return; }
      if (el.dataset.tc) { const v = num(el.value, NaN); if (!isFinite(v)) return; const k = el.dataset.tc; if (k === "ldmEUR") draft.ldmPerPallet.EUR = v; else if (k === "ldmIND") draft.ldmPerPallet.IND = v; else draft[k] = v; draft.id = "custom"; }
      if (el.dataset.tb) { const v = num(el.value, NaN); if (!isFinite(v)) return; draft[el.dataset.tb][+el.dataset.i][+el.dataset.j] = v; draft.id = "custom"; }
      const sel = root.querySelector("#adm-preset"); if (sel && draft.id === "custom") sel.value = "custom";
    };
    root.addEventListener("input", onEdit); root.addEventListener("change", onEdit);
    render();
    return { render };
  }

  window.CF_QUOTE = { mount, mountAdmin, tariff, S };
})();
