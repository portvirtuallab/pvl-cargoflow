/**
 * PVL CargoFlow · Play Haulier quotation desk — Google Apps Script backend
 *
 * What it does
 *  - Receives quotation requests and worksheet results from CargoFlow / the Play Haulier site.
 *  - Checks the course PIN against the "Courses" tab.
 *  - Recomputes the price on the server with the tariff stored in "Settings" (Tariff.gs),
 *    so a student cannot change the figures in the browser.
 *  - Saves one row per quotation in "Quotes" and one row per consignment in "Lines".
 *  - Emails the quotation to the student, with the course trainer in copy.
 *  - Lets the student track a quotation by reference + email, and the trainer list a course.
 *
 * Files in this Apps Script project
 *  - Code.gs   (this file)
 *  - Tariff.gs (paste the full content of assets/tariff.js — it runs unchanged)
 *
 * Setup: see backend/SETUP.md. Run setup() once, then Deploy > New deployment > Web app
 * (Execute as: Me · Who has access: Anyone) and paste the /exec URL in CargoFlow > Trainers.
 */

const SHEETS = {
  Courses:    ['PIN', 'Institution', 'Course', 'Trainer email', 'Active (TRUE/FALSE)', 'Valid until', 'Notes'],
  Quotes:     ['Ref', 'Created', 'Status', 'PIN', 'Institution', 'Student', 'Team', 'Email', 'Customer company',
               'Origin', 'Destination', 'Km', 'Loading date', 'Lines', 'Pallets', 'Gross kg', 'Chargeable kg', 'LDM', 'm3',
               'Linehaul €', 'Fuel €', 'Collection €', 'Delivery €', 'Total excl. VAT €', 'FTL alternative €', 'Tariff', 'Language', 'Source', 'Notes',
               /* appended at the end on purpose: lookup() and toRec() read this row by position */
               'Origin country', 'Destination country', 'Km source', 'Km profile'],
  Lines:      ['Ref', '#', 'Description', 'Pallet type', 'Pallets', 'W m', 'L m', 'H m', 'kg/pallet', 'Stackable', 'Collection', 'Delivery',
               'LDM', 'm3', 'kg LDM', 'kg volume', 'Gross kg', 'Chargeable kg', 'Basis', '€/kg linehaul', 'Linehaul €', 'Fuel €', '€/kg local', 'Collection €', 'Delivery €', 'Total €'],
  Worksheets: ['Ref', 'Created', 'PIN', 'Institution', 'Student', 'Team', 'Email', 'Steps correct', 'Steps total', 'Score %', 'Solution viewed', 'Line', 'Answers JSON'],
  Settings:   ['Key', 'Value', 'Help'],
  Routes:     ['Pair', 'Km', 'Provider', 'Profile', 'Looked up', 'Notes'],
  /* FCL · the trainer edits these two tabs instead of any code (see FclServer.gs) */
  Centres:    ['Id', 'City', 'Country code', 'Country name', 'Role (hub/hub-corr/wh/agent)', 'Km to its hub', 'Km to its terminal (hubs only)'],
  Trunks:     ['From hub', 'To hub', 'Mode (road/sea)', 'Road km', 'Sailing nm', 'Sea rate EUR'],
  Fcl:        ['Ref', 'Created', 'PIN', 'Institution', 'Student', 'Team', 'Email',
               'Origin', 'Origin country', 'Destination', 'Destination country', 'Equipment',
               'Euro pallets', 'American pallets', 'Gross kg', 'Fit', 'Mode', 'Road km', 'Sailing nm', 'Legs',
               'Supplier cost EUR', 'Margin %', 'Margin EUR', 'Price excl. VAT EUR', 'Customs documents', 'Source']
};

