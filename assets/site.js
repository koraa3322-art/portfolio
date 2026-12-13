// Motion and interaction for the portfolio (GSAP 3.15: core, ScrollTrigger, SplitText).
// Full motion for every visitor (the owner's choice), kept calm: one curtain between pages, headlines that rise
// line by line, images that wipe in and drift, buttons that lean toward the cursor, a thin scroll progress line.
// If GSAP fails to load, a light CSS reveal is used instead and nothing stays hidden.
(function () {
  var root = document.documentElement;
  var hasGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText);
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var curtain = document.querySelector(".curtain");

  function showAll() {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    root.classList.remove("motion");
    if (curtain) curtain.style.transform = "translateY(-100%)";
  }

  // ---------- Fallback: the original light reveal (no GSAP) ----------
  function simpleReveal() {
    showAll();
  }

  // ---------- GSAP motion ----------
  function motion() {
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger, window.SplitText);
    gsap.defaults({ ease: "power3.out", duration: 0.9 });
    root.classList.add("gsap");

    var lift = curtain ? 0.45 : 0;   // the headline rises as the curtain clears

    var hero = document.querySelector(".hero");
    var heroTitle = hero && hero.querySelector("h1");
    var heroRest = hero ? Array.prototype.filter.call(hero.querySelectorAll(".reveal, .eyebrow, .lede, .actions, p"),
      function (el) { return el !== heroTitle; }) : [];

    // 1. Headline: each line rises out of its own mask as the curtain clears.
    if (heroTitle) {
      window.SplitText.create(heroTitle, {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: function (self) {
          gsap.set(heroTitle, { visibility: "visible" });
          return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: lift });
        }
      });
    }
    root.classList.remove("motion");

    // 2. The rest of the hero follows the headline.
    if (heroRest.length) {
      gsap.fromTo(heroRest, { opacity: 0, y: 22 },
        { opacity: 1, y: 0, stagger: 0.09, delay: lift + 0.35, clearProps: "transform" });
    }

    // 3. Everything else settles in as it scrolls into view, a few at a time.
    var later = Array.prototype.filter.call(document.querySelectorAll(".reveal"), function (el) {
      return !hero || !hero.contains(el);
    });
    gsap.set(later, { opacity: 0, y: 40 });
    window.ScrollTrigger.batch(later, {
      start: "top 90%", once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, overwrite: true, clearProps: "transform" });
      }
    });

    // 4. Images wipe open from the bottom, then drift slowly inside their frame while the page scrolls.
    document.querySelectorAll(".shot, .plate").forEach(function (fig) {
      gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0% round 6px)" }, {
        clipPath: "inset(0% 0% 0% 0% round 6px)", duration: 1.3, ease: "expo.inOut",
        scrollTrigger: { trigger: fig, start: "top 88%", once: true }
      });
      var img = fig.querySelector("img");
      if (img) {
        gsap.set(img, { scale: 1.1 });
        gsap.fromTo(img, { yPercent: -4 }, {
          yPercent: 4, ease: "none",
          scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: 0.6 }
        });
      }
    });

    // 5. Big plate numbers float the other way.
    document.querySelectorAll(".plate-n").forEach(function (n) {
      gsap.fromTo(n, { y: 40 }, { y: -40, ease: "none",
        scrollTrigger: { trigger: n.parentNode, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });

    // 6. Section headings and the footer line rise line by line, like the main headline.
    document.querySelectorAll(".foot-title, .block > h2, .case-main h2").forEach(function (title) {
      window.SplitText.create(title, {
        type: "lines", mask: "lines", autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 110, duration: 1.05, ease: "expo.out", stagger: 0.1,
            scrollTrigger: { trigger: title, start: "top 90%", once: true } });
        }
      });
    });

    // 7. Rule lines draw themselves across the page.
    document.querySelectorAll(".rows, .path").forEach(function (list) {
      gsap.fromTo(list, { "--draw": 0 }, { "--draw": 1, duration: 1.4, ease: "expo.inOut",
        scrollTrigger: { trigger: list, start: "top 90%", once: true } });
    });

    // 8. A thin progress line under the header shows how far down the page you are.
    var bar = document.querySelector(".progress");
    if (bar) {
      gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
    }

    // 9. Hover: project images lean in; buttons lean toward the cursor.
    if (finePointer) {
      document.querySelectorAll(".feature-link").forEach(function (link) {
        var img = link.querySelector(".shot img");
        if (!img) return;
        link.addEventListener("mouseenter", function () { gsap.to(img, { scale: 1.16, duration: 0.9, ease: "expo.out" }); });
        link.addEventListener("mouseleave", function () { gsap.to(img, { scale: 1.1, duration: 0.9, ease: "expo.out" }); });
      });
      document.querySelectorAll(".btn").forEach(function (btn) {
        var toX = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
        var toY = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
        btn.addEventListener("mousemove", function (ev) {
          var r = btn.getBoundingClientRect();
          toX((ev.clientX - (r.left + r.width / 2)) * 0.28);
          toY((ev.clientY - (r.top + r.height / 2)) * 0.38);
        });
        btn.addEventListener("mouseleave", function () {
          gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.55)" });
        });
      });
    }

    // Images load lazily and change the page height: keep scroll positions correct.
    window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });
  }

  // ---------- Page transition: the curtain drops before leaving for another page of this site ----------
  function leaveTo(url) {
    if (!hasGsap || !curtain) { window.location.href = url; return; }
    var gone = false;
    function go() { if (!gone) { gone = true; window.location.href = url; } }
    window.gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: "expo.in", onComplete: go });
    setTimeout(go, 750);   // never wait on the animation if the browser pauses it
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    var url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.hash) return;   // same-page anchors scroll as usual
    ev.preventDefault();
    leaveTo(url.href);
  });
  // Coming back with the browser's Back button: never show a closed curtain.
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted && curtain) {
      if (window.gsap) window.gsap.set(curtain, { yPercent: -100 }); else curtain.style.transform = "translateY(-100%)";
    }
  });

  // ---------- The curtain lifts at once to open the page (it does not wait for the fonts) ----------
  if (hasGsap) window.gsap.ticker.lagSmoothing(0);   // keep real time on slow PCs: no slowed-down motion
  if (hasGsap && curtain) {
    var mark = curtain.querySelector(".curtain-mark");
    window.gsap.set(curtain, { yPercent: 0 });
    if (mark) window.gsap.fromTo(mark, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
    window.gsap.to(curtain, { yPercent: -100, duration: 0.85, ease: "expo.inOut", delay: 0.2 });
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

  // ---------- Preview films: play only while on screen ----------
  document.querySelectorAll(".film video").forEach(function (video) {
    if (!("IntersectionObserver" in window)) { video.controls = true; return; }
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
      frame.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });
  root.classList.remove("no-js");
})();
