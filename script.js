(function () {
  var WHATSAPP_NUMBER = "18762338758"; // change here if your WhatsApp number changes

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Scaled live previews (iframes rendered at a fixed size, shrunk to fit)
  function fit(el) {
    var f = el.querySelector("iframe");
    if (!f) return;
    var w = parseInt(el.getAttribute("data-w") || "1280", 10);
    var h = parseInt(el.getAttribute("data-h") || "800", 10);
    el.style.aspectRatio = w + " / " + h;
    f.style.width = w + "px";
    f.style.height = h + "px";
    f.style.transform = "scale(" + el.clientWidth / w + ")";
  }
  function fitAll() {
    var list = document.querySelectorAll(".scaled");
    for (var i = 0; i < list.length; i++) fit(list[i]);
  }
  fitAll();
  window.addEventListener("resize", fitAll);
  window.addEventListener("load", fitAll);

  // Template viewer (templates.html)
  var stage = document.getElementById("stage");
  if (stage) {
    var frame = stage.querySelector("iframe");
    var tabs = document.querySelectorAll(".tab");
    var devs = document.querySelectorAll(".dev");
    var nameEl = document.getElementById("t-name");
    var descEl = document.getElementById("t-desc");
    var openEl = document.getElementById("t-open");
    var wantEl = document.getElementById("t-want");
    var current = null;

    function show(key, updateHash) {
      var btn = null;
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute("data-key") === key;
        tabs[i].setAttribute("aria-pressed", on ? "true" : "false");
        if (on) btn = tabs[i];
      }
      if (!btn) return;
      current = btn;
      var src = btn.getAttribute("data-src");
      frame.src = src;
      nameEl.textContent = btn.getAttribute("data-name");
      descEl.textContent = btn.getAttribute("data-desc");
      openEl.href = src;
      var msg = "Hi WEBCO, I'd like a website like your " + btn.getAttribute("data-name") + " template.";
      wantEl.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
      if (updateHash) {
        try { history.replaceState(null, "", "#" + key); } catch (e) {}
      }
    }
    function setDevice(mode) {
      var mobile = mode === "mobile";
      stage.className = "scaled stage" + (mobile ? " mobile" : "");
      stage.setAttribute("data-w", mobile ? "390" : "1280");
      stage.setAttribute("data-h", mobile ? "780" : "800");
      for (var i = 0; i < devs.length; i++) {
        devs[i].setAttribute("aria-pressed", devs[i].getAttribute("data-mode") === mode ? "true" : "false");
      }
      fit(stage);
    }
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener("click", function () { show(this.getAttribute("data-key"), true); });
    }
    for (var d = 0; d < devs.length; d++) {
      devs[d].addEventListener("click", function () { setDevice(this.getAttribute("data-mode")); });
    }
    var start = (location.hash || "").replace("#", "");
    var known = false;
    for (var k = 0; k < tabs.length; k++) if (tabs[k].getAttribute("data-key") === start) known = true;
    show(known ? start : tabs[0].getAttribute("data-key"), false);
    setDevice("desktop");
  }

  // Inquiry form: opens WhatsApp with the details pre-filled (no server needed)
  var form = document.getElementById("inquiry-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var lines = [
        "Hi WEBCO, I'd like a quote.",
        "Name: " + (d.get("name") || ""),
        "Business: " + (d.get("business") || ""),
        "I need: " + (d.get("service") || ""),
        "Details: " + (d.get("details") || ""),
      ];
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      var w = window.open(url, "_blank");
      if (w) {
        try { w.opener = null; } catch (err) {}
      }
      // If the browser blocked the new tab, show a plain link instead
      var fb = document.getElementById("wa-fallback");
      if (!fb) {
        fb = document.createElement("p");
        fb.id = "wa-fallback";
        fb.className = "form-note";
        form.appendChild(fb);
      }
      fb.textContent = "";
      var a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Tap here if WhatsApp did not open";
      fb.appendChild(a);
    });
  }
})();

// Installable app: register the service worker (offline support, faster repeat visits)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("/sw.js").catch(function () {});
  });
}