/* ---------- one-time setup ---------- */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SHEETS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, SHEETS[name].length).setValues([SHEETS[name]]).setFontWeight('bold').setBackground('#0b2d63').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  });
  const st = ss.getSheetByName('Settings');
  if (st.getLastRow() < 2) {
    st.getRange(2, 1, 6, 3).setValues([
      ['tariff', JSON.stringify(CF_TARIFF.PRESETS.basic), 'JSON exported from CargoFlow > Trainers > Tariff. Leave "basic" values for the classroom mini-tariff.'],
      ['trainerKey', Utilities.getUuid().slice(0, 8), 'Key trainers type in CargoFlow to list their course quotations.'],
      ['senderName', 'Play Haulier · PVL.ONE', 'Name shown as email sender.'],
      ['replyTo', Session.getActiveUser().getEmail(), 'Reply-to address for quotation emails.'],
      ['validityDays', '15', 'Days a quotation stays valid.'],
      ['fclTariff', JSON.stringify(FCL_TARIFF_SEED), 'Rates for full loads. Edit the numbers, keep the JSON shape. An empty or broken value falls back to the defaults.']
    ]);
  }
  fclSeed(ss);

  const co = ss.getSheetByName('Courses');
  if (co.getLastRow() < 2) co.appendRow(['0000', 'Demo centre', 'CargoFlow demo', Session.getActiveUser().getEmail(), true, '', 'Delete or deactivate before going live']);
}

