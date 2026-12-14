/* =====================================================================
   CRM data layer
   Source 1 (default): DEMO data, generated on this device.
   Source 2: a published Google Sheet (CSV) that Make.com fills with
             every booking from the funnel. Set it in Settings.
   Your own changes (status, notes, plan sent) are saved on this device.
   ===================================================================== */
(function () {
  "use strict";
  var F = window.FUNNEL;
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  var K = { edits: "crm_edits", notes: "crm_notes", settings: "crm_settings", cache: "crm_sheet_cache" };

  /* ---------- Demo data (seeded, so it looks the same every load) ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var FIRST = ["Aisha", "Sophie", "Priya", "Hannah", "Zara", "Emily", "Fatima", "Chloe", "Meera", "Grace", "Amara", "Lucy", "Sana", "Olivia", "Nadia", "Ella", "Riya", "Holly", "Leila", "Jess", "Ananya", "Megan", "Yasmin", "Katie", "Divya", "Laura", "Hira", "Rachel", "Noor", "Amy"];
  var LAST = ["Khan", "Patel", "Smith", "Ali", "Jones", "Shah", "Taylor", "Begum", "Brown", "Ahmed", "Wilson", "Gupta", "Evans", "Hussain", "Clarke", "Rao", "Walker", "Malik", "Hughes", "Singh"];
  var CITY = ["London", "Manchester", "Birmingham", "Leeds", "Bristol", "Glasgow", "Leicester", "Cardiff", "Liverpool", "Nottingham"];
  var TAGS = ["New to PCOS", "Trying to conceive", "Insulin resistance", "Vegetarian", "Shift worker", "Post-diagnosis"];

  function ukDate(ymd, hm) { return window.Funnel.ukToDate(ymd, hm); }
  function ymdOf(d) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: F.availability.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  }
  function addDays(ymd, n) {
    var p = ymd.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n, 12)).toISOString().slice(0, 10);
  }

  function demo() {
    var r = rng(20261211), pick = function (a) { return a[Math.floor(r() * a.length)]; };
    var clients = [], bookings = [];
    var today = ymdOf(new Date()), now = Date.now();
    var nClients = 64;
    for (var i = 0; i < nClients; i++) {
      var fn = FIRST[i % FIRST.length], ln = pick(LAST);
      clients.push({
        id: "c" + (i + 1),
        name: fn + " " + ln,
        email: (fn + "." + ln).toLowerCase() + (i > 29 ? i : "") + "@example.com",
        phone: "+44 7700 9" + String(10000 + Math.floor(r() * 89999)).slice(0, 5),
        city: pick(CITY),
        tags: r() < 0.7 ? [pick(TAGS)].concat(r() < 0.3 ? [pick(TAGS)] : []).filter(function (t, k, a) { return a.indexOf(t) === k; }) : [],
      });
    }
    // Spread bookings from ~180 days ago to 21 days ahead, busier recently.
    var used = {};
    for (var d = -180; d <= 21; d++) {
      var ymd = addDays(today, d);
      var dow = new Date(ymd + "T12:00:00Z").getUTCDay();
      var times = F.availability.days[dow] || [];
      var busy = d > 0 ? 0.4 * (1 - d / 24) : 0.12 + (0.22 * (180 + d)) / 180;
      times.forEach(function (hm) {
        if (r() > busy) return;
        var start = ukDate(ymd, hm);
        var key = start.toISOString();
        if (used[key]) return;
        used[key] = 1;
        var c = clients[Math.floor(Math.pow(r(), 1.3) * nClients)];
        var addons = F.addons.filter(function () { return r() < 0.32; }).map(function (a) { return a.id; });
        var upsell = r() < 0.22;
        var past = start.getTime() < now;
        var status = "upcoming";
        if (past) {
          var x = r();
          status = x < 0.06 ? "no-show" : x < 0.1 ? "cancelled" : x < 0.115 ? "refunded" : "completed";
        } else if (r() < 0.04) status = "cancelled";
        var created = new Date(Math.min(
          start.getTime() - (1 + Math.floor(r() * 12)) * 86400000 - Math.floor(r() * 36e6),
          now - Math.floor(r() * 5 * 86400000) - 3600000
        ));
        var plat = r() < 0.68 ? "meet" : "zoom";
        bookings.push({
          id: "b" + (bookings.length + 1001),
          clientId: c.id,
          start: key,
          created: created.toISOString(),
          platform: plat,
          addons: addons,
          upsell: upsell,
          whatsapp: r() < 0.64,
          status: status,
          link: plat === "meet" ? "https://meet.google.com/abc-" + Math.floor(r() * 9000 + 1000) + "-xyz" : "https://zoom.us/j/8" + Math.floor(r() * 9e8),
          planSent: past && status === "completed" && r() < 0.9,
        });
      });
    }
    return { clients: clients, bookings: bookings, source: "demo" };
  }

  /* ---------- Google Sheet (CSV) ---------- */
  // Expected columns (Make writes one row per booking):
  // created_at, name, email, phone, whatsapp_reminders, slot_utc, platform, addons, total_gbp, upsell, status, link
  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') q = false;
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
  }
  function fromSheet(text) {
    var rows = parseCSV(text);
    if (rows.length < 2) throw new Error("The sheet has no bookings yet.");
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var col = function (r, name) { var i = head.indexOf(name); return i > -1 ? (r[i] || "").trim() : ""; };
    if (head.indexOf("email") < 0 || head.indexOf("slot_utc") < 0) throw new Error("The sheet needs at least 'email' and 'slot_utc' columns.");
    var clients = {}, bookings = [];
    rows.slice(1).forEach(function (r, i) {
      var email = col(r, "email").toLowerCase();
      var start = new Date(col(r, "slot_utc"));
      if (!email || isNaN(start)) return;
      if (!clients[email]) {
        clients[email] = { id: "c_" + email, name: col(r, "name") || email, email: email, phone: col(r, "phone"), city: "", tags: [] };
      }
      var addonsRaw = col(r, "addons");
      var st = (col(r, "status") || "").toLowerCase();
      bookings.push({
        id: "s" + (i + 1),
        clientId: clients[email].id,
        start: start.toISOString(),
        created: col(r, "created_at") || start.toISOString(),
        platform: /zoom/i.test(col(r, "platform")) ? "zoom" : "meet",
        addons: addonsRaw && addonsRaw !== "base" ? addonsRaw.split(/[+,\s]+/).filter(Boolean) : [],
        upsell: /^(yes|true|1)$/i.test(col(r, "upsell")),
        whatsapp: /^(yes|true|1)$/i.test(col(r, "whatsapp_reminders")),
        status: ["completed", "no-show", "cancelled", "refunded"].indexOf(st) > -1 ? st : start.getTime() < Date.now() ? "completed" : "upcoming",
        link: col(r, "link"),
        planSent: false,
      });
    });
    return { clients: Object.keys(clients).map(function (k) { return clients[k]; }), bookings: bookings, source: "sheet" };
  }

  /* ---------- Store ---------- */
  var DB = { clients: [], bookings: [], source: "demo", loadedAt: null, error: "" };

  function applyEdits() {
    var edits = LS.get(K.edits, {});
    DB.bookings.forEach(function (b) {
      var e = edits[b.id];
      if (e) Object.keys(e).forEach(function (k) { b[k] = e[k]; });
    });
    DB.bookings.sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    DB.byClient = {};
    DB.bookings.forEach(function (b) { (DB.byClient[b.clientId] = DB.byClient[b.clientId] || []).push(b); });
    DB.clientById = {};
    DB.clients.forEach(function (c) { DB.clientById[c.id] = c; });
  }

  function load() {
    var s = settings();
    DB.error = "";
    if (!s.sheetUrl) {
      Object.assign(DB, demo());
      DB.loadedAt = new Date().toISOString();
      applyEdits();
      return Promise.resolve(DB);
    }
    return fetch(s.sheetUrl, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("Couldn't open the sheet (" + r.status + ")."); return r.text(); })
      .then(function (text) {
        LS.set(K.cache, { text: text, at: new Date().toISOString() });
        Object.assign(DB, fromSheet(text));
        DB.loadedAt = new Date().toISOString();
      })
      .catch(function (err) {
        var cached = LS.get(K.cache, null);
        DB.error = err.message + (cached ? " Showing the last saved copy." : "");
        if (cached) { Object.assign(DB, fromSheet(cached.text)); DB.loadedAt = cached.at; }
        else Object.assign(DB, { clients: [], bookings: [], source: "sheet" });
      })
      .then(function () { applyEdits(); return DB; });
  }

  /* ---------- Money ---------- */
  function addonPrice(id) {
    var a = F.addons.find(function (x) { return x.id === id; });
    return a ? a.price : 0;
  }
  // Payments for one booking: session (+ add-ons) and the upsell are separate charges.
  function paymentsOf(b) {
    var out = [];
    // Cancelled sessions are treated as refunded (in line with the 48-hour policy).
    var main = F.session.price + b.addons.reduce(function (s, id) { return s + addonPrice(id); }, 0);
    var refunded = b.status === "refunded" || b.status === "cancelled";
    out.push({ id: b.id + "-p", bookingId: b.id, clientId: b.clientId, date: b.created, kind: "session", label: F.session.name + (b.addons.length ? " + " + b.addons.length + " extra" + (b.addons.length > 1 ? "s" : "") : ""), amount: main, refunded: refunded });
    if (b.upsell) out.push({ id: b.id + "-u", bookingId: b.id, clientId: b.clientId, date: b.created, kind: "upsell", label: "7-day meal plan", amount: F.upsell.price, refunded: false });
    return out;
  }
  function allPayments() {
    return DB.bookings.reduce(function (a, b) { return a.concat(paymentsOf(b)); }, [])
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }

  /* ---------- Edits ---------- */
  function editBooking(id, patch) {
    var edits = LS.get(K.edits, {});
    edits[id] = Object.assign(edits[id] || {}, patch);
    LS.set(K.edits, edits);
    var b = DB.bookings.find(function (x) { return x.id === id; });
    if (b) Object.assign(b, patch);
  }
  function notes(clientId) { return LS.get(K.notes, {})[clientId] || ""; }
  function saveNotes(clientId, text) {
    var all = LS.get(K.notes, {});
    all[clientId] = text;
    LS.set(K.notes, all);
  }
  function settings(patch) {
    var s = LS.get(K.settings, { sheetUrl: "", pinHash: "" });
    if (patch) { s = Object.assign(s, patch); LS.set(K.settings, s); }
    return s;
  }
  function resetLocal() {
    [K.edits, K.notes, K.cache].forEach(LS.del);
  }

  window.CRM = {
    DB: DB, load: load, paymentsOf: paymentsOf, allPayments: allPayments, addonPrice: addonPrice,
    editBooking: editBooking, notes: notes, saveNotes: saveNotes, settings: settings, resetLocal: resetLocal,
    ymdOf: ymdOf, addDays: addDays, parseCSV: parseCSV, fromSheet: fromSheet,
  };
})();
