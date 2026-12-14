/* Shared helpers for every page. No libraries. */
(function () {
  "use strict";
  var F = window.FUNNEL;
  var ORDER_KEY = "pcos_funnel_order";

  var store = {
    get: function (k) {
      try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch (e) { return null; }
    },
    set: function (k, v) {
      try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    },
  };

  function money(n) {
    return "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }

  /* Google Tag Manager / GA4 events. */
  function track(event, data) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: event, funnel: "pcos-session" }, data || {}));
    } catch (e) {}
  }

  /* --- UK time helpers ------------------------------------------------ */
  // Minutes that Europe/London is ahead of UTC on a given date (0 or 60).
  function londonOffsetMinutes(date) {
    try {
      var s = new Intl.DateTimeFormat("en-GB", { timeZone: F.availability.timezone, timeZoneName: "shortOffset" })
        .formatToParts(date)
        .find(function (p) { return p.type === "timeZoneName"; }).value; // "GMT" or "GMT+1"
      var m = s.match(/GMT([+-]\d+)?(?::(\d+))?/);
      return m && m[1] ? parseInt(m[1], 10) * 60 + (m[2] ? parseInt(m[2], 10) : 0) : 0;
    } catch (e) {
      return 0;
    }
  }
  // "2026-12-15", "18:00" (UK time) -> Date (absolute moment)
  function ukToDate(ymd, hm) {
    var p = ymd.split("-").map(Number), t = hm.split(":").map(Number);
    var guess = new Date(Date.UTC(p[0], p[1] - 1, p[2], t[0], t[1]));
    return new Date(guess.getTime() - londonOffsetMinutes(guess) * 60000);
  }
  function fmt(date, opts) {
    return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: F.availability.timezone }, opts)).format(date);
  }
  function fmtSlot(iso) {
    var d = new Date(iso);
    return {
      day: fmt(d, { weekday: "long", day: "numeric", month: "long" }),
      short: fmt(d, { weekday: "short", day: "numeric", month: "short" }),
      time: fmt(d, { hour: "numeric", minute: "2-digit", hour12: true }).replace(" ", "").toLowerCase(),
    };
  }

  /* --- Order ---------------------------------------------------------- */
  function addonKey(ids) {
    var known = F.addons.map(function (a) { return a.id; });
    var picked = known.filter(function (id) { return ids.indexOf(id) > -1; });
    return picked.length ? picked.join("+") : "base";
  }
  function total(ids) {
    return F.session.price + F.addons.filter(function (a) { return ids.indexOf(a.id) > -1; })
      .reduce(function (s, a) { return s + a.price; }, 0);
  }

  /* Send to Make.com without a CORS preflight. Never blocks the buyer. */
  function sendToMake(payload) {
    if (!F.makeWebhook) return Promise.resolve();
    var body = new URLSearchParams(payload);
    var ctrl = "AbortController" in window ? new AbortController() : null;
    if (ctrl) setTimeout(function () { ctrl.abort(); }, 5000);
    return fetch(F.makeWebhook, { method: "POST", mode: "no-cors", body: body, signal: ctrl && ctrl.signal })
      .catch(function () {});
  }

  /* "Add a blood test review" -> "Blood test review" */
  function addonName(a) {
    var t = a.title.replace(/^Add (a |an )?/i, "");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function platformName(id) {
    var p = F.platforms.find(function (x) { return x.id === id; });
    return p ? p.name : "video call";
  }

  /* Fill every [data-f="path.to.value"] with config text, e.g. data-f="session.price|money" */
  function fillText(root) {
    (root || document).querySelectorAll("[data-f]").forEach(function (el) {
      var parts = el.getAttribute("data-f").split("|");
      var v = parts[0].split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, F);
      if (v == null) return;
      if (parts[1] === "money") v = money(v);
      el.textContent = v;
    });
  }

  /* Scroll reveal: hidden only after JS runs, never for reduced motion. */
  function reveal() {
    var els = [].slice.call(document.querySelectorAll("[data-reveal]"));
    if (!els.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var vh = window.innerHeight;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add("is-visible");
    });
    document.documentElement.classList.add("has-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { if (!el.classList.contains("is-visible")) io.observe(el); });
  }

  window.Funnel = {
    F: F, store: store, ORDER_KEY: ORDER_KEY, money: money, track: track,
    ukToDate: ukToDate, fmt: fmt, fmtSlot: fmtSlot, addonKey: addonKey, total: total,
    sendToMake: sendToMake, platformName: platformName, addonName: addonName, fillText: fillText, reveal: reveal,
  };

  document.addEventListener("DOMContentLoaded", function () {
    fillText();
    reveal();
    // Expert photo in the small round avatars (header logo, phone mock-up, order summary)
    var pu = F.proof && F.proof.expertPhoto;
    if (pu) {
      var probe = new Image();
      probe.onload = function () {
        document.querySelectorAll(".site-header__mark, .screen__avatar").forEach(function (a) {
          a.style.backgroundImage = "url(" + pu + ")";
          a.classList.add("has-photo");
        });
      };
      probe.src = pu;
    }
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  });
})();