/* ---------- web endpoints ---------- */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      if (body.action === 'quote') return json(saveQuote(body));
      if (body.action === 'worksheet') return json(saveWorksheet(body));
      if (body.action === 'lookup') return json(lookup(body));
      if (body.action === 'list') return json(listCourse(body));
      if (body.action === 'distance') return json(roadDistance(body));
      if (body.action === 'fcl') return json(saveFcl(body));
      return json({ ok: false, error: 'Unknown action' });
    } finally { lock.releaseLock(); }
  } catch (err) { return json({ ok: false, error: String(err.message || err) }); }
}
function doGet() { return json({ ok: true, service: 'PVL CargoFlow quotation desk' }); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- helpers ---------- */
function sheet(n) { return SpreadsheetApp.getActive().getSheetByName(n); }

/* ---------- road distance · Google Routes API ----------
 * The API key lives in this script's properties, NEVER in the website: CargoFlow is served
 * from GitHub Pages, so a key in the page would be readable by anyone, who could then spend
 * the course's routing budget.
 *   Apps Script editor > Project Settings > Script properties > add ROUTES_API_KEY
 * On the Google Cloud project behind that key: enable the Routes API and attach a billing
 * account. Restrict the key to the Routes API.
 *
 * Profile: the Routes API does have a TRUCK travel mode, but Google provisions it for a
 * limited set of customers and only in the contiguous United States and Japan, so a European
 * course cannot use it. We therefore ask for DRIVE and report the profile as 'car'; CargoFlow
 * shows that to the student as a teaching estimate, not a real truck routing.
 *
 * routingPreference is TRAFFIC_UNAWARE: it ignores live traffic, so the same exercise gives
 * the same kilometres in every class, and it is the cheapest tier.
 *
 * Every answer is cached in the Routes tab. A class quotes the same pairs again and again and
 * each call is billed, so the cache is what keeps the cost down. Delete a row to force a fresh
 * lookup. */
const ROUTES_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';

/* "Irun" alone is ambiguous — Google resolved a bare "Toledo" to Ohio — so the country
 * travels with the name, and again as regionCode below. */
function placeLabel_(p) {
  const name = String((p && p.name) || '').trim();
  const cc = String((p && p.cc) || '').trim().toUpperCase();
  return cc ? name + ', ' + cc : name;
}

function roadDistance(b) {
  const from = placeLabel_(b.from), to = placeLabel_(b.to);
  if (!from || !to) return { ok: false, error: 'from-to' };
  const pair = from + ' > ' + to, key = pair.toLowerCase();

  const sh = sheet('Routes');
  if (sh && sh.getLastRow() > 1) {
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues();
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0]).trim().toLowerCase() === key && +rows[i][1] > 0) {
        return { ok: true, km: +rows[i][1], provider: rows[i][2] || 'google-routes', profile: rows[i][3] || 'car', cached: true };
      }
    }
  }

  const apiKey = PropertiesService.getScriptProperties().getProperty('ROUTES_API_KEY');
  if (!apiKey) return { ok: false, error: 'no-key' };

  const payload = {
    origin: { address: from },
    destination: { address: to },
    travelMode: 'DRIVE',
    routingPreference: 'TRAFFIC_UNAWARE',
    units: 'METRIC'
  };
  const cc = String((b.from && b.from.cc) || '').trim();
  if (cc) payload.regionCode = cc.toLowerCase();

  let res;
  try {
    res = UrlFetchApp.fetch(ROUTES_URL, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration,geocodingResults' },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
  } catch (err) { return { ok: false, error: 'routes-unreachable' }; }

  if (res.getResponseCode() !== 200) return { ok: false, error: 'routes-http-' + res.getResponseCode() };
  let j; try { j = JSON.parse(res.getContentText()); } catch (err) { return { ok: false, error: 'routes-parse' }; }

  /* No route, or an address that resolved to nothing, comes back as an empty array. */
  const r = j.routes && j.routes[0];
  if (!r || !(r.distanceMeters > 0)) return { ok: false, error: 'no-route' };

  const g = j.geocodingResults || {};
  const partial = !!((g.origin && g.origin.partialMatch) || (g.destination && g.destination.partialMatch));
  const km = Math.round(r.distanceMeters / 1000);

  if (sh) sh.appendRow([pair, km, 'google-routes', 'car', new Date(), partial ? 'partial address match — check the places' : '']);
  return { ok: true, km: km, provider: 'google-routes', profile: 'car', partialMatch: partial };
}
function setting(k, d) { const v = sheet('Settings').getDataRange().getValues().find(r => r[0] === k); return v && v[1] !== '' ? v[1] : d; }
function clean(s, n) { return String(s == null ? '' : s).replace(/[<>]/g, '').slice(0, n || 120); }
function course(pin) {
  const rows = sheet('Courses').getDataRange().getValues().slice(1);
  const r = rows.find(x => String(x[0]).trim() === String(pin).trim());
  if (!r || r[4] === false || String(r[4]).toUpperCase() === 'FALSE') return null;
  if (r[5] && new Date(r[5]) < new Date()) return null;
  return { pin: String(r[0]), institution: r[1], course: r[2], trainer: String(r[3] || '').trim() };
}
function nextRef(prefix, sh) {
  const d = Utilities.formatDate(new Date(), 'Europe/Madrid', 'yyMMdd');
  const n = Math.max(0, sh.getLastRow() - 1) + 1;
  return prefix + '-' + d + '-' + ('000' + n).slice(-4);
}
function tariff() { try { return CF_TARIFF.validate(JSON.parse(setting('tariff', ''))); } catch (e) { return CF_TARIFF.PRESETS.basic; } }
function eur(x) { return Utilities.formatString('%.2f', x).replace('.', ',') + ' €'; }
function n0(x) { return Math.round(x).toLocaleString('es-ES'); }

