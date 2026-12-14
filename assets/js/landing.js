/* Sales page: builds the "what's included" blocks from config and tracks clicks. */
(function () {
  "use strict";
  var FN = window.Funnel,
    F = FN.F;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  document.addEventListener("DOMContentLoaded", function () {
    // Outcome cards
    var grid = document.querySelector("[data-included]");
    if (grid) {
      F.included.forEach(function (item, i) {
        var card = el("article", "outcome__card");
        card.setAttribute("data-reveal", "");
        card.style.setProperty("--d", i);
        card.appendChild(el("span", "outcome__num", String(i + 1)));
        card.appendChild(el("h3", "outcome__title", item[0]));
        card.appendChild(el("p", "outcome__text", item[1]));
        grid.appendChild(card);
      });
    }

    // Offer stack: included items + reminders + secure payment
    var list = document.querySelector("[data-included-list]");
    if (list) {
      F.included
        .concat([
          ["Email and WhatsApp reminders", "So you never miss it."],
          ["Your Google Meet or Zoom link", "Sent the moment you book."],
        ])
        .forEach(function (item) {
          var li = el("li", "offer__item");
          var span = el("span");
          span.appendChild(el("b", null, item[0]));
          span.appendChild(el("small", null, item[1]));
          li.appendChild(span);
          list.appendChild(li);
        });
    }

    // Links from config
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var url = F.links[a.getAttribute("data-link")];
      if (url) a.href = url;
    });
    document.querySelectorAll("[data-mail]").forEach(function (a) {
      a.href = "mailto:" + F.expert.email;
    });

    // Track which button people use
    document.querySelectorAll("[data-cta]").forEach(function (a) {
      a.addEventListener("click", function () {
        FN.track("cta_click", { location: a.getAttribute("data-cta") });
      });
    });

    /* ---- Social proof: real photos from assets/img, clean monogram fallback ---- */
    var P = F.proof || {};
    function mono(name) {
      var s = el(
        "span",
        "mono",
        name
          .replace(/[^A-Za-z ]/g, "")
          .trim()
          .split(/\s+/)
          .map(function (w) {
            return w[0];
          })
          .slice(0, 2)
          .join("")
          .toUpperCase(),
      );
      s.setAttribute("aria-hidden", "true");
      return s;
    }
    function photo(src, name, alt) {
      // <img> that falls back to a monogram if the file is missing
      if (!src) return mono(name);
      var img = new Image();
      img.alt = alt || "";
      img.loading = "lazy";
      img.src = src;
      img.onerror = function () {
        if (img.parentNode) img.parentNode.replaceChild(mono(name), img);
      };
      return img;
    }
    if (P.demo) {
      var bar = el(
        "div",
        "demo-bar",
        "Demo preview · sample photos, reviews and certificates",
      );
      document.body.insertBefore(bar, document.body.firstChild);
    }

    var ph = document.querySelector(".expert__photo");
    if (ph && P.expertPhoto) {
      var keep = ph.innerHTML,
        im = new Image();
      im.alt = F.expert.name;
      im.src = P.expertPhoto;
      im.onload = function () {
        ph.innerHTML = "";
        ph.appendChild(im);
      };
      im.onerror = function () {
        ph.innerHTML = keep;
      };
    }

    var qs = document.querySelector("[data-testimonials]");
    if (qs && P.testimonials) {
      P.testimonials.forEach(function (t, i) {
        var q = el("figure", "quote");
        q.setAttribute("data-reveal", "");
        q.style.setProperty("--d", i);
        var who = el("figcaption", "quote__who");
        var av = el("span", "quote__avatar");
        av.appendChild(photo(t.photo, t.name, ""));
        var nm = el("span");
        nm.appendChild(el("b", null, t.name));
        nm.appendChild(el("small", null, t.place));
        who.appendChild(av);
        who.appendChild(nm);
        q.appendChild(
          el("blockquote", "quote__text", "\u201C" + t.text + "\u201D"),
        );
        q.appendChild(who);
        qs.appendChild(q);
      });
    }

    var cr = document.querySelector("[data-credentials]");
    if (cr && P.credentials) {
      P.credentials.forEach(function (c) {
        var d = el("div", "cert");
        d.innerHTML =
          '<svg class="cert__seal" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M14 20l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><div><b class="cert__title"></b><span class="cert__body"></span></div>';
        d.querySelector(".cert__title").textContent = c.title;
        d.querySelector(".cert__body").textContent =
          c.body + " \u00B7 " + c.year;
        cr.appendChild(d);
      });
    }
    var note = document.querySelector("[data-demo-note]");
    if (note && P.demo) note.hidden = false;

    /* ---- Reels ---- */
    var rl = document.querySelector("[data-reels]"),
      rs = document.querySelector("[data-reels-section]");
    if (rl && F.reels) {
      var live = F.reels.filter(function (r) {
        return r.src;
      });
      F.reels.forEach(function (r) {
        var card = el("figure", "reel" + (r.src ? "" : " reel--empty"));
        if (r.src) {
          var v = document.createElement("video");
          v.src = r.src;
          v.preload = "metadata";
          v.playsInline = true;
          v.controls = true;
          v.setAttribute("playsinline", "");
          if (r.poster) v.poster = r.poster;
          v.addEventListener("play", function () {
            document.querySelectorAll(".reel video").forEach(function (o) {
              if (o !== v) o.pause();
            });
            FN.track("reel_play", { title: r.title });
          });
          card.appendChild(v);
        } else {
          if (r.poster) card.style.backgroundImage = "url(" + r.poster + ")";
          card.appendChild(el("span", "reel__soon", "IG Videos"));
        }
        card.appendChild(el("figcaption", "reel__title", r.title));
        rl.appendChild(card);
      });
      if (rs && (live.length || (F.proof && F.proof.demo))) rs.hidden = false;
    }

    FN.reveal(); // new cards were added after the first pass
  });
})();
