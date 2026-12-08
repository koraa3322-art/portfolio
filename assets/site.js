// Gentle reveal on scroll, header hairline, and live demos that load only when asked.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  var top = document.querySelector(".top");
  function onScroll() { if (top) top.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // A demo server is only woken up when a visitor clicks "Start".
  document.querySelectorAll(".demo[data-src]").forEach(function (panel) {
    var button = panel.querySelector("[data-start]");
    var frame = panel.querySelector(".demo-frame");
    if (!button || !frame) return;
    button.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      iframe.src = panel.getAttribute("data-src");
      iframe.title = "Live demo";
      iframe.loading = "eager";
      iframe.allow = "clipboard-write";
      frame.appendChild(iframe);
      frame.hidden = false;
      panel.classList.add("started");
      frame.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  });
  root.classList.remove("no-js");
})();
