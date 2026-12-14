/* One-time offer page. */
(function () {
  "use strict";
  var FN = window.Funnel, F = FN.F;
  var order = FN.store.get(FN.ORDER_KEY);
  var params = new URLSearchParams(location.search);
  var sessionId = params.get("session_id") || "";
  var thankYou = "thank-you.html" + (sessionId ? "?session_id=" + encodeURIComponent(sessionId) : "");

  if (order && order.name) {
    document.querySelector("[data-greeting]").textContent = "Thanks, " + order.name.split(" ")[0] + ".";
  }
  if (order && order.slot) {
    var s = FN.fmtSlot(order.slot);
    document.querySelector("[data-booked]").textContent = "✓ Booked for " + s.short + ", " + s.time;
  }

  var list = document.querySelector("[data-upsell-list]");
  F.upsell.bullets.forEach(function (b) {
    var li = document.createElement("li");
    li.textContent = b;
    list.appendChild(li);
  });

  var no = document.querySelector("[data-no]");
  no.href = thankYou;
  no.addEventListener("click", function () { FN.track("upsell_decline"); });

  document.querySelector("[data-yes]").addEventListener("click", function (e) {
    var btn = e.currentTarget;
    btn.disabled = true;
    FN.track("upsell_accept", { value: F.upsell.price, currency: "GBP" });
    if (order) { order.upsell = true; FN.store.set(FN.ORDER_KEY, order); }
    FN.sendToMake({ event: "upsell", email: order ? order.email : "", offer: "7-day meal plan", price_gbp: F.upsell.price });

    var link = F.paymentLinks.upsell;
    if (!link) { // preview mode
      location.assign(thankYou + (thankYou.indexOf("?") > -1 ? "&" : "?") + "upsell=added");
      return;
    }
    var url = new URL(link);
    if (order && order.email) url.searchParams.set("prefilled_email", order.email);
    url.searchParams.set("client_reference_id", "upsell_mealplan");
    location.assign(url.toString());
  });

  FN.track("upsell_view");
})();
