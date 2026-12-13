/* PVL CargoFlow · quotation database client
   Production: a Google Apps Script web app (see backend/Code.gs) stores every quotation in a
   Google Sheet and emails it to the student with the trainer in copy.
   Preview / no URL configured: DEMO mode. Quotations are kept in this browser only and the
   email is shown on screen instead of being sent. */
(function () {
  "use strict";
  const LS = "cf2-";
  const get = (k, d) => { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} };
  const cfgUrl = () => String(get("backend", "") || (window.CF_DATA && window.CF_DATA.backend && window.CF_DATA.backend.url) || "").trim();
  const pad = (n, l) => String(n).padStart(l, "0");
  const today = () => { const d = new Date(); return `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1, 2)}${pad(d.getDate(), 2)}`; };

  async function call(body) {
    const url = cfgUrl();
    // text/plain avoids the CORS preflight that Apps Script cannot answer.
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), redirect: "follow" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json(); if (!j.ok) throw new Error(j.error || "Server error"); return j;
  }

  const B = {
    url: cfgUrl,
    setUrl(u) { set("backend", String(u || "").trim()); },
    live() { return /^https:\/\/script\.google(usercontent)?\.com\//.test(cfgUrl()); },

    /* kind: "quote" | "worksheet". payload already contains everything needed for the record. */
    async submit(kind, payload) {
      if (B.live()) return call(Object.assign({ action: kind }, payload));
      const box = get("outbox", []), seq = (get("seq", 0) || 0) + 1; set("seq", seq);
      const ref = (kind === "quote" ? "PH-" : "WS-") + today() + "-" + pad(seq, 4);
      const rec = Object.assign({ ref, kind, created: new Date().toISOString(), status: kind === "quote" ? "Quoted" : "Submitted" }, payload);
      box.unshift(rec); set("outbox", box.slice(0, 300));
      return { ok: true, ref, demo: true, record: rec };
    },
    /* Road distance between two points, for free origin/destination quotations.
       The routing provider (Google Routes API or equivalent) is called BY THE APPS
       SCRIPT, which holds the API key in Script Properties. A key shipped in this file
       would be public: the site is served from GitHub Pages, so anyone could read it
       and spend the course's routing budget.
       Returns { km, provider, profile }. profile says whether a truck profile was used;
       a car profile must be shown to the student as a teaching estimate. */
    async distance(from, to) {
      if (!B.live()) throw new Error("no-backend");
      const j = await call({ action: "distance", from, to });
      if (!(+j.km > 0)) throw new Error("no-route");
      return { km: +j.km, provider: j.provider || "", profile: j.profile || "", partialMatch: !!j.partialMatch };
    },
    async lookup(ref, email) {
      ref = String(ref || "").trim().toUpperCase(); email = String(email || "").trim().toLowerCase();
      if (B.live()) return call({ action: "lookup", ref, email });
      const rec = get("outbox", []).find(r => r.ref === ref && (!email || String(r.email || "").toLowerCase() === email));
      return rec ? { ok: true, demo: true, record: rec } : { ok: false, error: "not-found" };
    },
    async list(pin, key) {
      if (B.live()) return call({ action: "list", pin, key });
      return { ok: true, demo: true, records: get("outbox", []).filter(r => !pin || String(r.pin) === String(pin)) };
    },
    clearDemo() { set("outbox", []); set("seq", 0); }
  };
  window.CF_BACKEND = B;
})();
