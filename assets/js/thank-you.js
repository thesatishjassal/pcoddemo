/* Thank-you page: booking card, calendar buttons, timeline, prep list, purchase event. */
(function () {
  "use strict";
  var FN = window.Funnel, F = FN.F;
  var order = FN.store.get(FN.ORDER_KEY);
  var params = new URLSearchParams(location.search);
  var upsell = params.get("upsell") === "added" || (order && order.upsell);
  var $ = function (s) { return document.querySelector(s); };

  function li(cls, html) {
    var n = document.createElement("li");
    n.className = cls;
    n.innerHTML = html;
    return n;
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  /* ---------- Contact links ---------- */
  document.querySelectorAll("[data-mail]").forEach(function (a) { a.href = "mailto:" + F.expert.email; });
  var wa = $("[data-wa]");
  if (wa) wa.href = "https://wa.me/" + F.expert.whatsapp.replace(/\D/g, "");

  /* ---------- Booking card ---------- */
  if (order && order.slot) {
    var start = new Date(order.slot);
    var end = new Date(start.getTime() + F.session.minutes * 60000);
    var s = FN.fmtSlot(order.slot);
    var platform = FN.platformName(order.platform);

    $("[data-ty-name]").textContent = "You're booked, " + order.name.split(" ")[0] + ".";
    $("[data-ty-lead]").textContent = "Your confirmation and " + platform + " link are on their way to " + order.email + ".";
    $('[data-b="dow"]').textContent = FN.fmt(start, { weekday: "short" });
    $('[data-b="day"]').textContent = FN.fmt(start, { day: "numeric" });
    $('[data-b="month"]').textContent = FN.fmt(start, { month: "short" });
    $('[data-b="when"]').textContent = s.day + ", " + s.time + " (UK)";
    $('[data-b="platform"]').textContent = platform;

    var extras = $('[data-b="extras"]');
    F.addons.forEach(function (a) {
      if (order.addons.indexOf(a.id) > -1) {
        var chip = document.createElement("span");
        chip.className = "booking-card__extra";
        chip.textContent = "✓ " + FN.addonName(a);
        extras.appendChild(chip);
      }
    });
    if (upsell) {
      var chip2 = document.createElement("span");
      chip2.className = "booking-card__extra";
      chip2.textContent = "✓ 7-day meal plan";
      extras.appendChild(chip2);
    }

    // Calendar links
    var stamp = function (d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
    var title = F.session.name + " with " + F.expert.name;
    var details = "Your " + platform + " link is in your confirmation email.\nTo reschedule, reply to that email. " + F.policy.reschedule;
    var gcal = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(title) +
      "&dates=" + stamp(start) + "/" + stamp(end) +
      "&details=" + encodeURIComponent(details) +
      "&location=" + encodeURIComponent(platform);
    $("[data-gcal]").href = gcal;

    var icsText = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PCOS Session//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + stamp(start) + "-" + Math.random().toString(36).slice(2) + "@pcos-session",
      "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(start),
      "DTEND:" + stamp(end),
      "SUMMARY:" + title.replace(/[,;]/g, "\\$&"),
      "DESCRIPTION:" + details.replace(/\n/g, "\\n").replace(/[,;]/g, "\\$&"),
      "LOCATION:" + platform,
      "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:Your PCOS session starts in 1 hour", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    var ics = $("[data-ics]");
    ics.href = URL.createObjectURL(new Blob([icsText], { type: "text/calendar;charset=utf-8" }));
    ics.addEventListener("click", function () { FN.track("add_to_calendar", { type: "ics" }); });
    $("[data-gcal]").addEventListener("click", function () { FN.track("add_to_calendar", { type: "google" }); });

    $("[data-booking-card]").hidden = false;
  }

  /* ---------- Timeline ---------- */
  var tl = $("[data-timeline]");
  var steps = [
    ["Now", "Confirmation email", "With your " + (order ? FN.platformName(order.platform) : "video") + " link and receipt.", true],
    ["24 hours before", "Email reminder", "With your link and what to have ready."],
  ];
  if (order && order.whatsapp) steps.push(["2 hours before", "WhatsApp reminder", "Sent to " + order.phone + "."]);
  steps.push(["1 hour before", "Final email reminder", "Your link, one tap away."]);
  steps.push(["Within 48 hours after", "Your 4-week starter plan", "Emailed to you, ready to start."]);
  if (upsell) steps.push(["Within 3 days after", "Your 7-day meal plan", "Plus a shopping list."]);
  steps.forEach(function (st) {
    tl.appendChild(li("timeline__item" + (st[3] ? " timeline__item--done" : ""),
      '<span class="timeline__icon">' + (st[3] ? "✓" : "•") + '</span><div><span class="timeline__when">' + esc(st[0]) +
      '</span><div class="timeline__what">' + esc(st[1]) + "</div><small>" + esc(st[2]) + "</small></div>"));
  });

  /* ---------- Prep checklist (ticks are remembered on this device) ---------- */
  var PREP_KEY = "pcos_funnel_prep";
  var done = FN.store.get(PREP_KEY) || {};
  var prep = [];
  if (order && order.addons.indexOf("labs") > -1) {
    prep.push(["labs", "Email your blood test results", "At least 24 hours before, to " + F.expert.email + "."]);
  }
  prep.push(
    ["cycle", "Note your cycle", "Roughly when your last few periods started, if you know."],
    ["meds", "List medicines and supplements", "Including doses, if you take any."],
    ["goals", "Think about your top 2 goals", "What would make this session worth it for you?"],
    ["space", "Find a quiet spot", "Headphones help. Test your " + (order ? FN.platformName(order.platform) : "video") + " link 5 minutes before."]
  );
  var ul = $("[data-prep]");
  prep.forEach(function (p) {
    var item = li("", "");
    item.innerHTML = '<label class="prep-list__item"><input type="checkbox"' + (done[p[0]] ? " checked" : "") +
      " /><span><b>" + esc(p[1]) + "</b><small>" + esc(p[2]) + "</small></span></label>";
    item.querySelector("input").addEventListener("change", function (e) {
      done[p[0]] = e.target.checked;
      FN.store.set(PREP_KEY, done);
    });
    ul.appendChild(item);
  });

  /* ---------- One purchase event per order ---------- */
  if (order) {
    var id = params.get("session_id") || (order.email + "_" + order.slot);
    var key = "pcos_purchase_" + id + (upsell ? "_up" : "");
    var seen = false;
    try { seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, "1"); } catch (e) {}
    if (!seen) FN.track("purchase", { transaction_id: id, value: order.total + (upsell ? F.upsell.price : 0), currency: "GBP" });
  }
})();
