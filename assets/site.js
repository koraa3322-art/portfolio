// Motion (GSAP 3.15: core, ScrollTrigger, SplitText), header hairline, and live demos that load only when asked.
// Calm by design: headlines rise line by line, sections settle in as you scroll, screenshots drift slightly.
// Visitors whose system asks for reduced motion get a gentle version: soft fades only, nothing moves or drifts.
// If GSAP fails to load, the old CSS reveal is used. Add ?motion=full to the address to preview the full version.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (/[?&]motion=full/.test(location.search)) reduce = false;
  var hasGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText);
  var calm = reduce;   // gentle mode: opacity only

  function showAll() {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    root.classList.remove("motion");
  }

  // ---------- Fallback: the original light reveal (no GSAP) ----------
  function simpleReveal() {
    root.classList.remove("motion");
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { showAll(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  // ---------- GSAP motion ----------
  function motion() {
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger, window.SplitText);
    gsap.defaults({ ease: "power3.out", duration: 0.9 });
    root.classList.add("gsap");

    var hero = document.querySelector(".hero");
    var heroTitle = hero && hero.querySelector("h1");
    var heroRest = hero ? hero.querySelectorAll(".reveal") : [];
    var intro = gsap.timeline({ delay: 0.1 });

    // 1. Headline: each line rises out of its own mask.
    if (heroTitle) {
      window.SplitText.create(heroTitle, {
        type: "lines", mask: calm ? false : "lines", linesClass: "line", autoSplit: true,
        onSplit: function (self) {
          gsap.set(heroTitle, { visibility: "visible" });
          return calm
            ? gsap.from(self.lines, { opacity: 0, duration: 1.2, ease: "power1.out", stagger: 0.15 })
            : gsap.from(self.lines, { yPercent: 105, duration: 1.15, ease: "expo.out", stagger: 0.09 });
        }
      });
    }
    root.classList.remove("motion");   // the title is split and visible now

    // 2. The rest of the hero follows the headline.
    if (heroRest.length) {
      intro.fromTo(heroRest, { opacity: 0, y: calm ? 0 : 18 }, { opacity: 1, y: 0, stagger: 0.08, clearProps: "transform" }, 0.35);
    }

    // 3. Everything else settles in as it scrolls into view, a few at a time.
    var later = Array.prototype.filter.call(document.querySelectorAll(".reveal"), function (el) {
      return !hero || !hero.contains(el);
    });
    gsap.set(later, { opacity: 0, y: calm ? 0 : 26 });
    window.ScrollTrigger.batch(later, {
      start: "top 88%", once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, stagger: 0.08, overwrite: true, clearProps: "transform" });
      }
    });

    if (calm) return;   // no drifting or parallax in gentle mode

    // 4. Screenshots drift a little inside their frame while the page scrolls (depth, not decoration).
    document.querySelectorAll(".shot").forEach(function (fig) {
      var img = fig.querySelector("img");
      if (!img) return;
      gsap.fromTo(img, { yPercent: -3, scale: 1.07 }, {
        yPercent: 3, scale: 1.07, ease: "none",
        scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });

    // 5. Big plate numbers on the work pages float the other way.
    document.querySelectorAll(".plate-n").forEach(function (n) {
      gsap.fromTo(n, { y: 24 }, { y: -24, ease: "none",
        scrollTrigger: { trigger: n.parentNode, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });

    // 6. The closing line in the footer rises like the headline.
    var footTitle = document.querySelector(".foot-title");
    if (footTitle) {
      window.SplitText.create(footTitle, {
        type: "lines", mask: "lines", autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 105, duration: 1, ease: "expo.out", stagger: 0.1,
            scrollTrigger: { trigger: footTitle, start: "top 90%", once: true } });
        }
      });
    }

    // Images load lazily and change the page height: keep scroll positions correct.
    window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });
  }

  // Split text only after the web fonts are in, so the lines break where they really will.
  function start() {
    if (!hasGsap) { simpleReveal(); return; }
    try { motion(); } catch (err) { showAll(); }
  }
  if (hasGsap && document.fonts && document.fonts.ready) { document.fonts.ready.then(start, start); } else { start(); }

  // ---------- Header hairline ----------
  var top = document.querySelector(".top");
  function onScroll() { if (top) top.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Preview films: play only while on screen; reduced motion gets the still poster and controls ----------
  document.querySelectorAll(".film video").forEach(function (video) {
    if (reduce || !("IntersectionObserver" in window)) { video.controls = true; return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (video.preload === "none") video.preload = "auto";
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () { video.controls = true; });
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.35 }).observe(video);
  });

  // ---------- Live demos: a demo server is only woken up when a visitor clicks "Start" ----------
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
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });
  root.classList.remove("no-js");
})();
