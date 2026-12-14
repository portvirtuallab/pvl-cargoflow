/* PVL CargoFlow · read a Click & Cargo consignment note, then work out which document
   the movement actually needs.

   The premise this module started from was wrong and it is worth writing down. "Drop a
   CMR and turn it into a DeCA" cannot happen: the DeCA is Spain's domestic road control
   document and is not required for international carriage, while the CMR is the
   international consignment note. They are alternatives decided by the route, not one
   converted into the other. So the tool reads what you have, looks at where the goods
   are going, and tells you which document that movement needs and what is still missing
   from it. That is the lesson.

   No library: the PDF is inflated with the browser's own DecompressionStream and the
   text operators are read straight out. The same file runs in Node for the tests. */
(function (root) {
  "use strict";

  /* ---- reading the PDF ---------------------------------------------------- */

  const inflate = async bytes => {
    if (typeof DecompressionStream === "function") {
      const ds = new DecompressionStream("deflate");
      const buf = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();
      return new Uint8Array(buf);
    }
    return require("zlib").inflateSync(Buffer.from(bytes));   /* tests only */
  };

  const latin1 = u8 => { let s = ""; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; };
  const find = (hay, needle, from) => {
    const n = needle.split("").map(c => c.charCodeAt(0));
    outer: for (let i = from; i <= hay.length - n.length; i++) {
      for (let j = 0; j < n.length; j++) if (hay[i + j] !== n[j]) continue outer;
      return i;
    }
    return -1;
  };

  /* Every run of text with the position it was drawn at. A form is a grid, so position
     is what tells one box from another; the text alone cannot. */
  async function readPdf(buffer) {
    const u8 = new Uint8Array(buffer), items = [];
    let i = 0;
    while (true) {
      const s = find(u8, "stream", i); if (s < 0) break;
      let a = s + 6; if (u8[a] === 13) a++; if (u8[a] === 10) a++;
      const e = find(u8, "endstream", a); if (e < 0) break;
      /* A PDF writes a newline between the compressed bytes and "endstream". Node's
         inflate shrugs that off; the browser's DecompressionStream rejects the whole
         stream for one trailing byte, which read every note as empty while the tests
         passed. So trim the end-of-line first, and keep the untrimmed slice as a
         fallback for a writer that does not add one. */
      let text = null;
      let stop = e;
      while (stop > a && (u8[stop - 1] === 10 || u8[stop - 1] === 13)) stop--;
      for (let k = 0; k < 2 && text === null; k++) {
        try { text = latin1(await inflate(u8.slice(a, k ? e : stop))); } catch (err) { /* not a flate stream */ }
      }
      if (text) items.push.apply(items, runs(text));
      i = e + 9;
    }
    return items;
  }

  function runs(src) {
    const out = [];
    let x = 0, y = 0, size = 0;
    /* BT resets the text matrix, so a Td inside a block is measured from the page
       origin, not from wherever the previous block ended. Without this reset the
       positions drift block by block and every value lands in the wrong box. */
    const re = /\bBT\b|\/\w+\s+([\d.]+)\s+Tf|(-?[\d.]+)\s+(-?[\d.]+)\s+Td|(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+Tm|\(((?:[^()\\]|\\.)*)\)\s*Tj|\[((?:[^\][]|\\.)*)\]\s*TJ/g;
    let m;
    while ((m = re.exec(src))) {
      if (m[0] === "BT") { x = 0; y = 0; continue; }
      if (m[1] !== undefined) { size = +m[1]; continue; }
      if (m[2] !== undefined) { x += +m[2]; y += +m[3]; continue; }
      if (m[4] !== undefined) { x = +m[8]; y = +m[9]; continue; }
      let t = m[10] !== undefined ? m[10]
        : (m[11].match(/\(((?:[^()\\]|\\.)*)\)/g) || []).map(z => z.slice(1, -1)).join("");
      t = t.replace(/\\([()\\])/g, "$1").trim();
      if (t) out.push({ x: Math.round(x), y: Math.round(y), t: t, size: size });
    }
    return out;
  }

  /* ---- reading the form --------------------------------------------------- */

  /* The box numbers are printed on the blank itself, so they can anchor the reading
     instead of fixed coordinates that would only ever fit one supplier's template.
     A value belongs to the nearest number printed above it and not to its right. */
  function boxes(items) {
    /* A CMR blank is preprinted in three languages in the smallest type on the sheet,
       and whoever filled it in typed larger. So the smallest size present is the form
       itself, never an answer, and captions ending in a colon are headings too. */
    const sizes = items.map(o => o.size || 0).filter(s => s > 0);
    const tiny = sizes.length ? Math.min.apply(null, sizes) : 0;
    const printed = o => (o.size && o.size <= tiny + 0.5) || /[:：]$/.test(o.t) && !/\d/.test(o.t) ||
      /^(Porte |Copia|Instrucciones)/i.test(o.t);
    const labels = items.filter(o => /^\d{1,2}$/.test(o.t) && +o.t >= 1 && +o.t <= 24);
    const data = items.filter(o => labels.indexOf(o) < 0 && o.t.length > 1 && !printed(o));
    const out = {};
    data.forEach(o => {
      let best = null, bestD = Infinity;
      labels.forEach(L => {
        if (L.y < o.y - 2) return;                 /* the label sits above its box */
        if (o.x < L.x - 6) return;                 /* and not to the right of the value */
        const d = (L.y - o.y) + Math.abs(o.x - L.x) * 0.25;
        if (d < bestD) { bestD = d; best = L; }
      });
      if (!best || bestD > 140) return;
      const k = +best.t;
      (out[k] = out[k] || []).push(o.t);
    });
    return out;
  }

  const first = (b, n) => (b[n] && b[n].length ? b[n][0] : "");
  const all = (b, n) => (b[n] || []).join(" · ");

  /* What a CMR carries, named the way the blank names it. */
  function readCmr(items) {
    const b = boxes(items);
    const ref = (items.find(o => /^[A-Z]{2}\d{6,}$/.test(o.t)) || {}).t || "";
    const where = all(b, 21);
    const date = (where.match(/\d{1,2}\/\d{1,2}\/\d{2,4}/) || [])[0] || "";
    return {
      ref: ref,
      sender: all(b, 1),            /* 1 · Sender */
      consignee: all(b, 2),         /* 2 · Consignee */
      delivery: all(b, 3),          /* 3 · Place of delivery */
      loading: all(b, 4),           /* 4 · Place and date of taking over */
      docs: all(b, 5),              /* 5 · Documents attached */
      packages: first(b, 7),        /* 7 · Number of packages */
      packing: first(b, 8),         /* 8 · Method of packing */
      goods: first(b, 9),           /* 9 · Nature of the goods */
      grossKg: first(b, 11),        /* 11 · Gross weight */
      carrier: all(b, 16),          /* 16 · Carrier */
      reservations: all(b, 18),     /* 18 · Carrier's reservations */
      establishedAt: where.replace(/,?\s*\d{1,2}\/\d{1,2}\/\d{2,4}.*$/, "").replace(/[\s·]+$/, "").trim(),
      establishedOn: date,
      signedSender: first(b, 22),   /* 22 · Signature of the sender */
      signedCarrier: first(b, 23),  /* 23 · Signature of the carrier */
      raw: b
    };
  }

  /* ---- which document the movement needs ---------------------------------- */

  /* The DeCA is Spain's domestic administrative control document for public road
     carriage. It is electronic since 5 October 2026 under Ley 9/2025, de 3 de diciembre,
     de Movilidad Sostenible, and its contents come from Orden FOM/2861/2012. It is NOT
     required for international carriage, and it is not a customs document: it says
     nothing about a border. */
  const DECA = [
    { id: "ccName", party: "shipper", label: "Cargador contractual · name or company name", from: "sig22" },
    { id: "ccNif", party: "shipper", label: "Cargador contractual · NIF", from: "" },
    { id: "ccAddr", party: "shipper", label: "Cargador contractual · address", from: "box1" },
    { id: "teName", party: "shipper", label: "Transportista efectivo · name or company name", from: "box16" },
    { id: "teNif", party: "shipper", label: "Transportista efectivo · NIF", from: "" },
    { id: "origin", party: "shipper", label: "Place of origin of the consignment", from: "box4" },
    { id: "dest", party: "shipper", label: "Place of destination of the consignment", from: "box3" },
    { id: "goods", party: "shipper", label: "Nature of the goods", from: "box9" },
    { id: "weight", party: "shipper", label: "Weight of the goods", from: "box11" },
    { id: "permit", party: "carrier", label: "Special circulation permit, where one is needed", from: "" },
    { id: "date", party: "carrier", label: "Date the carriage is performed", from: "box21" },
    { id: "plate", party: "carrier", label: "Tractor plate, and trailer or semi-trailer", from: "" },
    { id: "notes", party: "carrier", label: "Observations and reservations", from: "box18" }
  ];

  /* A CMR is only complete if the parties and the two places are on it. Those are the
     boxes a Click & Cargo note tends to leave blank, which is the point of the drill. */
  const CMR_NEEDED = [
    { id: "sender", label: "1 · Sender", key: "sender" },
    { id: "consignee", label: "2 · Consignee", key: "consignee" },
    { id: "delivery", label: "3 · Place of delivery", key: "delivery" },
    { id: "loading", label: "4 · Place and date of taking over", key: "loading" },
    { id: "goods", label: "9 · Nature of the goods", key: "goods" },
    { id: "grossKg", label: "11 · Gross weight", key: "grossKg" },
    { id: "carrier", label: "16 · Carrier", key: "carrier" }
  ];

  const EU = (root.CF_DATA && root.CF_DATA.eu) || [];

  function need(fromCc, toCc) {
    const a = String(fromCc || "").toUpperCase(), b = String(toCc || "").toUpperCase();
    if (!a || !b) return { doc: "", why: "" };
    if (a === "ES" && b === "ES")
      return { doc: "deca", customs: false,
        why: "Both ends are in Spain, so this is domestic carriage and it travels on a DeCA. A CMR is the international consignment note and does not replace it." };
    if (EU.indexOf(a) >= 0 && EU.indexOf(b) >= 0)
      return { doc: "cmr", customs: false,
        why: "The movement crosses a border inside the Union, so it travels on a CMR. The DeCA is for domestic Spanish carriage and does not apply." };
    return { doc: "cmr", customs: true,
      why: "The movement leaves the customs territory, so the CMR travels with a customs declaration. The DeCA does not apply to international carriage." };
  }

  function fill(cmr) {
    const src = {
      box1: cmr.sender, box3: cmr.delivery, box4: cmr.loading, box9: cmr.goods,
      box11: cmr.grossKg, box16: cmr.carrier, box18: cmr.reservations,
      box21: cmr.establishedOn, sig22: cmr.signedSender
    };
    return DECA.map(f => {
      const v = f.from ? (src[f.from] || "") : "";
      return Object.assign({}, f, {
        value: v,
        state: !f.from ? "absent" : v ? (f.from === "sig22" ? "inferred" : "read") : "blank"
      });
    });
  }

  function cmrGaps(cmr) {
    return CMR_NEEDED.map(f => Object.assign({}, f, { value: cmr[f.key] || "", ok: !!cmr[f.key] }));
  }



  /* ---- issuing the document ----------------------------------------------- */

  /* The QR is drawn here from the module matrix rather than fetched from a QR
     service, which would mean posting the consignment data to somebody else. */
  function qrSvg(text, px) {
    const L = root.CF_QRLIB;
    if (!L) return "";
    let qr;
    try { qr = L.create(text, { errorCorrectionLevel: "M" }); } catch (e) { return ""; }
    const n = qr.modules.size, d = qr.modules.data, q = 4, side = n + 2 * q;
    let path = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++)
      if (d[y * n + x]) path += "M" + (x + q) + " " + (y + q) + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + side + " " + side + '" width="' + px + '" height="' + px +
      '" role="img" aria-label="QR"><rect width="' + side + '" height="' + side +
      '" fill="#fff"/><path d="' + path + '" fill="#000"/></svg>';
  }

  const ref = note => "DECA-" + (note && note.ref ? String(note.ref).replace(/[^A-Za-z0-9]/g, "") : "DRAFT");

  /* Short enough to stay a small symbol a phone reads at arm's length. */
  function qrPayload(f, note) {
    const g = id => (f.find(x => x.id === id) || {}).value || "-";
    return ["DeCA/CLASSROOM " + ref(note),
      "CC:" + g("ccName") + " " + g("ccNif"),
      "TE:" + g("teName") + " " + g("teNif"),
      g("origin") + ">" + g("dest"),
      g("goods") + " " + g("weight") + "kg",
      g("date") + " " + g("plate")].join("|").slice(0, 400);
  }

  function decaHtml(f, note) {
    const row = x => '<tr><th>' + esc(x.label) + '</th><td' +
      (x.value ? '' : ' class="miss"') + '>' + esc(x.value || "— not completed —") + '</td></tr>';
    const part = p => f.filter(x => x.party === p).map(row).join("");
    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<title>' + esc(ref(note)) + '</title><style>' +
      'body{font:14px/1.5 system-ui,sans-serif;color:#10233d;margin:28px;max-width:780px}' +
      'h1{font-size:19px;margin:0 0 2px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#65758a;margin:22px 0 6px}' +
      '.warn{border:2px solid #c23b2a;background:#fdf1ef;color:#8c2a1d;padding:10px 12px;border-radius:8px;font-weight:600;margin:14px 0}' +
      'table{border-collapse:collapse;width:100%}th,td{border-top:1px solid #dfe7ef;padding:7px 8px;text-align:left;vertical-align:top}' +
      'th{color:#65758a;font-weight:600;width:46%}td.miss{color:#c23b2a;font-weight:600}' +
      '.top{display:flex;gap:18px;justify-content:space-between;align-items:flex-start}' +
      '.law{font-size:12px;color:#65758a;margin-top:18px}@media print{body{margin:0}}' +
      '</style></head><body><div class="top"><div>' +
      '<h1>DeCA · Documento electrónico de control administrativo</h1>' +
      '<p style="margin:2px 0 0;color:#65758a">' + esc(ref(note)) +
      (note && note.ref ? ' · from consignment note ' + esc(note.ref) : "") + '</p></div>' +
      qrSvg(qrPayload(f, note), 116) + '</div>' +
      '<p class="warn">Classroom document. It is not valid for an inspection: a real DeCA is ' +
      'issued jointly by the cargador contractual and the transportista efectivo and is signed ' +
      'digitally, neither of which happens here.</p>' +
      '<h2>Cargador contractual</h2><table>' + part("shipper") + '</table>' +
      '<h2>Transportista efectivo</h2><table>' + part("carrier") + '</table>' +
      '<p class="law">Required in electronic form since 5 October 2026 under Ley 9/2025, de 3 de ' +
      'diciembre, de Movilidad Sostenible. Contents follow Orden FOM/2861/2012. Both parties keep ' +
      'a copy for at least one year and produce it on request. Not a customs document, and not ' +
      'required for international carriage.</p>' +
      '<p class="law">Issued from PVL CargoFlow on ' + new Date().toLocaleString("en-GB") + '.</p>' +
      '</body></html>';
  }

  function download(name, html) {
    const b = new Blob([html], { type: "text/html;charset=utf-8" });
    const u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }

  /* ---- the desk ----------------------------------------------------------- */

  const esc = v => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const KEY = "cf2-docs";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

  function mount(el, opts) {
    if (!el) return;
    const D = root.CF_DATA || {};
    const centres = D.centres || [], countries = D.countries || [];
    const cc = id => { const c = centres.find(x => x.id === id); return c ? c.cc : ""; };
    const cname = code => { const c = countries.find(x => x.cc === code); return c ? c.name : code; };
    const st = Object.assign({ from: "bcn", to: "lon", note: null, gaps: {} }, load());
    let busy = "";

    const sel = (name, v) => '<select data-doc="' + name + '">' + countries.map(c =>
      '<optgroup label="' + esc(c.name) + '">' + centres.filter(x => x.cc === c.cc).map(x =>
        '<option value="' + x.id + '"' + (x.id === v ? " selected" : "") + '>' + esc(x.city) + '</option>'
      ).join("") + '</optgroup>').join("") + '</select>';

    function draw() {
      const note = st.note;
      const route = need(cc(st.from), cc(st.to));
      const head = '<div class="fc-card fc-wide"><h3 style="margin:0 0 4px">Documents</h3>' +
        '<p class="small" style="margin:0 0 12px">Drop the consignment note your transport system produced. ' +
        'The desk reads it, works out which document this movement actually needs, and shows you what is still missing.</p>' +
        '<div class="dc-drop' + (busy ? " dc-busy" : "") + '" id="dc-drop" tabindex="0" role="button">' +
        (busy ? esc(busy) : (note ? 'Consignment note ' + esc(note.ref || "read") + ' · drop another to replace it'
                                  : 'Drop the consignment note here, or click to choose a PDF')) +
        '</div><input type="file" id="dc-file" accept="application/pdf,.pdf" hidden></div>';

      const where = '<div class="fc-card fc-wide"><span class="eyebrow">Where the goods go</span>' +
        '<div class="fc-r2" style="margin-top:8px"><label>From' + sel("from", st.from) + '</label>' +
        '<label>To' + sel("to", st.to) + '</label></div>' +
        '<p class="fc-note' + (route.customs ? "" : " ok") + '" style="margin-top:10px">' + esc(route.why) + '</p></div>';

      if (!note) { el.innerHTML = '<div class="fc-grid">' + head + where + '</div>'; return wire(); }

      /* what the note itself carries */
      const gaps = cmrGaps(note);
      const noteCard = '<div class="fc-card fc-wide"><span class="eyebrow">What the note says</span>' +
        '<table class="dc-t"><tbody>' + gaps.map(g =>
          '<tr><td>' + esc(g.label) + '</td><td>' + (g.ok ? esc(g.value) : '<em class="dc-miss">blank on the note</em>') + '</td></tr>'
        ).join("") + '</tbody></table>' +
        '<p class="small" style="margin-top:10px">Reference ' + esc(note.ref || "—") +
        (note.establishedAt ? ' · established in ' + esc(note.establishedAt) : "") +
        (note.establishedOn ? ' on ' + esc(note.establishedOn) : "") + '</p></div>';

      /* and the document the route actually asks for */
      let doc;
      if (route.doc === "deca") {
        const f = fill(note).map(x => Object.assign({}, x, { value: st.gaps[x.id] || x.value }));
        const left = f.filter(x => !x.value).length;
        doc = '<div class="fc-card fc-wide"><span class="eyebrow">DeCA · documento electrónico de control administrativo</span>' +
          '<h4 style="margin:4px 0 2px">' + (left ? left + ' of ' + f.length + ' entries still missing' : 'Every entry is in') + '</h4>' +
          '<p class="small" style="margin:0 0 10px">Electronic since 5 October 2026 under Ley 9/2025, de 3 de diciembre, de Movilidad Sostenible. ' +
          'Contents from Orden FOM/2861/2012. The cargador contractual and the transportista efectivo issue it together, and both keep it for a year.</p>' +
          '<table class="dc-t"><tbody>' + f.map(x =>
            '<tr><td>' + esc(x.label) + '</td><td>' +
            (x.state === "read" || x.state === "inferred"
              ? esc(x.value) + ' <span class="fc-b ' + (x.state === "read" ? "ok" : "warn") + '">' +
                (x.state === "read" ? "from the note" : "from the signature box · check it") + '</span>'
              : '<input data-gap="' + x.id + '" value="' + esc(st.gaps[x.id] || "") + '" placeholder="' +
                (x.state === "absent" ? "a consignment note does not carry this" : "blank on the note") + '">') +
            '</td></tr>').join("") + '</tbody></table>' +
          '<div class="fc-send" style="margin-top:12px"><button type="button" class="btn primary sm" data-dc="issue">' +
            (left ? 'Issue the DeCA anyway' : 'Issue the DeCA') + '</button>' +
            (left ? '<span class="small" style="margin-left:10px">' + left + ' entries are still blank and will print as missing.</span>' : '') +
          '</div>' + (st.issued ? decaPanel(f, note) : '') + '</div>';
      } else {
        const left = gaps.filter(g => !g.ok && !st.gaps[g.id]).length;
        doc = '<div class="fc-card fc-wide"><span class="eyebrow">CMR · international consignment note</span>' +
          '<h4 style="margin:4px 0 2px">' + (left ? left + ' box' + (left > 1 ? "es" : "") + ' still to complete' : 'The note is complete') + '</h4>' +
          '<p class="small" style="margin:0 0 10px">The goods travel on this note. A DeCA is Spain\'s domestic control document and does not apply here.</p>' +
          '<table class="dc-t"><tbody>' + gaps.map(g =>
            '<tr><td>' + esc(g.label) + '</td><td>' + (g.ok
              ? esc(g.value) + ' <span class="fc-b ok">from the note</span>'
              : '<input data-gap="' + g.id + '" value="' + esc(st.gaps[g.id] || "") + '" placeholder="blank on the note">') +
            '</td></tr>').join("") + '</tbody></table>' +
          (route.customs ? '<p class="fc-note" style="margin-top:10px">The goods leave the customs territory, so this note travels with a customs declaration. ' +
            'The engine for ' + esc(cname(cc(st.from))) + ' to ' + esc(cname(cc(st.to))) + ' is on the Full loads desk, and the filing goes to Play Customs.</p>' +
            (D.playCustoms ? '<p style="margin-top:8px"><a class="btn sm" target="_blank" rel="noopener" href="' +
              esc(D.playCustoms.export || D.playCustoms.resources || "") + '">Play Customs · resources</a></p>' : "") : "") +
          '</div>';
      }
      el.innerHTML = '<div class="fc-grid">' + head + where + noteCard + doc + '</div>';
      wire();
    }

    /* Shown in the desk so the student sees what they are about to hand in, with the
       same warning the file carries. */
    function decaPanel(f, note) {
      return '<div class="dc-doc"><div class="dc-doc-top"><div>' +
        '<span class="eyebrow">Issued</span><h4 style="margin:2px 0 0">' + esc(ref(note)) + '</h4>' +
        '<p class="small" style="margin:4px 0 0">Classroom document. Not valid for an inspection: a real ' +
        'DeCA is issued by both parties and signed digitally.</p></div>' +
        qrSvg(qrPayload(f, note), 96) + '</div>' +
        '<div class="row" style="margin-top:10px"><button type="button" class="btn sm" data-dc="save">Download</button>' +
        '<button type="button" class="btn sm" data-dc="print">Print</button></div></div>';
    }

    function wire() {
      const drop = el.querySelector("#dc-drop"), file = el.querySelector("#dc-file");
      if (drop) {
        drop.onclick = () => file && file.click();
        drop.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file && file.click(); } };
        drop.ondragover = e => { e.preventDefault(); drop.classList.add("dc-over"); };
        drop.ondragleave = () => drop.classList.remove("dc-over");
        drop.ondrop = e => { e.preventDefault(); drop.classList.remove("dc-over");
          const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) take(f); };
      }
      if (file) file.onchange = e => { const f = e.target.files && e.target.files[0]; if (f) take(f); };
      el.querySelectorAll("[data-doc]").forEach(s2 => s2.onchange = () => {
        st[s2.dataset.doc] = s2.value; st.issued = false; save(st); draw();
      });
      el.querySelectorAll("[data-dc]").forEach(b => b.onclick = () => {
        const act = b.dataset.dc;
        if (act === "issue") { st.issued = true; save(st); draw(); return; }
        const route = need(cc(st.from), cc(st.to));
        if (route.doc !== "deca" || !st.note) return;
        const f = fill(st.note).map(x => Object.assign({}, x, { value: st.gaps[x.id] || x.value }));
        const html = decaHtml(f, st.note);
        if (act === "save") { download(ref(st.note) + ".html", html); return; }
        const w = window.open("", "_blank");
        if (!w) return;
        w.document.write(html); w.document.close(); w.focus(); w.print();
      });
      el.querySelectorAll("[data-gap]").forEach(i => i.onchange = () => {
        st.gaps[i.dataset.gap] = i.value.trim(); save(st); draw();
      });
    }

    async function take(f) {
      busy = "Reading " + f.name + "…"; draw();
      try {
        const items = await readPdf(await f.arrayBuffer());
        if (!items.length) throw new Error("no text");
        st.note = readCmr(items); st.gaps = {}; save(st); busy = "";
      } catch (err) {
        busy = ""; st.note = null;
        draw();
        const d = el.querySelector("#dc-drop");
        if (d) d.textContent = "That file could not be read as a consignment note. A scanned image has no text in it; export the note as a PDF from the transport system.";
        return;
      }
      draw();
    }

    draw();
  }

  root.CF_CMR = { readPdf, runs, boxes, readCmr, need, fill, cmrGaps, DECA, CMR_NEEDED, mount };
})(typeof window !== "undefined" ? window : this);
