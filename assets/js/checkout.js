/* Checkout: 1 time + video call → 2 details + reminders → 3 extras + pay. */
(function () {
  "use strict";
  var FN = window.Funnel, F = FN.F;
  var DRAFT_KEY = "pcos_funnel_draft";

  var state = Object.assign(
    { day: null, slot: null, platform: F.platforms[0].id, name: "", email: "", phone: "", whatsapp: false, addons: [], terms: false },
    FN.store.get(DRAFT_KEY) || {}
  );
  state.terms = false; // always ask again

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var save = function () { FN.store.set(DRAFT_KEY, state); };

  /* ---------- Availability ---------- */
  function ukYmd(date) {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: F.availability.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
    return p; // YYYY-MM-DD
  }
  function addDays(ymd, n) {
    var p = ymd.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n, 12));
    return d.toISOString().slice(0, 10);
  }
  function buildDays() {
    var A = F.availability, today = ukYmd(new Date());
    var earliest = Date.now() + A.minNoticeHours * 3600000;
    var days = [];
    for (var i = 0; i < A.daysAhead; i++) {
      var ymd = addDays(today, i);
      var noon = FN.ukToDate(ymd, "12:00");
      var dow = new Date(Date.UTC.apply(null, ymd.split("-").map(function (v, k) { return k === 1 ? v - 1 : +v; }))).getUTCDay();
      var times = (A.days[dow] || []).filter(function (hm) {
        if (A.blocked.indexOf(ymd) > -1 || A.blocked.indexOf(ymd + "T" + hm) > -1) return false;
        return FN.ukToDate(ymd, hm).getTime() >= earliest;
      });
      days.push({
        ymd: ymd,
        dow: FN.fmt(noon, { weekday: "short" }),
        date: FN.fmt(noon, { day: "numeric" }),
        month: FN.fmt(noon, { month: "short" }),
        long: FN.fmt(noon, { weekday: "long", day: "numeric", month: "long" }),
        slots: times.map(function (hm) {
          var d = FN.ukToDate(ymd, hm);
          return { iso: d.toISOString(), label: FN.fmtSlot(d.toISOString()).time };
        }),
      });
    }
    return days;
  }
  var DAYS = buildDays();

  /* ---------- Step 1 rendering ---------- */
  function renderDays() {
    var wrap = $("[data-days]");
    wrap.innerHTML = "";
    DAYS.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "date-picker__day" + (state.day === d.ymd ? " date-picker__day--selected" : "");
      b.disabled = !d.slots.length;
      b.setAttribute("aria-pressed", state.day === d.ymd);
      b.setAttribute("aria-label", d.long + (d.slots.length ? ", " + d.slots.length + " times free" : ", fully booked"));
      b.innerHTML = '<span class="date-picker__dow">' + d.dow + '</span><span class="date-picker__date">' + d.date + '</span><span class="date-picker__month">' + d.month + "</span>";
      b.addEventListener("click", function () {
        state.day = d.ymd;
        if (!d.slots.some(function (s) { return s.iso === state.slot; })) state.slot = null;
        save(); renderDays(); renderSlots(); renderSummary();
      });
      wrap.appendChild(b);
    });
    var sel = DAYS.find(function (d) { return d.ymd === state.day; });
    $("[data-month]").textContent = sel ? sel.long : "Next " + F.availability.daysAhead + " days";
  }

  function renderSlots() {
    var wrap = $("[data-slots]"), day = DAYS.find(function (d) { return d.ymd === state.day; });
    wrap.innerHTML = "";
    $("[data-day-label]").textContent = day ? day.slots.length + (day.slots.length === 1 ? " time free" : " times free") : "Pick a day first";
    if (!day) {
      var p = document.createElement("p");
      p.className = "slot-grid__empty";
      p.textContent = "Choose a day above to see free times.";
      wrap.appendChild(p);
      return;
    }
    day.slots.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "slot-grid__slot" + (state.slot === s.iso ? " slot-grid__slot--selected" : "");
      b.textContent = s.label;
      b.setAttribute("aria-pressed", state.slot === s.iso);
      b.addEventListener("click", function () {
        state.slot = s.iso;
        FN.track("slot_selected", { slot: s.iso });
        save(); renderSlots(); renderSummary(); clearError(1);
      });
      wrap.appendChild(b);
    });
  }

  function renderPlatforms() {
    var wrap = $("[data-platforms]");
    F.platforms.forEach(function (p) {
      var label = document.createElement("label");
      label.className = "choice__option";
      label.innerHTML =
        '<input class="choice__input" type="radio" name="platform" value="' + p.id + '"' + (state.platform === p.id ? " checked" : "") + " />" +
        '<span><span class="choice__name">' + p.name + '</span><span class="choice__note">' + p.note + "</span></span>";
      label.querySelector("input").addEventListener("change", function () {
        state.platform = p.id; save(); renderSummary();
      });
      wrap.appendChild(label);
    });
  }

  function renderAddons() {
    var wrap = $("[data-addons]");
    F.addons.forEach(function (a, i) {
      var label = document.createElement("label");
      label.className = "bump";
      label.innerHTML =
        '<input class="bump__box" type="checkbox" value="' + a.id + '"' + (state.addons.indexOf(a.id) > -1 ? " checked" : "") + " />" +
        "<span>" + (i === 0 ? '<span class="bump__tag">Most popular</span>' : "") +
        '<span class="bump__title">' + a.title + ' <span class="bump__price">+' + FN.money(a.price) + "</span></span>" +
        '<span class="bump__text">' + a.text + "</span></span>";
      label.querySelector("input").addEventListener("change", function (e) {
        state.addons = state.addons.filter(function (x) { return x !== a.id; });
        if (e.target.checked) state.addons.push(a.id);
        FN.track("order_bump", { addon: a.id, on: e.target.checked });
        save(); renderSummary(true);
      });
      wrap.appendChild(label);
    });
  }

  /* ---------- Summary ---------- */
  function row(dt, dd, empty) {
    return '<div class="summary__row' + (empty ? " summary__row--empty" : "") + '"><dt>' + dt + "</dt><dd>" + dd + "</dd></div>";
  }
  function renderSummary(bumped) {
    var html = "";
    if (state.slot) {
      var s = FN.fmtSlot(state.slot);
      html += row("Date", s.day) + row("Time", s.time + " (UK)");
    } else {
      html += row("Date and time", "Not chosen yet", true);
    }
    html += row("Video call", FN.platformName(state.platform));
    html += row("Session", FN.money(F.session.price));
    F.addons.forEach(function (a) {
      if (state.addons.indexOf(a.id) > -1) html += row(FN.addonName(a), "+" + FN.money(a.price));
    });
    $("[data-summary]").innerHTML = html;
    var t = $("[data-total]");
    t.textContent = FN.money(FN.total(state.addons));
    if (bumped) { t.classList.remove("is-bumped"); void t.offsetWidth; t.classList.add("is-bumped"); }
    var pay = $("[data-pay]");
    if (pay) pay.firstChild.nodeValue = "Pay " + FN.money(FN.total(state.addons)) + " securely ";
  }

  /* ---------- Steps ---------- */
  function showError(step, msg) { $('[data-step="' + step + '"] [data-error]').textContent = msg; }
  function clearError(step) { showError(step, ""); }

  function go(step) {
    $$("[data-step]").forEach(function (p) {
      var on = p.getAttribute("data-step") === String(step);
      p.hidden = !on;
      if (on) { p.classList.remove("panel--enter"); void p.offsetWidth; p.classList.add("panel--enter"); }
    });
    $$("[data-progress]").forEach(function (li) {
      var n = +li.getAttribute("data-progress");
      li.classList.toggle("progress__step--active", n === step);
      li.classList.toggle("progress__step--done", n < step);
      li.querySelector(".progress__num").textContent = n < step ? "✓" : n;
      if (n === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    var title = $('[data-step="' + step + '"] .panel__title');
    if (title) title.focus({ preventScroll: true });
    var top = $(".progress").getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  }

  function fieldError(name, msg) {
    var f = $('[data-field="' + name + '"]');
    f.classList.toggle("field--error", !!msg);
    $('[data-err="' + name + '"]').textContent = msg || "";
    f.querySelector("input").setAttribute("aria-invalid", msg ? "true" : "false");
  }

  /* Step 1 → 2 */
  $('[data-step="1"]').addEventListener("submit", function (e) {
    e.preventDefault();
    if (!state.slot) return showError(1, "Please choose a day and time.");
    FN.track("begin_checkout", { value: FN.total(state.addons), currency: "GBP" });
    go(2);
  });

  /* Step 2 → 3 */
  var form2 = $('[data-step="2"]'), in2 = form2.elements;
  in2.namedItem("name").value = state.name;
  in2.namedItem("email").value = state.email;
  in2.namedItem("phone").value = state.phone;
  in2.namedItem("whatsapp").checked = state.whatsapp;
  form2.addEventListener("submit", function (e) {
    e.preventDefault();
    state.name = in2.namedItem("name").value.trim();
    state.email = in2.namedItem("email").value.trim();
    state.phone = in2.namedItem("phone").value.trim();
    state.whatsapp = in2.namedItem("whatsapp").checked;
    var ok = true;
    fieldError("name", state.name.length < 2 ? (ok = false, "Please enter your name.") : "");
    fieldError("email", !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.email) ? (ok = false, "Please enter a valid email.") : "");
    var phoneMsg = "";
    if (state.phone && !/^\+?[\d\s()-]{7,}$/.test(state.phone)) phoneMsg = "Please check your number.";
    if (state.whatsapp && !state.phone) phoneMsg = "Add your WhatsApp number to get WhatsApp reminders.";
    if (phoneMsg) ok = false;
    fieldError("phone", phoneMsg);
    save();
    if (!ok) return;
    FN.track("generate_lead");
    FN.sendToMake({ event: "lead", name: state.name, email: state.email, slot: state.slot, platform: state.platform, page: location.href });
    go(3);
  });

  /* Step 3 → pay */
  var form3 = $('[data-step="3"]'), terms = form3.elements.namedItem("terms");
  terms.addEventListener("change", function () { if (terms.checked) clearError(3); });
  form3.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!terms.checked) return showError(3, "Please tick the box to accept the terms.");
    var btn = $("[data-pay]");
    btn.disabled = true;
    btn.firstChild.nodeValue = "Opening secure payment… ";

    var key = FN.addonKey(state.addons);
    var order = {
      slot: state.slot, platform: state.platform, name: state.name, email: state.email,
      phone: state.phone, whatsapp: state.whatsapp, addons: state.addons.slice(),
      total: FN.total(state.addons), key: key, created: new Date().toISOString(),
    };
    FN.store.set(FN.ORDER_KEY, order);
    FN.track("add_payment_info", { value: order.total, currency: "GBP", addons: key });

    // Booking details for Make.com: calendar event, video link, reminders.
    var send = FN.sendToMake({
      event: "booking", name: order.name, email: order.email, phone: order.phone,
      whatsapp_reminders: order.whatsapp ? "yes" : "no", slot_utc: order.slot,
      slot_uk: FN.fmtSlot(order.slot).day + " " + FN.fmtSlot(order.slot).time,
      platform: FN.platformName(order.platform), addons: key, total_gbp: order.total,
    });

    var link = F.paymentLinks[key];
    send.then(function () {
      if (!link) { // preview mode: no payment link yet
        location.assign("offer.html");
        return;
      }
      var url = new URL(link);
      url.searchParams.set("prefilled_email", order.email);
      // Stripe shows this on the payment, so you can match it to the booking.
      url.searchParams.set("client_reference_id",
        (order.slot.slice(0, 16).replace(/[-:]/g, "") + "_" + order.platform + "_" + key.replace(/\+/g, "-")).slice(0, 200));
      location.assign(url.toString());
    });
  });

  $$("[data-back]").forEach(function (b) {
    b.addEventListener("click", function () {
      var step = +b.closest("[data-step]").getAttribute("data-step");
      go(step - 1);
    });
  });
  $$("[data-link]").forEach(function (a) {
    var url = F.links[a.getAttribute("data-link")];
    if (url) a.href = url;
  });

  /* ---------- Start ---------- */
  if (state.slot && !DAYS.some(function (d) { return d.slots.some(function (s) { return s.iso === state.slot; }); })) {
    state.slot = null; // saved time has passed
  }
  if (!state.day) {
    var first = DAYS.find(function (d) { return d.slots.length; });
    state.day = first ? first.ymd : null;
  }
  renderDays();
  renderSlots();
  renderPlatforms();
  renderAddons();
  renderSummary();
  FN.track("checkout_view");
})();
