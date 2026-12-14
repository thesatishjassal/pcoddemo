/* VSL page: plays the video and reveals the Book button after a delay. */
(function () {
  "use strict";
  var FN = window.Funnel, V = FN.F.vsl || {};
  var $ = function (s) { return document.querySelector(s); };
  var player = $("[data-vsl-player]"), play = $("[data-vsl-play]"), cta = $("[data-vsl-cta]");
  if (!player || !play) return;

  if (V.lengthLabel) $("[data-vsl-length]").textContent = V.lengthLabel;
  if (V.poster) player.style.backgroundImage = "url(" + V.poster + ")";
  if (!V.videoUrl) $("[data-vsl-demo]").hidden = false;

  function embed(u) {
    var m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    if (m) return "https://www.youtube-nocookie.com/embed/" + m[1] + "?autoplay=1&rel=0&modestbranding=1";
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return "https://player.vimeo.com/video/" + m[1] + "?autoplay=1";
    return null;
  }
  function showCta() {
    if (!cta.hidden) return;
    cta.hidden = false; cta.classList.add("is-shown");
    FN.track("vsl_cta_shown");
  }

  var delay = Math.max(0, +V.ctaDelaySeconds || 0), timer = null;
  if (delay === 0) showCta();

  play.addEventListener("click", function () {
    FN.track("vsl_play");
    var url = V.videoUrl, e = url && embed(url), node;
    if (e) {
      node = document.createElement("iframe");
      node.src = e; node.title = "PCOS Clarity Session video"; node.allow = "autoplay; fullscreen; picture-in-picture"; node.allowFullscreen = true;
    } else if (url) {
      node = document.createElement("video");
      node.src = url; node.controls = true; node.autoplay = true; node.playsInline = true;
      node.addEventListener("timeupdate", function () { if (node.currentTime >= delay) showCta(); });
      node.addEventListener("ended", showCta);
    } else { // demo player: no video yet
      node = document.createElement("div");
      node.className = "vsl__demo";
      node.innerHTML = "<b>Your video plays here</b><span>Add a YouTube, Vimeo or MP4 link as <code>vsl.videoUrl</code> in config.js.</span>";
    }
    player.classList.add("is-playing");
    play.hidden = true;
    player.appendChild(node);
    if (!(node.tagName === "VIDEO") && delay) timer = setTimeout(showCta, delay * 1000);
  });

  // Anyone who scrolls past the video still gets the button.
  window.addEventListener("scroll", function onScroll() {
    if (window.scrollY > player.offsetTop + player.offsetHeight) { showCta(); window.removeEventListener("scroll", onScroll); }
  }, { passive: true });
})();
