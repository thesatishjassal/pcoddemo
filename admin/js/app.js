/* =====================================================================
   Clinic CRM · screens: Today, Sessions, Clients, Payments, Reports, Settings
   Plain JS. All data comes from CRM (data.js). Every value shown is escaped.
   ===================================================================== */
(function () {
  "use strict";
  var F = window.FUNNEL, FN = window.Funnel, CRM = window.CRM, DB = CRM.DB;
  var view = document.getElementById("view");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- helpers ---------------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var money = FN.money;
  function moneyShort(n) { return n >= 10000 ? "£" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : money(Math.round(n)); }
  function fmt(d, o) { return FN.fmt(new Date(d), o); }
  function time(d) { return fmt(d, { hour: "numeric", minute: "2-digit", hour12: true }).replace(" ", "").toLowerCase(); }
  function dayLabel(ymd) {
    var t = CRM.ymdOf(new Date());
    if (ymd === t) return "Today";
    if (ymd === CRM.addDays(t, 1)) return "Tomorrow";
    if (ymd === CRM.addDays(t, -1)) return "Yesterday";
    return fmt(ymd + "T12:00:00Z", { weekday: "long", day: "numeric", month: "short" });
  }
  function ymd(d) { return CRM.ymdOf(new Date(d)); }
  function initials(name) { return name.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join("").toUpperCase(); }
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function avatar(c, mod) {
    return '<span class="avatar' + (mod ? " avatar--" + mod : "") + '" style="--h:' + hue(c.name) + '" aria-hidden="true">' + esc(initials(c.name)) + "</span>";
  }
  function client(id) { return DB.clientById[id] || { id: id, name: "Unknown client", email: "", phone: "" }; }
  function platformName(id) { return FN.platformName(id); }
  var STATUS = { upcoming: "Upcoming", completed: "Completed", "no-show": "No-show", cancelled: "Cancelled", refunded: "Refunded" };
  function badge(status) { return '<span class="badge badge--' + status + '">' + STATUS[status] + "</span>"; }
  function addonShort(id) {
    var a = F.addons.find(function (x) { return x.id === id; });
    return a ? FN.addonName(a).replace(/ and written summary/i, " + summary") : id;
  }
  function pct(n, d) { return d ? Math.round((n / d) * 100) : 0; }
  function inRange(d, from, to) { var t = new Date(d).getTime(); return t >= from && t < to; }
  function startOfMonth(offset) {
    var now = new Date(), y = +fmt(now, { year: "numeric" }), m = +fmt(now, { month: "numeric" }) - 1 + (offset || 0);
    var d = new Date(Date.UTC(y, m, 1));
    return FN.ukToDate(d.toISOString().slice(0, 10), "00:00").getTime();
  }
  function relative(d) {
    var mins = Math.round((new Date(d).getTime() - Date.now()) / 60000);
    if (mins < -60) return "";
    if (mins <= 0) return "Happening now";
    if (mins < 60) return "In " + mins + " min";
    var h = Math.floor(mins / 60);
    if (h < 24) return "In " + h + "h " + (mins % 60) + "m";
    var days = Math.round(h / 24);
    return "In " + days + " day" + (days > 1 ? "s" : "");
  }
  function waLink(phone, text) { return "https://wa.me/" + String(phone).replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : ""); }

  /* ---------------- icons ---------------- */
  var ICON = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c1-4 4-6 7-6s6 2 7 6"/><path d="M16 4a4 4 0 010 8M22 21c-.6-2.6-2-4.4-4-5.3"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-6M3 20h18"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
  };
  function icon(name, size) {
    var s = size || 20;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>";
  }
  function paintIcons(root) {
    $$("[data-icon]", root).forEach(function (el) { el.innerHTML = icon(el.getAttribute("data-icon")); });
  }

  /* ---------------- toast + sheet ---------------- */
  var toastTimer;
  function toast(msg) {
    var t = $("[data-toast]");
    t.textContent = msg;
    t.classList.add("toast--show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("toast--show"); }, 2200);
  }
  var sheet = $("[data-sheet]");
  function openSheet(title, html, bind) {
    $("[data-sheet-title]").textContent = title;
    var body = $("[data-sheet-body]");
    body.innerHTML = html;
    paintIcons(body);
    if (bind) bind(body);
    if (!sheet.open) sheet.showModal();
    body.scrollTop = 0;
  }
  function closeSheet() { if (sheet.open) sheet.close(); }
  $("[data-sheet-close]").addEventListener("click", closeSheet);
  sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });

  /* ---------------- data queries ---------------- */
  function upcoming() {
    var cut = Date.now() - 60 * 60000;
    return DB.bookings.filter(function (b) { return b.status === "upcoming" && new Date(b.start).getTime() >= cut; });
  }
  function paymentsBetween(from, to) {
    return CRM.allPayments().filter(function (p) { return inRange(p.date, from, to); });
  }
  function revenue(list) { return list.reduce(function (s, p) { return s + (p.refunded ? 0 : p.amount); }, 0); }

  /* ---------------- shared bits ---------------- */
  function banner() {
    if (DB.error) return '<div class="banner banner--error">⚠ ' + esc(DB.error) + "</div>";
    if (DB.source === "demo") {
      return '<div class="banner banner--demo">ⓘ <span>You\'re looking at <b>demo data</b>. Connect your Google Sheet in <a class="banner__link" href="#settings">Settings</a> to see real bookings.</span></div>';
    }
    return "";
  }
  function sessionRow(b, opts) {
    var c = client(b.clientId);
    var extras = b.addons.map(addonShort).concat(b.upsell ? ["Meal plan"] : []);
    return '<button class="row" type="button" data-open-booking="' + esc(b.id) + '">' +
      '<span class="row__time">' + esc(time(b.start)) + (opts && opts.withDay ? "<small>" + esc(fmt(b.start, { day: "numeric", month: "short" })) + "</small>" : "") + "</span>" +
      '<span class="row__main"><span class="row__title">' + esc(c.name) + '</span><span class="row__sub">' +
      esc(platformName(b.platform)) + (extras.length ? " · " + esc(extras.join(", ")) : "") + "</span></span>" +
      '<span class="row__side">' + badge(b.status) + "</span></button>";
  }
  function grouped(list, rowFn) {
    var html = "", last = "";
    list.forEach(function (b) {
      var k = ymd(b.start);
      if (k !== last) { html += '<div class="list__group">' + esc(dayLabel(k)) + "</div>"; last = k; }
      html += '<div class="list--card">' + rowFn(b) + "</div>";
    });
    return html.replace(/<\/div><div class="list--card">/g, "");
  }
  function empty(iconTxt, text) { return '<div class="empty"><span class="empty__icon">' + iconTxt + "</span><p>" + esc(text) + "</p></div>"; }
  function kpi(label, value, delta, mod) {
    var d = "";
    if (delta != null && isFinite(delta)) d = '<span class="kpi__delta kpi__delta--' + (delta >= 0 ? "up" : "down") + '">' + (delta >= 0 ? "▲ " : "▼ ") + Math.abs(delta) + "% vs last month</span>";
    else if (typeof delta === "string") d = '<span class="kpi__delta">' + esc(delta) + "</span>";
    return '<div class="kpi' + (mod ? " kpi--" + mod : "") + '"><span class="kpi__label">' + esc(label) + '</span><span class="kpi__value">' + esc(value) + "</span>" + d + "</div>";
  }
  function seg(name, items, active) {
    return '<div class="seg" role="tablist">' + items.map(function (it) {
      return '<button class="seg__btn' + (it[0] === active ? " seg__btn--active" : "") + '" type="button" role="tab" aria-selected="' + (it[0] === active) + '" data-seg="' + name + '" data-val="' + esc(it[0]) + '">' + esc(it[1]) + (it[2] != null ? '<span class="seg__count">' + it[2] + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  function downloadCSV(filename, rows) {
    var csv = rows.map(function (r) {
      return r.map(function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(",");
    }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("Downloaded " + filename);
  }

  /* ================= VIEWS ================= */
  var state = { sessions: "upcoming", day: null, clientSort: "recent", q: "", pay: "month", report: "90" };

  /* ---------- Today ---------- */
  function viewToday() {
    var now = Date.now();
    var up = upcoming();
    var next = up[0];
    var todayKey = CRM.ymdOf(new Date());
    var todays = DB.bookings.filter(function (b) { return ymd(b.start) === todayKey && b.status !== "cancelled"; });
    var thisM = paymentsBetween(startOfMonth(0), now), lastM = paymentsBetween(startOfMonth(-1), startOfMonth(0));
    var revNow = revenue(thisM), revLast = revenue(lastM);
    // compare like-for-like: last month up to the same day of month
    var elapsed = now - startOfMonth(0);
    var revLastSame = revenue(paymentsBetween(startOfMonth(-1), startOfMonth(-1) + elapsed));
    var sessM = DB.bookings.filter(function (b) { return inRange(b.start, startOfMonth(0), startOfMonth(1)) && b.status !== "cancelled" && b.status !== "refunded"; }).length;
    var week = up.filter(function (b) { return new Date(b.start).getTime() < now + 7 * 864e5; }).length;
    var past90 = DB.bookings.filter(function (b) { return inRange(b.start, now - 90 * 864e5, now) && (b.status === "completed" || b.status === "no-show"); });
    var noShow = pct(past90.filter(function (b) { return b.status === "no-show"; }).length, past90.length);

    var first = F.expert.name.replace(/^(Dr|Mr|Mrs|Ms|Miss)\.?\s+/i, "").split(" ")[0];
    var hour = +fmt(now, { hour: "numeric", hour12: false });
    var hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

    var nextHtml;
    if (next) {
      var c = client(next.clientId);
      nextHtml = '<section class="next" aria-label="Next session">' +
        '<span class="next__label">Next session</span>' +
        '<div class="next__time">' + esc(dayLabel(ymd(next.start))) + ", " + esc(time(next.start)) + "</div>" +
        '<span class="next__count">' + esc(relative(next.start)) + "</span>" +
        '<div class="next__client">' + avatar(c, "on-dark") + '<div><span class="next__name">' + esc(c.name) + '</span><span class="next__meta">' +
        esc(platformName(next.platform)) + (next.addons.length ? " · " + esc(next.addons.map(addonShort).join(", ")) : "") + "</span></div></div>" +
        '<div class="next__actions">' +
        (next.link ? '<a class="btn btn--light" href="' + esc(next.link) + '" target="_blank" rel="noopener">' + icon("video", 18) + " Join call</a>" : '<span class="btn btn--light" aria-disabled="true">No link yet</span>') +
        '<button class="btn btn--glass" type="button" data-open-booking="' + esc(next.id) + '">Details</button></div></section>';
    } else {
      nextHtml = '<section class="next next--empty">' + empty("☕", "No upcoming sessions. Enjoy the quiet!") + "</section>";
    }

    // Things to do
    var todo = [];
    DB.bookings.forEach(function (b) {
      var t = new Date(b.start).getTime();
      if (b.status === "completed" && !b.planSent && t > now - 21 * 864e5) todo.push([b, "Send 4-week plan", "Session on " + fmt(b.start, { day: "numeric", month: "short" })]);
      if (b.status === "upcoming" && b.addons.indexOf("labs") > -1 && t - now < 3 * 864e5 && t > now) todo.push([b, "Check blood test results arrived", dayLabel(ymd(b.start)) + ", " + time(b.start)]);
      if (b.status === "upcoming" && t < now - 60 * 60000) todo.push([b, "Mark session outcome", "Was it completed?"]);
    });
    var todoHtml = todo.length ? '<div class="list--card">' + todo.slice(0, 6).map(function (t) {
      var c = client(t[0].clientId);
      return '<button class="row" type="button" data-open-booking="' + esc(t[0].id) + '">' + avatar(c, "sm") +
        '<span class="row__main"><span class="row__title">' + esc(t[1]) + '</span><span class="row__sub">' + esc(c.name) + " · " + esc(t[2]) + "</span></span>" +
        '<span class="row__chev">' + icon("chev", 18) + "</span></button>";
    }).join("") + "</div>" : empty("✓", "All caught up.");

    var recent = CRM.allPayments().filter(function (p) { return new Date(p.date).getTime() <= now; }).slice(0, 5);

    return '<div class="view">' + banner() +
      '<div class="view__head"><h1 class="view__title">' + esc(hello) + ", <em>" + esc(first) + ".</em></h1>" +
      '<p class="view__sub">' + esc(fmt(now, { weekday: "long", day: "numeric", month: "long" })) + " · " + todays.length + " session" + (todays.length === 1 ? "" : "s") + " today</p></div>" +
      '<div class="view__grid view__grid--2"><div class="view__stack">' + nextHtml +
      '<div class="kpi-grid">' +
      kpi("Revenue this month", moneyShort(revNow), revLastSame ? Math.round(((revNow - revLastSame) / revLastSame) * 100) : null, "dark") +
      kpi("Sessions this month", sessM, "Last month: " + DB.bookings.filter(function (b) { return inRange(b.start, startOfMonth(-1), startOfMonth(0)) && b.status !== "cancelled" && b.status !== "refunded"; }).length) +
      kpi("Next 7 days", week, week ? "sessions booked" : "nothing booked") +
      kpi("No-show rate", noShow + "%", "Last 90 days") + "</div></div>" +
      '<div class="view__stack">' +
      '<section class="card card--flush"><div class="card__head"><h2 class="card__title">Today\'s schedule</h2><a class="card__link" href="#sessions">All sessions</a></div>' +
      (todays.length ? '<div class="list">' + todays.map(function (b) { return sessionRow(b); }).join("") + "</div>" : empty("📅", "No sessions today.")) + "</section>" +
      '<section class="card card--flush"><div class="card__head"><h2 class="card__title">To do</h2><span class="badge badge--rose">' + todo.length + "</span></div>" + todoHtml + "</section>" +
      '<section class="card card--flush"><div class="card__head"><h2 class="card__title">Latest payments</h2><a class="card__link" href="#payments">See all</a></div>' +
      '<div class="list">' + recent.map(payRow).join("") + "</div></section>" +
      "</div></div></div>";
  }

  /* ---------- Sessions ---------- */
  function viewSessions() {
    var now = Date.now();
    var up = upcoming();
    var past = DB.bookings.filter(function (b) { return new Date(b.start).getTime() < now - 60 * 60000 && b.status !== "cancelled" && b.status !== "refunded"; }).reverse();
    var canc = DB.bookings.filter(function (b) { return b.status === "cancelled" || b.status === "refunded"; }).reverse();
    var lists = { upcoming: up, past: past, cancelled: canc };
    var list = lists[state.sessions];

    var week = "";
    if (state.sessions === "upcoming") {
      var t = CRM.ymdOf(new Date());
      week = '<div class="week" role="group" aria-label="Next 7 days">';
      for (var i = 0; i < 7; i++) {
        var k = CRM.addDays(t, i), n = up.filter(function (b) { return ymd(b.start) === k; }).length;
        week += '<button class="week__day' + (i === 0 ? " week__day--today" : "") + (state.day === k ? " week__day--active" : "") + '" type="button" data-day="' + k + '" aria-pressed="' + (state.day === k) + '">' +
          esc(fmt(k + "T12:00:00Z", { weekday: "short" })) + "<b>" + esc(fmt(k + "T12:00:00Z", { day: "numeric" })) + "</b>" + (n ? '<span class="week__dot"></span>' : "") + "</button>";
      }
      week += "</div>";
      if (state.day) list = list.filter(function (b) { return ymd(b.start) === state.day; });
    }
    var limit = state.sessions === "upcoming" ? 200 : 60;
    return '<div class="view">' + banner() +
      '<div class="view__head"><h1 class="view__title">Sessions</h1><p class="view__sub">' + up.length + " upcoming · all times UK</p></div>" +
      seg("sessions", [["upcoming", "Upcoming", up.length], ["past", "Past", past.length], ["cancelled", "Cancelled", canc.length]], state.sessions) +
      week +
      (list.length ? '<div class="list">' + grouped(list.slice(0, limit), function (b) { return sessionRow(b); }) + "</div>" +
        (list.length > limit ? '<p class="view__more">Showing the latest ' + limit + " of " + list.length + "</p>" : "")
        : empty("📅", state.day ? "Nothing booked on this day." : "Nothing here yet.")) +
      "</div>";
  }

  function bookingSheet(id) {
    var b = DB.bookings.find(function (x) { return x.id === id; });
    if (!b) return;
    var c = client(b.clientId), now = Date.now(), t = new Date(b.start).getTime();
    var pays = CRM.paymentsOf(b), paid = pays.reduce(function (s, p) { return s + p.amount; }, 0);
    var started = t <= now;
    function rem(label, when, cond) {
      if (!cond) return "";
      var sent = now >= when;
      return '<li class="reminders__item' + (sent ? " reminders__item--sent" : "") + '"><span class="reminders__dot">' + (sent ? "✓" : "•") + "</span>" + esc(label) + "<small>" + (sent ? "Sent" : "Scheduled · " + esc(dayLabel(ymd(when))) + " " + esc(time(when))) + "</small></li>";
    }
    var active = b.status === "upcoming";
    var html =
      '<div class="profile">' + avatar(c, "lg") + '<div><div class="profile__name">' + esc(c.name) + '</div><div class="profile__sub">' + esc(c.email) + "</div><div class=\"profile__badge\">" + badge(b.status) + "</div></div></div>" +
      '<div class="contact">' +
      '<a class="contact__btn" href="tel:' + esc(c.phone) + '">' + icon("phone") + "Call</a>" +
      '<a class="contact__btn contact__btn--wa" href="' + esc(waLink(c.phone, "Hi " + c.name.split(" ")[0] + ", ")) + '" target="_blank" rel="noopener">' + icon("chat") + "WhatsApp</a>" +
      '<a class="contact__btn" href="mailto:' + esc(c.email) + '">' + icon("mail") + "Email</a></div>" +
      '<dl class="detail">' +
      '<div class="detail__row"><dt class="detail__label">When</dt><dd class="detail__value">' + esc(fmt(b.start, { weekday: "short", day: "numeric", month: "short", year: "numeric" })) + ", " + esc(time(b.start)) + " (UK)</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Length</dt><dd class="detail__value">' + F.session.minutes + " minutes</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Video</dt><dd class="detail__value">' + esc(platformName(b.platform)) + (b.link ? '<br /><a href="' + esc(b.link) + '" target="_blank" rel="noopener">' + esc(b.link.replace(/^https?:\/\//, "")) + "</a>" : "") + "</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Extras</dt><dd class="detail__value">' + (b.addons.length ? esc(b.addons.map(addonShort).join(", ")) : "None") + "</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Meal plan</dt><dd class="detail__value">' + (b.upsell ? "Bought" : "No") + "</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Paid</dt><dd class="detail__value">' + money(paid) + (b.status === "refunded" || b.status === "cancelled" ? " (refunded)" : "") + "</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Booked</dt><dd class="detail__value">' + esc(fmt(b.created, { day: "numeric", month: "short" })) + ", " + esc(time(b.created)) + "</dd></div>" +
      "</dl>" +
      (active ? '<div><div class="sheet__label">Reminders</div><ul class="reminders">' +
        rem("Confirmation email", new Date(b.created).getTime(), true) +
        rem("Email · 24 hours before", t - 24 * 36e5, true) +
        rem("WhatsApp · 2 hours before", t - 2 * 36e5, b.whatsapp) +
        rem("Email · 1 hour before", t - 36e5, true) + "</ul></div>" : "") +
      (active && b.link ? '<a class="btn btn--block" href="' + esc(b.link) + '" target="_blank" rel="noopener">' + icon("video", 18) + " Join call</a>" : "") +
      (active
        ? '<div class="actions">' + (started ? '<button class="btn btn--ok" data-set="completed">Mark completed</button><button class="btn btn--ghost" data-set="no-show">Mark no-show</button>'
          : '<button class="btn btn--ghost" data-remind>Send WhatsApp reminder</button><button class="btn btn--danger" data-set="cancelled">Cancel session</button>') + "</div>"
        : "") +
      (b.status === "completed" ? '<label class="toggle">4-week plan sent<input type="checkbox" data-plan ' + (b.planSent ? "checked" : "") + " /></label>" : "") +
      (!active ? '<button class="btn btn--ghost btn--sm btn--start" data-set="upcoming">Undo status</button>' : "") +
      '<button class="btn btn--ghost btn--block" type="button" data-open-client="' + esc(c.id) + '">Open client profile ' + icon("chev", 16) + "</button>";

    openSheet("Session", html, function (body) {
      $$("[data-set]", body).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var to = btn.getAttribute("data-set");
          if (to === "cancelled" && !confirm("Cancel this session? Remember to refund it in Stripe if it's 48+ hours away.")) return;
          CRM.editBooking(b.id, { status: to });
          toast(to === "upcoming" ? "Status reset" : "Marked as " + STATUS[to].toLowerCase());
          bookingSheet(b.id);
          render();
        });
      });
      var plan = $("[data-plan]", body);
      if (plan) plan.addEventListener("change", function () { CRM.editBooking(b.id, { planSent: plan.checked }); toast(plan.checked ? "Plan marked as sent" : "Plan marked as not sent"); render(); });
      var remind = $("[data-remind]", body);
      if (remind) remind.addEventListener("click", function () {
        window.open(waLink(c.phone, "Hi " + c.name.split(" ")[0] + ", a reminder that your " + F.session.name + " is on " + dayLabel(ymd(b.start)) + " at " + time(b.start) + " (UK time). Join here: " + (b.link || "link in your email") + " See you then!"), "_blank", "noopener");
      });
    });
  }

  /* ---------- Clients ---------- */
  function clientStats(c) {
    var bs = DB.byClient[c.id] || [];
    var spent = bs.reduce(function (s, b) { return s + CRM.paymentsOf(b).reduce(function (x, p) { return x + (p.refunded ? 0 : p.amount); }, 0); }, 0);
    var done = bs.filter(function (b) { return b.status !== "cancelled" && b.status !== "refunded"; });
    var last = done.filter(function (b) { return new Date(b.start).getTime() <= Date.now(); }).pop();
    var next = done.filter(function (b) { return b.status === "upcoming" && new Date(b.start).getTime() > Date.now(); })[0];
    return { bookings: bs, count: done.length, spent: spent, last: last, next: next, latest: bs.length ? bs[bs.length - 1].start : "" };
  }
  function viewClients() {
    var q = state.q.trim().toLowerCase();
    var list = DB.clients.map(function (c) { return { c: c, s: clientStats(c) }; }).filter(function (x) { return x.s.bookings.length; });
    if (q) list = list.filter(function (x) { return (x.c.name + " " + x.c.email + " " + x.c.phone + " " + x.c.city + " " + x.c.tags.join(" ")).toLowerCase().indexOf(q) > -1; });
    var sorts = {
      recent: function (a, b) { return a.s.latest < b.s.latest ? 1 : -1; },
      az: function (a, b) { return a.c.name.localeCompare(b.c.name); },
      spend: function (a, b) { return b.s.spent - a.s.spent; },
    };
    list.sort(sorts[state.clientSort]);
    var repeat = DB.clients.filter(function (c) { return clientStats(c).count > 1; }).length;
    return '<div class="view">' + banner() +
      '<div class="view__head"><h1 class="view__title">Clients</h1><p class="view__sub">' + DB.clients.length + " clients · " + repeat + " booked more than once</p></div>" +
      '<div class="search"><span class="search__icon">' + icon("search", 18) + '</span><input class="search__input" type="search" placeholder="Search name, email, phone or tag" value="' + esc(state.q) + '" data-search aria-label="Search clients" /></div>' +
      seg("clientSort", [["recent", "Recent"], ["az", "A–Z"], ["spend", "Top spend"]], state.clientSort) +
      (list.length ? '<div class="list list--card">' + list.map(function (x) {
        var sub = x.s.count + " session" + (x.s.count === 1 ? "" : "s") + (x.s.next ? " · next " + fmt(x.s.next.start, { day: "numeric", month: "short" }) : x.s.last ? " · last " + fmt(x.s.last.start, { day: "numeric", month: "short" }) : "");
        return '<button class="row" type="button" data-open-client="' + esc(x.c.id) + '">' + avatar(x.c) +
          '<span class="row__main"><span class="row__title">' + esc(x.c.name) + '</span><span class="row__sub">' + esc(sub) + "</span></span>" +
          '<span class="row__side"><span class="row__amount">' + money(x.s.spent) + "</span>" + (x.s.next ? '<span class="badge badge--upcoming">Booked</span>' : "") + "</span></button>";
      }).join("") + "</div>" : empty("🔍", "No clients match “" + state.q + "”.")) +
      "</div>";
  }
  function clientSheet(id) {
    var c = client(id), s = clientStats(c);
    var html =
      '<div class="profile">' + avatar(c, "lg") + '<div><div class="profile__name">' + esc(c.name) + '</div><div class="profile__sub">' + esc([c.city, c.email].filter(Boolean).join(" · ")) + "</div></div></div>" +
      '<div class="contact">' +
      '<a class="contact__btn" href="tel:' + esc(c.phone) + '">' + icon("phone") + "Call</a>" +
      '<a class="contact__btn contact__btn--wa" href="' + esc(waLink(c.phone)) + '" target="_blank" rel="noopener">' + icon("chat") + "WhatsApp</a>" +
      '<a class="contact__btn" href="mailto:' + esc(c.email) + '">' + icon("mail") + "Email</a></div>" +
      '<div class="kpi-grid">' + kpi("Sessions", s.count) + kpi("Total spent", money(s.spent)) + "</div>" +
      (c.tags.length ? '<div class="badges">' + c.tags.map(function (t) { return '<span class="badge badge--rose">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
      '<dl class="detail">' +
      '<div class="detail__row"><dt class="detail__label">Phone</dt><dd class="detail__value">' + esc(c.phone || "–") + "</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Email</dt><dd class="detail__value">' + esc(c.email) + "</dd></div>" +
      '<div class="detail__row"><dt class="detail__label">Client since</dt><dd class="detail__value">' + (s.bookings[0] ? esc(fmt(s.bookings[0].created, { month: "long", year: "numeric" })) : "–") + "</dd></div></dl>" +
      '<div><div class="sheet__label">Sessions</div><div class="list list--card">' +
      s.bookings.slice().reverse().map(function (b) { return sessionRow(b, { withDay: true }); }).join("") + "</div></div>" +
      '<label class="note"><span class="note__label">Private notes</span><textarea class="note__input" data-notes placeholder="Goals, preferences, what to follow up on…">' + esc(CRM.notes(c.id)) + '</textarea>' +
      '<span class="note__hint">Saved on this device only. Keep detailed medical notes in your secure clinical records, not here.</span></label>';
    openSheet("Client", html, function (body) {
      var ta = $("[data-notes]", body), timer;
      ta.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () { CRM.saveNotes(c.id, ta.value); toast("Notes saved"); }, 600);
      });
    });
  }

  /* ---------- Payments ---------- */
  function payRow(p) {
    var c = client(p.clientId);
    return '<button class="row" type="button" data-open-booking="' + esc(p.bookingId) + '">' + avatar(c, "sm") +
      '<span class="row__main"><span class="row__title">' + esc(c.name) + '</span><span class="row__sub">' + esc(p.label) + " · " + esc(fmt(p.date, { day: "numeric", month: "short" })) + "</span></span>" +
      '<span class="row__side"><span class="row__amount' + (p.refunded ? " row__amount--refund" : "") + '">' + money(p.amount) + "</span>" +
      (p.refunded ? '<span class="badge badge--refunded">Refunded</span>' : '<span class="badge badge--paid">Paid</span>') + "</span></button>";
  }
  function payRange() {
    var now = Date.now();
    return {
      month: [startOfMonth(0), now, "This month"],
      last: [startOfMonth(-1), startOfMonth(0), fmt(startOfMonth(-1), { month: "long" })],
      "90": [now - 90 * 864e5, now, "Last 90 days"],
      all: [0, now, "All time"],
    }[state.pay];
  }
  function viewPayments() {
    var r = payRange();
    var list = paymentsBetween(r[0], r[1]);
    var got = revenue(list);
    var refunds = list.filter(function (p) { return p.refunded; }).reduce(function (s, p) { return s + p.amount; }, 0);
    var paidList = list.filter(function (p) { return !p.refunded; });
    var orders = paidList.filter(function (p) { return p.kind === "session"; }).length;
    var sessionsOnly = paidList.filter(function (p) { return p.kind === "session"; }).length * F.session.price;
    var addonsRev = paidList.filter(function (p) { return p.kind === "session"; }).reduce(function (s, p) { return s + p.amount; }, 0) - sessionsOnly;
    var upsellRev = paidList.filter(function (p) { return p.kind === "upsell"; }).reduce(function (s, p) { return s + p.amount; }, 0);
    var parts = [["Sessions", sessionsOnly, "#3a2238"], ["Extras", addonsRev, "#c06f63"], ["Meal plans", upsellRev, "#e9b4a9"]];

    var html = "", last = "";
    list.forEach(function (p) {
      var k = ymd(p.date);
      if (k !== last) { html += (last ? "</div>" : "") + '<div class="list__group">' + esc(dayLabel(k)) + '</div><div class="list list--card">'; last = k; }
      html += payRow(p);
    });
    if (last) html += "</div>";

    return '<div class="view">' + banner() +
      '<div class="view__head"><h1 class="view__title">Payments</h1><p class="view__sub">Paid through Stripe · ' + esc(r[2]) + "</p></div>" +
      seg("pay", [["month", "This month"], ["last", "Last month"], ["90", "90 days"], ["all", "All"]], state.pay) +
      '<div class="view__stack">' +
      '<div class="kpi-grid">' + kpi("Collected", money(got), null, "dark") + kpi("Refunded", money(refunds)) +
      kpi("Payments", paidList.length) + kpi("Average order", money(orders ? Math.round(got / orders) : 0), "per booking") + "</div>" +
      '<section class="card"><div class="card__head"><h2 class="card__title">Where it came from</h2></div>' +
      '<div class="split">' + parts.map(function (p) { return '<span class="split__part" style="width:' + pct(p[1], got) + "%;background:" + p[2] + '"></span>'; }).join("") + "</div>" +
      '<div class="legend">' + parts.map(function (p) { return '<span class="legend__item"><span class="legend__dot" style="background:' + p[2] + '"></span>' + esc(p[0]) + " <b>" + money(p[1]) + "</b></span>"; }).join("") + "</div></section>" +
      '<button class="btn btn--ghost" type="button" data-export="payments">' + icon("download", 18) + " Export to CSV</button>" +
      (list.length ? html : empty("£", "No payments in this period.")) +
      "</div></div>";
  }

  /* ---------- Reports ---------- */
  function viewReports() {
    var now = Date.now(), days = +state.report, from = now - days * 864e5;
    var inR = DB.bookings.filter(function (b) { return inRange(b.created, from, now); });
    var held = DB.bookings.filter(function (b) { return inRange(b.start, from, now) && (b.status === "completed" || b.status === "no-show"); });
    var pays = paymentsBetween(from, now), rev = revenue(pays);
    var valid = inR.filter(function (b) { return b.status !== "cancelled" && b.status !== "refunded"; });
    var avg = valid.length ? rev / valid.length : 0;
    var byClient = {};
    valid.forEach(function (b) { byClient[b.clientId] = (byClient[b.clientId] || 0) + 1; });
    var everBefore = function (cid, created) { return (DB.byClient[cid] || []).some(function (b) { return b.created < created && b.status !== "cancelled"; }); };
    var returning = valid.filter(function (b) { return everBefore(b.clientId, b.created); }).length;

    // monthly revenue chart
    var months = days >= 365 ? 12 : 6, bars = [];
    for (var i = months - 1; i >= 0; i--) {
      var a = startOfMonth(-i), z = startOfMonth(-i + 1);
      bars.push({ label: fmt(a, { month: "short" }), value: revenue(paymentsBetween(a, Math.min(z, now))), current: i === 0 });
    }
    var max = Math.max.apply(null, bars.map(function (b) { return b.value; }).concat([1]));
    var chart = '<div class="chart" role="img" aria-label="Revenue by month">' + bars.map(function (b, k) {
      return '<div class="chart__col' + (b.current ? " chart__col--current" : "") + '"><div class="chart__bar" style="height:' + Math.max(2, (b.value / max) * 100) + "%;animation-delay:" + k * 50 + 'ms"><span class="chart__value">' + moneyShort(b.value) + '</span></div><span class="chart__label">' + esc(b.label) + "</span></div>";
    }).join("") + "</div>";

    // attach rates
    var meters = F.addons.map(function (a) { return [FN.addonName(a), pct(valid.filter(function (b) { return b.addons.indexOf(a.id) > -1; }).length, valid.length)]; })
      .concat([["7-day meal plan (offer)", pct(valid.filter(function (b) { return b.upsell; }).length, valid.length)],
        ["WhatsApp reminders opt-in", pct(valid.filter(function (b) { return b.whatsapp; }).length, valid.length)]]);
    var meterHtml = '<div class="meter">' + meters.map(function (m) {
      return '<div class="meter__row"><div class="meter__top"><span>' + esc(m[0]) + "</span><b>" + m[1] + '%</b></div><div class="meter__track"><div class="meter__fill" style="width:' + m[1] + '%"></div></div></div>';
    }).join("") + "</div>";

    // outcomes + platform
    var comp = held.filter(function (b) { return b.status === "completed"; }).length, ns = held.length - comp;
    var cancelled = DB.bookings.filter(function (b) { return inRange(b.start, from, now) && (b.status === "cancelled" || b.status === "refunded"); }).length;
    var meet = valid.filter(function (b) { return b.platform === "meet"; }).length;
    function splitCard(title, parts) {
      var total = parts.reduce(function (s, p) { return s + p[1]; }, 0);
      return '<section class="card"><div class="card__head"><h2 class="card__title">' + esc(title) + '</h2></div><div class="split">' +
        parts.map(function (p) { return '<span class="split__part" style="width:' + pct(p[1], total) + "%;background:" + p[2] + '"></span>'; }).join("") + '</div><div class="legend">' +
        parts.map(function (p) { return '<span class="legend__item"><span class="legend__dot" style="background:' + p[2] + '"></span>' + esc(p[0]) + " <b>" + p[1] + "</b> (" + pct(p[1], total) + "%)</span>"; }).join("") + "</div></section>";
    }

    // heatmap: weekday × time
    var times = [];
    Object.keys(F.availability.days).forEach(function (d) { F.availability.days[d].forEach(function (t) { if (times.indexOf(t) < 0) times.push(t); }); });
    times.sort();
    var dows = [1, 2, 3, 4, 5, 6], counts = {}, hmax = 1;
    valid.forEach(function (b) {
      var dw = new Date(ymd(b.start) + "T12:00:00Z").getUTCDay();
      var tm = fmt(b.start, { hour: "2-digit", minute: "2-digit", hour12: false });
      var k = dw + "_" + tm;
      counts[k] = (counts[k] || 0) + 1;
      hmax = Math.max(hmax, counts[k]);
    });
    var heat = '<div class="heat" style="grid-template-columns:44px repeat(' + dows.length + ',1fr)" role="table" aria-label="Bookings by day and time"><span></span>' +
      dows.map(function (d) { return '<span class="heat__label">' + ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d] + "</span>"; }).join("");
    times.forEach(function (t) {
      heat += '<span class="heat__label heat__label--row">' + esc(time(FN.ukToDate("2026-06-01", t))) + "</span>";
      dows.forEach(function (d) {
        var n = counts[d + "_" + t] || 0;
        heat += '<span class="heat__cell" style="--a:' + (0.06 + (n / hmax) * 0.8).toFixed(2) + '" title="' + n + ' bookings">' + (n || "") + "</span>";
      });
    });
    heat += "</div>";

    var lead = valid.length ? Math.round(valid.reduce(function (s, b) { return s + (new Date(b.start) - new Date(b.created)); }, 0) / valid.length / 864e5 * 10) / 10 : 0;

    return '<div class="view">' + banner() +
      '<div class="view__head"><h1 class="view__title">Reports</h1><p class="view__sub">How your sessions and offers are doing</p></div>' +
      seg("report", [["30", "30 days"], ["90", "90 days"], ["365", "12 months"]], state.report) +
      '<div class="view__stack">' +
      '<div class="kpi-grid">' + kpi("Revenue", moneyShort(rev), null, "dark") + kpi("Bookings", valid.length, "paid, not cancelled") +
      kpi("Average order", money(Math.round(avg)), "session + extras") + kpi("Returning clients", pct(returning, valid.length) + "%", returning + " repeat bookings") + "</div>" +
      '<section class="card"><div class="card__head"><h2 class="card__title">Revenue by month</h2><span class="card__meta">' + months + " months</span></div>" + chart + "</section>" +
      '<div class="view__grid view__grid--even">' +
      '<section class="card"><div class="card__head"><h2 class="card__title">Extras and offers</h2><span class="badge">of bookings</span></div>' + meterHtml + "</section>" +
      '<div class="view__stack">' +
      splitCard("Session outcomes", [["Completed", comp, "#2f7a57"], ["No-show", ns, "#b7791f"], ["Cancelled", cancelled, "#b3261e"]]) +
      splitCard("Video platform", [["Google Meet", meet, "#3a2238"], ["Zoom", valid.length - meet, "#c06f63"]]) +
      '<section class="card"><div class="card__head"><h2 class="card__title">Booking lead time</h2></div><p class="stat"><b class="stat__value">' + lead + ' days</b><span class="stat__label">on average between booking and session</span></p></section>' +
      "</div></div>" +
      '<section class="card"><div class="card__head"><h2 class="card__title">Busiest times</h2><span class="badge">bookings · UK time</span></div>' + heat + "</section>" +
      '<button class="btn btn--ghost" type="button" data-export="report">' + icon("download", 18) + " Export bookings to CSV</button>" +
      "</div></div>";
  }

  /* ---------- Settings ---------- */
  var installEvent = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvent = e; });
  function viewSettings() {
    var s = CRM.settings();
    return '<div class="view">' +
      '<div class="view__head"><h1 class="view__title">Settings</h1><p class="view__sub">' + esc(F.expert.practice) + "</p></div>" +
      '<div class="view__stack">' +
      '<section class="card setting"><span class="setting__label">Your bookings (Google Sheet)</span>' +
      '<span class="setting__hint">In Make, add every booking as a row in a Google Sheet. Then in Google Sheets: File → Share → Publish to web → choose the sheet → CSV, and paste the link here.</span>' +
      '<input class="setting__input" type="url" placeholder="https://docs.google.com/spreadsheets/d/e/…/pub?output=csv" value="' + esc(s.sheetUrl) + '" data-sheet-url />' +
      '<div class="setting__row"><button class="btn btn--sm" type="button" data-save-sheet>Save and load</button>' + (s.sheetUrl ? '<button class="btn btn--sm btn--ghost" type="button" data-demo>Use demo data</button>' : "") + "</div>" +
      '<span class="setting__hint">Column headings the sheet needs (first row):</span>' +
      '<div class="code">created_at,name,email,phone,whatsapp_reminders,slot_utc,platform,addons,total_gbp,upsell,status,link</div>' +
      '<span class="setting__hint">Currently showing: <b>' + (DB.source === "demo" ? "demo data" : "your sheet") + "</b>" + (DB.loadedAt ? " · loaded " + esc(time(DB.loadedAt)) : "") + "</span></section>" +

      '<section class="card setting"><span class="setting__label">PIN lock</span>' +
      '<span class="setting__hint">Asks for a 4-digit PIN when the app opens on this device. It stops casual snooping only. It is not a replacement for a proper login on your website.</span>' +
      '<input class="setting__input" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="New 4-digit PIN" data-pin />' +
      '<div class="setting__row"><button class="btn btn--sm" type="button" data-save-pin>' + (s.pinHash ? "Change PIN" : "Set PIN") + "</button>" +
      (s.pinHash ? '<button class="btn btn--sm btn--ghost" type="button" data-remove-pin>Remove PIN</button><button class="btn btn--sm btn--ghost" type="button" data-lock-now>Lock now</button>' : "") + "</div></section>" +

      '<section class="card setting"><span class="setting__label">Install on your phone</span>' +
      '<span class="setting__hint"><b>iPhone:</b> open this page in Safari → Share → Add to Home Screen.<br /><b>Android:</b> open in Chrome → ⋮ menu → Install app.</span>' +
      (installEvent ? '<button class="btn btn--sm" type="button" data-install>Install app</button>' : "") + "</section>" +

      '<section class="card setting"><span class="setting__label">Data on this device</span>' +
      '<span class="setting__hint">Session statuses, “plan sent” ticks and private notes are saved in this browser only.</span>' +
      '<div class="setting__row"><button class="btn btn--sm btn--danger" type="button" data-reset>Clear my changes and notes</button></div></section>' +
      "</div></div>";
  }

  /* ================= ROUTER ================= */
  var VIEWS = {
    today: [viewToday, "Today"],
    sessions: [viewSessions, "Sessions"],
    clients: [viewClients, "Clients"],
    payments: [viewPayments, "Payments"],
    reports: [viewReports, "Reports"],
    settings: [viewSettings, "Settings"],
  };
  function route() { var h = location.hash.replace("#", ""); return VIEWS[h] ? h : "today"; }
  function render(keepScroll) {
    var r = route(), y = window.scrollY;
    view.innerHTML = VIEWS[r][0]();
    paintIcons(view);
    $$("[data-tab]").forEach(function (a) {
      var on = a.getAttribute("data-tab") === r;
      a.classList.toggle("tabbar__item--active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    $("[data-bar-title]").textContent = VIEWS[r][1];
    $("[data-bar-sub]").textContent = F.expert.name + " · " + (DB.source === "demo" ? "Demo data" : "Live data");
    document.title = VIEWS[r][1] + " · Clinic CRM";
    if (keepScroll) window.scrollTo(0, y);
  }
  window.addEventListener("hashchange", function () { closeSheet(); render(); window.scrollTo(0, 0); });

  /* one listener for every screen */
  view.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open-booking],[data-open-client],[data-seg],[data-day],[data-export],[data-save-sheet],[data-demo],[data-save-pin],[data-remove-pin],[data-lock-now],[data-install],[data-reset]");
    if (!t) return;
    if (t.hasAttribute("data-open-booking")) return bookingSheet(t.getAttribute("data-open-booking"));
    if (t.hasAttribute("data-open-client")) return clientSheet(t.getAttribute("data-open-client"));
    if (t.hasAttribute("data-seg")) { state[t.getAttribute("data-seg")] = t.getAttribute("data-val"); if (t.getAttribute("data-seg") === "sessions") state.day = null; return render(true); }
    if (t.hasAttribute("data-day")) { var d = t.getAttribute("data-day"); state.day = state.day === d ? null : d; return render(true); }
    if (t.hasAttribute("data-export")) return exportCSV(t.getAttribute("data-export"));
    if (t.hasAttribute("data-save-sheet")) {
      var url = $("[data-sheet-url]").value.trim();
      if (url && !/^https:\/\//.test(url)) return toast("Please paste a full https:// link");
      CRM.settings({ sheetUrl: url });
      return reload(url ? "Loading your sheet…" : "Using demo data");
    }
    if (t.hasAttribute("data-demo")) { CRM.settings({ sheetUrl: "" }); return reload("Using demo data"); }
    if (t.hasAttribute("data-save-pin")) {
      var pin = $("[data-pin]").value;
      if (!/^\d{4}$/.test(pin)) return toast("PIN must be 4 digits");
      CRM.settings({ pinHash: hash(pin) });
      unlocked(true);
      toast("PIN saved");
      return render(true);
    }
    if (t.hasAttribute("data-remove-pin")) { CRM.settings({ pinHash: "" }); toast("PIN removed"); return render(true); }
    if (t.hasAttribute("data-lock-now")) return lock();
    if (t.hasAttribute("data-install") && installEvent) { installEvent.prompt(); installEvent = null; return; }
    if (t.hasAttribute("data-reset")) {
      if (!confirm("Clear all statuses, ticks and notes saved on this device?")) return;
      CRM.resetLocal();
      return reload("Cleared");
    }
  });
  // client search (debounced, keeps focus)
  view.addEventListener("input", function (e) {
    if (!e.target.matches("[data-search]")) return;
    state.q = e.target.value;
    clearTimeout(view._t);
    view._t = setTimeout(function () {
      var pos = e.target.selectionStart;
      render(true);
      var s = $("[data-search]");
      s.focus();
      s.setSelectionRange(pos, pos);
    }, 200);
  });
  // links inside sheets that open other sheets
  $("[data-sheet-body]").addEventListener("click", function (e) {
    var t = e.target.closest("[data-open-booking],[data-open-client]");
    if (!t) return;
    if (t.hasAttribute("data-open-booking")) bookingSheet(t.getAttribute("data-open-booking"));
    else clientSheet(t.getAttribute("data-open-client"));
  });

  function exportCSV(kind) {
    var stamp = CRM.ymdOf(new Date());
    if (kind === "payments") {
      var r = payRange();
      return downloadCSV("payments-" + stamp + ".csv", [["date", "client", "email", "item", "amount_gbp", "status"]].concat(
        paymentsBetween(r[0], r[1]).map(function (p) { var c = client(p.clientId); return [p.date.slice(0, 10), c.name, c.email, p.label, p.amount, p.refunded ? "refunded" : "paid"]; })));
    }
    return downloadCSV("bookings-" + stamp + ".csv", [["session_uk", "client", "email", "phone", "platform", "extras", "meal_plan", "whatsapp", "status", "booked_on"]].concat(
      DB.bookings.map(function (b) {
        var c = client(b.clientId);
        return [fmt(b.start, { year: "numeric", month: "2-digit", day: "2-digit" }) + " " + fmt(b.start, { hour: "2-digit", minute: "2-digit", hour12: false }),
          c.name, c.email, c.phone, platformName(b.platform), b.addons.map(addonShort).join(" + "), b.upsell ? "yes" : "no", b.whatsapp ? "yes" : "no", b.status, b.created.slice(0, 10)];
      })));
  }

  function reload(msg) {
    var btn = $("[data-refresh]");
    btn.classList.add("is-spinning");
    if (msg) toast(msg);
    return CRM.load().then(function () {
      btn.classList.remove("is-spinning");
      render(true);
      if (!msg) toast(DB.error ? "Couldn't refresh" : "Up to date");
    });
  }
  $("[data-refresh]").addEventListener("click", function () { reload(); });

  /* ================= PIN LOCK ================= */
  // Simple salted hash: enough for a device lock, not for real security.
  function hash(pin) {
    var h = 2166136261, s = "crm:" + F.expert.email + ":" + pin;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  var lockEl = $("[data-lock]"), entry = "";
  function unlocked(v) {
    try { if (v) sessionStorage.setItem("crm_unlocked", String(Date.now())); else sessionStorage.removeItem("crm_unlocked"); } catch (e) {}
  }
  function isUnlocked() { try { return !!sessionStorage.getItem("crm_unlocked"); } catch (e) { return false; } }
  function paintDots() {
    $("[data-lock-dots]").innerHTML = [0, 1, 2, 3].map(function (i) { return '<span class="lock__dot' + (i < entry.length ? " lock__dot--on" : "") + '"></span>'; }).join("");
  }
  function lock() {
    if (!CRM.settings().pinHash) return;
    unlocked(false);
    entry = "";
    paintDots();
    closeSheet();
    lockEl.hidden = false;
  }
  function buildPad() {
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];
    $("[data-lock-pad]").innerHTML = keys.map(function (k) {
      return k ? '<button class="lock__key' + (k === "⌫" ? " lock__key--plain" : "") + '" type="button" data-key="' + k + '" aria-label="' + (k === "⌫" ? "Delete" : k) + '">' + k + "</button>" : "<span></span>";
    }).join("");
    $("[data-lock-pad]").addEventListener("click", function (e) {
      var k = e.target.closest("[data-key]");
      if (k) press(k.getAttribute("data-key"));
    });
    document.addEventListener("keydown", function (e) {
      if (lockEl.hidden) return;
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") press("⌫");
    });
  }
  function press(k) {
    if (k === "⌫") entry = entry.slice(0, -1);
    else if (entry.length < 4) entry += k;
    paintDots();
    if (entry.length === 4) {
      if (hash(entry) === CRM.settings().pinHash) {
        unlocked(true);
        lockEl.hidden = true;
        entry = "";
      } else {
        var dots = $("[data-lock-dots]");
        dots.classList.add("lock__dots--shake");
        $("[data-lock-sub]").textContent = "Wrong PIN. Try again.";
        setTimeout(function () { dots.classList.remove("lock__dots--shake"); entry = ""; paintDots(); }, 450);
      }
    }
  }
  // re-lock after 5 minutes in the background
  var hiddenAt = 0;
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > 5 * 60000) lock();
  });

  /* ================= START ================= */
  paintIcons(document);
  buildPad();
  paintDots();
  if (CRM.settings().pinHash && !isUnlocked()) lockEl.hidden = false;
  view.innerHTML = '<div class="view">' + empty("…", "Loading your clinic…") + "</div>";
  CRM.load().then(function () { render(); });
  // refresh the "Today" countdowns every minute
  setInterval(function () { if (route() === "today" && !sheet.open && !document.hidden) render(true); }, 60000);

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