/* ---------- quotation ---------- */
function saveQuote(b) {
  const c = course(b.pin); if (!c) return { ok: false, error: 'pin' };
  const email = clean(b.email, 120).toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'email' };
  const lines = (b.lines || []).slice(0, 20); if (!lines.length) return { ok: false, error: 'lines' };
  const cfg = tariff(), km = Math.max(0, Math.min(5000, Number(b.km) || 0));
  const q = CF_TARIFF.quote(lines, km, cfg);
  const sh = sheet('Quotes'), ref = nextRef('PH', sh), now = new Date();
  sh.appendRow([ref, now, 'Quoted', c.pin, c.institution, clean(b.student, 60), clean(b.team, 40), email, clean(b.company, 80),
    clean(b.origin, 60), clean(b.destination, 60), km, clean(b.loadDate, 20), q.rows.length, q.tot.pallets, q.tot.gross, q.tot.chg, q.tot.ldm, q.tot.m3,
    q.tot.transport, q.tot.fuel, q.tot.pickup, q.tot.delivery, q.tot.total, q.ftl ? q.ftl.total : '', cfg.id || 'custom', clean(b.lang, 2), clean(b.source, 30), clean(b.notes, 300),
    clean(b.originCc, 2), clean(b.destinationCc, 2), clean(b.kmSource, 10), clean(b.kmProfile, 10)]);
  const ls = sheet('Lines');
  q.rows.forEach((r, i) => ls.appendRow([ref, i + 1, r.line.desc, r.line.type, r.line.n, r.line.w, r.line.l, r.line.h, r.line.kg, r.line.stack, r.line.pickup, r.line.delivery,
    r.ldm, r.m3, r.kgLdm, r.kgM3, r.gross, r.chg, r.basis, r.lhRate, r.transport, r.fuel, r.loRate, r.pickup, r.delivery, r.total]));
  const days = Number(setting('validityDays', 15)) || 15;
  const html = emailHtml(ref, b, c, q, now, new Date(now.getTime() + days * 864e5));
  MailApp.sendEmail({ to: email, cc: c.trainer || '', replyTo: setting('replyTo', ''), name: setting('senderName', 'Play Haulier · PVL.ONE'),
    subject: 'Play Haulier · Quotation ' + ref + ' · ' + clean(b.origin, 40) + ' → ' + clean(b.destination, 40), htmlBody: html });
  return { ok: true, ref, total: q.tot.total, emailedTo: email, cc: c.trainer ? 'trainer' : '' };
}

function emailHtml(ref, b, c, q, issued, valid) {
  const es = b.lang === 'es';
  const L = es ? { t: 'Cotización de grupaje', cust: 'Cliente', route: 'Ruta', load: 'Fecha de carga solicitada', iss: 'Emitida', val: 'Válida hasta',
      cols: ['#', 'Partida', 'Palés', 'Peso bruto', 'Tasable', 'Base', 'Transporte', 'Recogida', 'Entrega', 'Total'], tot: 'Total sin IVA', fuel: 'Recargo combustible',
      ftl: 'Alternativa camión completo (FTL)', note: 'Simulación formativa de Port Virtual Lab. Play Haulier es una empresa ficticia; esta cotización no tiene validez comercial.' }
    : { t: 'Groupage quotation', cust: 'Customer', route: 'Route', load: 'Requested loading date', iss: 'Issued', val: 'Valid until',
      cols: ['#', 'Consignment', 'Pallets', 'Gross', 'Chargeable', 'Basis', 'Linehaul', 'Collection', 'Delivery', 'Total'], tot: 'Total excl. VAT', fuel: 'Fuel surcharge',
      ftl: 'Full truck alternative (FTL)', note: 'Port Virtual Lab training simulation. Play Haulier is a fictitious company; this quotation has no commercial value.' };
  const fmtD = d => Utilities.formatDate(d, 'Europe/Madrid', 'dd/MM/yyyy');
  const td = "padding:8px 10px;border-bottom:1px solid #dfe7ef;font:13px Arial,sans-serif;color:#10233d;white-space:nowrap";
  const rows = q.rows.map((r, i) => `<tr><td style="${td}">${i + 1}</td><td style="${td}">${clean(r.line.desc, 80) || '—'}</td><td style="${td}">${r.line.n} ${r.line.type}</td><td style="${td}">${n0(r.gross)} kg</td><td style="${td}"><b>${n0(r.chg)} kg</b></td><td style="${td}">${r.basis}</td><td style="${td}">${eur(r.transport + r.fuel)}</td><td style="${td}">${eur(r.pickup)}</td><td style="${td}">${eur(r.delivery)}</td><td style="${td}"><b>${eur(r.total)}</b></td></tr>`).join('');
  return `<div style="background:#f5f8fb;padding:24px"><div style="max-width:720px;margin:auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #dfe7ef">
  <div style="background:#0b2d63;padding:22px 26px;color:#fff;font:700 20px Arial,sans-serif">PVL<span style="color:#009fe3">.</span>ONE · Play Haulier
  <div style="font:12px Arial,sans-serif;color:#7fd4f5;letter-spacing:2px;margin-top:6px;text-transform:uppercase">${L.t} · ${ref}</div></div>
  <div style="padding:22px 26px;font:14px Arial,sans-serif;color:#10233d;line-height:1.6">
  <p><b>${L.cust}:</b> ${clean(b.company, 80)} · ${clean(b.student, 60)} (${clean(b.team, 40)}) · ${c.institution}<br>
  <b>${L.route}:</b> ${clean(b.origin, 60)} → ${clean(b.destination, 60)}${q.km ? ' · ' + q.km + ' km' : ''}<br>
  <b>${L.load}:</b> ${clean(b.loadDate, 20)} · <b>${L.iss}:</b> ${fmtD(issued)} · <b>${L.val}:</b> ${fmtD(valid)}</p>
  <table style="border-collapse:collapse;width:100%;margin-top:10px"><tr>${L.cols.map(h => `<th style="${td};text-align:left;background:#f5f8fb;font-weight:bold">${h}</th>`).join('')}</tr>${rows}</table>
  ${q.tot.fuel ? `<p style="text-align:right;margin:10px 0 0">${L.fuel}: ${eur(q.tot.fuel)}</p>` : ''}
  <p style="text-align:right;font-size:20px;margin:8px 0"><b>${L.tot}: ${eur(q.tot.total)}</b></p>
  ${q.ftl ? `<p style="text-align:right;color:#65758a;margin:0">${L.ftl}: ${eur(q.ftl.total)}</p>` : ''}
  <p style="color:#65758a;font-size:12px;margin-top:22px">${L.note}</p></div></div></div>`;
}

