/* Play Haulier · simulated carrier website of the PVL port community (PVL.ONE).
   Public face of the CargoFlow module: services, network, fleet, how groupage is priced,
   quotation request (shared quote desk) and quotation tracking. */
(() => {
  "use strict";
  const D = window.CF_DATA, I = window.CF_I18N, Q = window.CF_QUOTE, B = window.CF_BACKEND, T = window.CF_TARIFF;
  const get = (k, d) => { try { const v = localStorage.getItem("cf2-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem("cf2-" + k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const qs = new URLSearchParams(location.search);
  let lang = qs.get("lang") || get("lang", "en"); if (!["en", "es"].includes(lang)) lang = "en";
  let corridor = Math.min(Math.max(0, get("route", 0)), D.routes.length - 1);
  if (qs.get("embed") === "1") document.documentElement.classList.add("embed");

  const S = {
    en: {
      simbar: "Training simulation · Play Haulier is a fictitious company of the PVL virtual port community.", lab: "Open the CargoFlow lab →",
      tagline: "Road freight · a PVL.ONE company", cta: "Request a quote",
      nav: [["services", "Services"], ["network", "Network"], ["fleet", "Fleet"], ["pricing", "How we price"], ["fcl", "Full loads"], ["quote", "Quote"], ["track", "Track"]],
      heroEy: "Groupage · Full loads · Cross-border", heroT1: "Your pallets,", heroHl: "on the right truck", heroT2: ", every day.",
      heroLead: "Play Haulier moves groupage and full loads between the ports and industrial areas of Spain, France and Italy. Quote online in two minutes: we price each consignment on its chargeable weight and send the offer to your inbox.",
      heroA: "Get a groupage quote", heroB: "Track a quotation",
      stats: [["5", "daily corridors"], ["24 t", "payload per trailer"], ["33", "Euro pallets per truck"], ["48 h", "door-to-door in groupage"]],
      svcEy: "What we do", svcT: "Road services built around your cargo",
      svc: [["LTL", "Groupage (LTL)", "From one pallet. Shared trailer, scheduled departures, collection and delivery by local partners."],
        ["FTL", "Full truck (FTL)", "A 13.6 m trailer only for you, direct from loading to delivery, priced per km."],
        ["X-B", "Cross-border Spain · France · Italy", "Daily linehauls through Irun, La Jonquera and Ventimiglia, with CMR and ADR know-how."],
        ["DIS", "Collection & distribution", "Rigid trucks for first and last mile around ports, logistics parks and city centres."]],
      netEy: "Network", netT: "Five corridors from the PVL ports", netLead: "Every corridor has fixed stops. Choose one to see distances, then quote on it.", stops: "stops", quoteOn: "Quote on this corridor",
      fleetEy: "Fleet", fleetT: "The right equipment for each load", pal: "Euro pallets", ind: "industrial", payload: "payload", inner: "internal",
      prEy: "Transparent pricing", prT: "How we price groupage", prLead: "Space on a truck is limited by floor, by volume and by weight. We compare the three and charge the highest: the chargeable weight.",
      pr: [["Loading metres", "Each non-stacked pallet uses floor length: {a} m (Euro) or {b} m (industrial). 1 loading metre = {c} kg."],
        ["Volume", "Width × length × height × pallets. 1 m³ = {d} kg. Light, bulky goods pay by volume."],
        ["Gross weight", "Goods + packaging + pallet. Heavy, compact goods pay by weight."]],
      prNote: "Linehaul, collection and delivery are priced by weight bands, each with a minimum charge. Prices exclude VAT.",
      prTable: "See our groupage tariff",
      qEy: "Online quotation", qT: "Request a groupage quotation", qLead: "Add your consignments. You get the price now and the quotation by email with a reference you can track.", corr: "Corridor",
      trEy: "Track", trT: "Track your quotation", trLead: "Type the reference you received by email and the same email address.", ref: "Reference", email: "Email", find: "Find",
      trNo: "We cannot find that reference with that email.", trStatus: "Status", trTotal: "Total excl. VAT", trRoute: "Route", trDate: "Requested",
      foot: { about: "Play Haulier is a simulated road carrier used in Port Virtual Lab training programmes by Escola Europea – Intermodal Transport. It offers no real services; any resemblance to real companies is coincidental.",
        cols: [["Company", ["Services", "Network", "Fleet"]], ["Customers", ["Request a quote", "Track", "Groupage tariff"]], ["PVL.ONE", ["CargoFlow lab", "Click & Cargo", "pvl.one"]]],
        legal: "© Escola Europea – Intermodal Transport · Port Virtual Lab® · Training simulation, no commercial validity." }
    },
    es: {
      simbar: "Simulación formativa · Play Haulier es una empresa ficticia de la comunidad portuaria virtual PVL.", lab: "Abrir el laboratorio CargoFlow →",
      tagline: "Transporte por carretera · una empresa PVL.ONE", cta: "Pedir cotización",
      nav: [["services", "Servicios"], ["network", "Red"], ["fleet", "Flota"], ["pricing", "Cómo tarificamos"], ["fcl", "Full loads"], ["quote", "Cotizar"], ["track", "Seguimiento"]],
      heroEy: "Grupaje · Cargas completas · Internacional", heroT1: "Tus palés,", heroHl: "en el camión adecuado", heroT2: ", cada día.",
      heroLead: "Play Haulier mueve grupaje y cargas completas entre los puertos y polígonos de España, Francia e Italia. Cotiza online en dos minutos: tarificamos cada partida por su peso tasable y te enviamos la oferta al correo.",
      heroA: "Cotizar un grupaje", heroB: "Seguir una cotización",
      stats: [["5", "corredores diarios"], ["24 t", "carga útil por semirremolque"], ["33", "palés europeos por camión"], ["48 h", "puerta a puerta en grupaje"]],
      svcEy: "Qué hacemos", svcT: "Servicios por carretera pensados para tu carga",
      svc: [["LTL", "Grupaje (LTL)", "Desde un palé. Semirremolque compartido, salidas programadas, recogida y entrega con socios locales."],
        ["FTL", "Camión completo (FTL)", "Un semirremolque de 13,6 m solo para ti, directo de carga a entrega, con precio por km."],
        ["X-B", "Internacional España · Francia · Italia", "Líneas diarias por Irun, La Jonquera y Ventimiglia, con experiencia en CMR y ADR."],
        ["DIS", "Recogida y distribución", "Camiones rígidos para primera y última milla en puertos, parques logísticos y centros urbanos."]],
      netEy: "Red", netT: "Cinco corredores desde los puertos PVL", netLead: "Cada corredor tiene paradas fijas. Elige uno para ver las distancias y cotiza sobre él.", stops: "paradas", quoteOn: "Cotizar en este corredor",
      fleetEy: "Flota", fleetT: "El equipo adecuado para cada carga", pal: "palés europeos", ind: "americanos", payload: "carga útil", inner: "interior",
      prEy: "Precios transparentes", prT: "Cómo tarificamos el grupaje", prLead: "El espacio de un camión lo limitan el suelo, el volumen y el peso. Comparamos los tres y cobramos el mayor: el peso tasable.",
      pr: [["Metros lineales", "Cada palé no remontado ocupa suelo: {a} m (europeo) o {b} m (americano). 1 metro lineal = {c} kg."],
        ["Volumen", "Ancho × largo × alto × palés. 1 m³ = {d} kg. La mercancía ligera y voluminosa paga por volumen."],
        ["Peso bruto", "Mercancía + embalaje + palé. La mercancía pesada y compacta paga por peso."]],
      prNote: "Transporte, recogida y entrega se tarifican por tramos de peso, cada uno con un mínimo. Precios sin IVA.",
      prTable: "Ver nuestra tarifa de grupaje",
      qEy: "Cotización online", qT: "Solicita una cotización de grupaje", qLead: "Añade tus partidas. Ves el precio al momento y recibes la cotización por correo con una referencia para hacer el seguimiento.", corr: "Corredor",
      trEy: "Seguimiento", trT: "Sigue tu cotización", trLead: "Escribe la referencia que recibiste por correo y el mismo email.", ref: "Referencia", email: "Email", find: "Buscar",
      trNo: "No encontramos esa referencia con ese email.", trStatus: "Estado", trTotal: "Total sin IVA", trRoute: "Ruta", trDate: "Solicitada",
      foot: { about: "Play Haulier es un transportista por carretera simulado que se usa en los programas formativos de Port Virtual Lab de Escola Europea – Intermodal Transport. No ofrece servicios reales; cualquier parecido con empresas reales es casual.",
        cols: [["Empresa", ["Servicios", "Red", "Flota"]], ["Clientes", ["Pedir cotización", "Seguimiento", "Tarifa de grupaje"]], ["PVL.ONE", ["Laboratorio CargoFlow", "Click & Cargo", "pvl.one"]]],
        legal: "© Escola Europea – Intermodal Transport · Port Virtual Lab® · Simulación formativa, sin validez comercial." }
    }
  };
  const L = () => S[lang];
  const loc = () => (lang === "es" ? "es-ES" : "en-GB");
  const f = (n, d = 0) => (+n || 0).toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
  const tpl = (s, v) => { for (const k in v) s = s.split("{" + k + "}").join(v[k]); return s; };
  const route = () => D.routes[corridor];

  function heroArt() {
    return `<svg viewBox="0 0 560 380" role="img" aria-label="Play Haulier truck on the road">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#164194"/><stop offset="1" stop-color="#0b2d63"/></linearGradient></defs>
      <circle cx="430" cy="90" r="46" fill="#f9b233" opacity=".95"/>
      <g fill="#ffffff" opacity=".09"><path d="M0 250 L90 170 L160 220 L250 140 L350 230 L430 180 L560 250 V300 H0z"/></g>
      <g stroke="#7fd4f5" stroke-width="2" opacity=".55" fill="none"><path d="M40 120 C140 60 220 160 320 90 S480 70 530 40" stroke-dasharray="4 7"/></g>
      ${[[40, 120], [180, 110], [320, 90], [530, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#009fe3" stroke="#fff" stroke-width="2"/>`).join("")}
      <rect x="0" y="300" width="560" height="80" fill="#08214a"/>
      <g stroke="#f9b233" stroke-width="5" stroke-dasharray="34 26"><line x1="0" y1="342" x2="560" y2="342"/></g>
      <rect x="54" y="180" width="330" height="110" rx="10" fill="#fff"/>
      <rect x="54" y="180" width="330" height="22" rx="10" fill="#dfe7ef"/>
      <text x="74" y="246" font-family="Sora,Arial" font-weight="800" font-size="30" fill="#0b2d63">Play Haulier</text>
      <text x="76" y="272" font-family="Inter,Arial" font-weight="700" font-size="12" letter-spacing="3" fill="#009fe3">PVL.ONE · ROAD FREIGHT</text>
      <path d="M394 206 h66 q18 0 27 15 l25 42 v27 h-118 z" fill="#009fe3"/>
      <path d="M410 218 h44 q10 0 15 9 l14 26 h-73 z" fill="#0b2d63" opacity=".6"/>
      <rect x="384" y="278" width="140" height="16" rx="6" fill="#0b2d63"/><rect x="54" y="286" width="330" height="12" rx="5" fill="#0b2d63"/>
      ${[110, 150, 300, 340, 476].map(x => `<circle cx="${x}" cy="300" r="21" fill="#0b2d63"/><circle cx="${x}" cy="300" r="8" fill="#dfe7ef"/>`).join("")}
    </svg>`;
  }
  function network() {
    const W = 640, l = L();
    return D.routes.map((r, i) => {
      const max = r.stops[r.stops.length - 1][1], x = km => 40 + (km / max) * (W - 80);
      return `<button type="button" class="ph-corr ${i === corridor ? "on" : ""}" data-corr="${i}">
        <div class="ph-corr-h"><b>${esc(r.origin[0])} → ${esc(r.stops[r.stops.length - 1][0])}</b><span>${f(max)} km · ${r.stops.length} ${esc(l.stops)}</span></div>
        <svg viewBox="0 0 ${W} 74" aria-hidden="true"><line x1="40" y1="30" x2="${W - 40}" y2="30" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".25"/>
          <line x1="40" y1="30" x2="${W - 40}" y2="30" class="ph-dash" stroke-width="4" stroke-linecap="round"/>
          <circle cx="40" cy="30" r="9" fill="#0b2d63" stroke="#fff" stroke-width="3"/><text x="40" y="64" text-anchor="start" class="ph-st">${esc(r.origin[0])}</text>
          ${r.stops.map((s, j) => `<circle cx="${x(s[1])}" cy="30" r="${j === r.stops.length - 1 ? 9 : 6}" fill="${j === r.stops.length - 1 ? "#f9b233" : "#009fe3"}" stroke="#fff" stroke-width="3"/>
            <text x="${x(s[1])}" y="${j % 2 ? 12 : 64}" text-anchor="${j === r.stops.length - 1 ? "end" : "middle"}" class="ph-st">${esc(s[0])} · ${f(s[1])}</text>`).join("")}
        </svg></button>`;
    }).join("");
  }
  function fleet() {
    const l = L(), names = (I[lang] || I.en).fleet;
    return D.fleet.map(v => `<article class="card ph-veh"><div class="ph-veh-art">${vehSvg(v)}</div><h3>${esc(names[v.id][0])}</h3><p class="small">${esc(names[v.id][1])}</p>
      <dl class="ph-spec"><div><dt>${f(v.L, 2)} × ${f(v.W, 2)} × ${f(v.H, 2)} m</dt><dd>${esc(l.inner)}</dd></div><div><dt>${v.cap.EUR}</dt><dd>${esc(l.pal)}</dd></div><div><dt>${f(v.payload / 1000, 1)} t</dt><dd>${esc(l.payload)}</dd></div></dl></article>`).join("");
  }
  function vehSvg(v) {
    const w = Math.round(40 + v.L * 14), semi = v.semi;
    return `<svg viewBox="0 0 280 90" aria-hidden="true"><rect x="${250 - w}" y="${v.id === "cont40" ? 22 : 16}" width="${w - 40}" height="${v.H * 18}" rx="5" fill="${v.id === "cont40" ? "#e84e1b" : v.id === "mega" ? "#164194" : "#dfe7ef"}" stroke="#0b2d63" stroke-width="2"/>
      <path d="M212 ${semi ? 36 : 30} h24 q8 0 12 8 l12 20 v12 h-48z" fill="#009fe3"/><rect x="${250 - w}" y="70" width="${w + 10}" height="6" rx="3" fill="#0b2d63"/>
      ${(semi ? [262 - w + 20, 262 - w + 46, 175, 238] : [262 - w + 30, 238]).map(x => `<circle cx="${x}" cy="78" r="9" fill="#0b2d63"/><circle cx="${x}" cy="78" r="3.5" fill="#dfe7ef"/>`).join("")}</svg>`;
  }

  function render() {
    const l = L(), cfg = Q.tariff(); document.documentElement.lang = lang;
    document.querySelectorAll("[data-s]").forEach(e => { e.textContent = l[e.dataset.s]; });
    document.querySelectorAll("[data-plang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.plang === lang));
    document.getElementById("ph-nav").innerHTML = l.nav.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("");
    document.getElementById("top").innerHTML = `
    <section class="ph-hero"><div class="wrap ph-hero-in">
      <div class="ph-hero-txt"><span class="eyebrow">${esc(l.heroEy)}</span><h1>${esc(l.heroT1)} <span class="hl">${esc(l.heroHl)}</span>${esc(l.heroT2)}</h1><p class="lead">${esc(l.heroLead)}</p>
        <div class="ctas"><a class="btn amber" href="#quote">${esc(l.heroA)} →</a><a class="btn ghost" href="#track">${esc(l.heroB)}</a></div></div>
      <div class="ph-hero-art">${heroArt()}</div></div>
      <div class="wrap"><div class="ph-stats">${l.stats.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div></div></section>
    <section class="wrap ph-sec" id="services"><div class="sec-head"><span class="eyebrow">${esc(l.svcEy)}</span><h2>${esc(l.svcT)}</h2></div>
      <div class="ph-svc">${l.svc.map(([c, t, d], i) => `<article class="gcard gc${[0, 2, 1, 3][i]}"><span class="code">${esc(c)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("")}</div></section>
    <section class="ph-band" id="network"><div class="wrap ph-sec"><div class="sec-head"><span class="eyebrow">${esc(l.netEy)}</span><h2>${esc(l.netT)}</h2><p class="lead">${esc(l.netLead)}</p></div>
      <div class="ph-net">${network()}</div><div class="ph-net-cta"><a class="btn primary" href="#quote">${esc(l.quoteOn)} · ${esc(route().origin[0])} → ${esc(route().stops[route().stops.length - 1][0])} →</a></div></div></section>
    <section class="wrap ph-sec" id="fleet"><div class="sec-head"><span class="eyebrow">${esc(l.fleetEy)}</span><h2>${esc(l.fleetT)}</h2></div><div class="ph-fleet">${fleet()}</div></section>
    <section class="wrap ph-sec" id="pricing"><div class="ph-price card"><div class="sec-head"><span class="eyebrow">${esc(l.prEy)}</span><h2>${esc(l.prT)}</h2><p class="lead">${esc(l.prLead)}</p></div>
      <div class="ph-three">${l.pr.map(([t, d], i) => `<div class="ph-m"><span class="ph-mi">${["↔", "⬚", "⚖"][i]}</span><h3>${esc(t)}</h3><p class="small">${esc(tpl(d, { a: f(cfg.ldmPerPallet.EUR, 1), b: f(cfg.ldmPerPallet.IND, 1), c: f(cfg.kgPerLdm), d: f(cfg.kgPerM3) }))}</p></div>`).join('<span class="ph-vs">vs</span>')}</div>
      <p class="ph-max">= <b>max</b> → ${lang === "es" ? "peso tasable" : "chargeable weight"}</p><p class="small" style="text-align:center">${esc(l.prNote)}</p></div></section>
    <section class="wrap ph-sec" id="fcl"><div class="sec-head"><span class="eyebrow">Full loads</span><h2>Quote a unit, centre to centre</h2>
      <p class="lead">A whole container or trailer moving between two Play Haulier centres. Pick the two ends and the load: the route is built through the network, the price is opened up line by line, and the papers follow from the two countries.</p></div>
      <div id="ph-fcl"></div></section>
    <section class="ph-band" id="quote"><div class="wrap ph-sec"><div class="sec-head"><span class="eyebrow">${esc(l.qEy)}</span><h2>${esc(l.qT)}</h2><p class="lead">${esc(l.qLead)}</p></div>
      <div class="ph-corrpick"><span>${esc(l.corr)}</span>${D.routes.map((r, i) => `<button type="button" class="${i === corridor ? "on" : ""}" data-corr="${i}">${esc(r.origin[0])} → ${esc(r.stops[r.stops.length - 1][0])}</button>`).join("")}</div>
      <div id="ph-desk"></div></div></section>
    <section class="wrap ph-sec" id="track"><div class="ph-track card"><div><span class="eyebrow">${esc(l.trEy)}</span><h2>${esc(l.trT)}</h2><p class="lead">${esc(l.trLead)}</p></div>
      <form id="ph-trk" class="ph-trk"><label>${esc(l.ref)}<input id="trk-ref" placeholder="PH-261115-0001" required></label><label>${esc(l.email)}<input id="trk-mail" type="email" value="${esc(get("mail", ""))}" required></label><button class="btn primary">${esc(l.find)}</button></form>
      <div id="trk-out" aria-live="polite"></div></div></section>`;
    if (window.CF_FCL) window.CF_FCL.mount(document.getElementById("ph-fcl"), {});
    Q.mount(document.getElementById("ph-desk"), { lang: () => lang, source: "playhaulier-site", worksheet: false,
      origin: () => ({ name: route().origin[0], cc: route().origin[1] }), stops: () => route().stops.map(s => ({ name: s[0], km: s[1], cc: s[2] })) });
    const F = l.foot, links = [["#services", "#network", "#fleet"], ["#quote", "#track", "#pricing"], ["index.html", "index.html#erp", "https://www.pvl.one/"]];
    document.getElementById("ph-foot").innerHTML = `<div class="ph-foot-brand"><b>Play Haulier</b><span>PVL<i>.</i>ONE</span><p>${esc(F.about)}</p></div>
      ${F.cols.map(([h, items], i) => `<div><h4>${esc(h)}</h4><ul>${items.map((x, j) => `<li><a href="${links[i][j]}">${esc(x)}</a></li>`).join("")}</ul></div>`).join("")}<p class="ph-legal">${esc(F.legal)}</p>`;
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-plang],[data-corr],#ph-burger,.ph-nav a"); if (!b) return;
    if (b.dataset.plang) { lang = b.dataset.plang; set("lang", lang); render(); return; }
    if (b.dataset.corr != null) { corridor = +b.dataset.corr; set("route", corridor); const y = scrollY; render(); scrollTo(0, y); return; }
    if (b.id === "ph-burger") { const o = document.body.classList.toggle("nav-open"); b.setAttribute("aria-expanded", String(o)); return; }
    document.body.classList.remove("nav-open");
  });
  document.addEventListener("submit", async e => {
    if (e.target.id !== "ph-trk") return; e.preventDefault(); const l = L(), out = document.getElementById("trk-out");
    const r = await B.lookup(document.getElementById("trk-ref").value, document.getElementById("trk-mail").value).catch(err => ({ ok: false }));
    if (!r.ok) { out.innerHTML = `<p class="qd-note bad">${esc(l.trNo)}</p>`; return; }
    const x = r.record, tot = x.total != null ? x.total : 0;
    out.innerHTML = `<div class="ph-trk-res"><div><span>${esc(l.ref)}</span><b>${esc(x.ref)}</b></div><div><span>${esc(l.trStatus)}</span><b class="ph-pill">${esc(x.status)}</b></div>
      <div><span>${esc(l.trRoute)}</span><b>${esc(x.origin)} → ${esc(x.destination)}</b></div><div><span>${esc(l.trDate)}</span><b>${esc(new Date(x.created).toLocaleDateString(loc()))}</b></div><div><span>${esc(l.trTotal)}</span><b>${f(tot, 2)} €</b></div></div>`;
  });
  addEventListener("scroll", () => document.documentElement.classList.toggle("scrolled", scrollY > 8), { passive: true });
  render();
})();