/* ---------- worksheet ---------- */
function saveWorksheet(b) {
  const c = course(b.pin); if (!c) return { ok: false, error: 'pin' };
  const sh = sheet('Worksheets'), ref = nextRef('WS', sh);
  const ok = Math.max(0, Math.min(12, Number(b.correct) || 0)), all = Math.max(1, Math.min(12, Number(b.total) || 12));
  sh.appendRow([ref, new Date(), c.pin, c.institution, clean(b.student, 60), clean(b.team, 40), clean(b.email, 120), ok, all, Math.round(ok / all * 100),
    !!b.solutionViewed, JSON.stringify(b.line || {}).slice(0, 500), JSON.stringify(b.answers || {}).slice(0, 1500)]);
  return { ok: true, ref };
}

/* ---------- tracking & trainer list ---------- */
function lookup(b) {
  const ref = clean(b.ref, 20).toUpperCase(), email = clean(b.email, 120).toLowerCase();
  const rows = sheet('Quotes').getDataRange().getValues(), h = rows[0];
  const r = rows.find(x => x[0] === ref && String(x[7]).toLowerCase() === email);
  if (!r) return { ok: false, error: 'not-found' };
  return { ok: true, record: toRec(h, r) };
}
function listCourse(b) {
  if (String(b.key || '') !== String(setting('trainerKey', '~'))) return { ok: false, error: 'key' };
  const rows = sheet('Quotes').getDataRange().getValues(), h = rows[0];
  return { ok: true, records: rows.slice(1).filter(r => !b.pin || String(r[3]) === String(b.pin)).reverse().slice(0, 500).map(r => toRec(h, r)) };
}
function toRec(h, r) {
  return { ref: r[0], created: r[1], status: r[2], pin: r[3], institution: r[4], student: r[5], team: r[6], email: r[7], company: r[8],
    origin: r[9], destination: r[10], km: r[11], loadDate: r[12], lines: r[13], pallets: r[14], gross: r[15], total: r[23], ftl: r[24] };
}
