/* =========================================================
   BRASERO COCINA MEXICANA — interactions
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Lenis smooth scroll (single rAF driver) ---------- */
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  /* ---------- GSAP / ScrollTrigger ---------- */
  var hasGSAP = window.gsap && window.ScrollTrigger;
  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) { lenis.on("scroll", ScrollTrigger.update); }
  }

  /* ---------- NAV solidify on scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 60) nav.classList.add("is-solid");
    else nav.classList.remove("is-solid");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile overlay ---------- */
  var toggle = document.getElementById("navToggle");
  var overlay = document.getElementById("overlay");
  var overlayClose = document.getElementById("overlayClose");

  function openOverlay() {
    if (!overlay) return;
    overlay.classList.add("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (lenis) lenis.stop();
  }
  function closeOverlay() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (lenis) lenis.start();
  }
  if (toggle) toggle.addEventListener("click", openOverlay);
  if (overlayClose) overlayClose.addEventListener("click", closeOverlay);
  if (overlay) {
    overlay.querySelectorAll(".overlay__nav a").forEach(function (a) {
      a.addEventListener("click", closeOverlay);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeOverlay();
  });

  /* ---------- Smooth-scroll anchor links via Lenis ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#" || id === "#top") {
        if (id === "#top") {
          e.preventDefault();
          if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0);
        }
        return;
      }
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ---------- Reveal animations ---------- */
  var reveals = document.querySelectorAll("[data-reveal]");
  if (hasGSAP && !reduceMotion) {
    reveals.forEach(function (el) {
      gsap.to(el, {
        scrollTrigger: { trigger: el, start: "top 88%" },
        opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
        onStart: function () { el.classList.add("is-visible"); }
      });
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Hero parallax + headline ---------- */
  if (hasGSAP && !reduceMotion) {
    var heroImg = document.getElementById("heroImg");
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: 14, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
    }
    // Hero headline (single tween — no data-reveal on this element)
    if (document.querySelector("[data-hero-line]")) {
      gsap.from("[data-hero-line]", {
        yPercent: 110, opacity: 0, duration: 1.1, ease: "power4.out", delay: 0.15,
        onComplete: function () {
          document.querySelectorAll("[data-hero-line]").forEach(function (e) {
            e.style.opacity = "1"; e.style.transform = "none";
          });
        }
      });
    }
  }

  /* ---------- Parallax media ---------- */
  if (hasGSAP && !reduceMotion) {
    document.querySelectorAll("[data-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 7, ease: "none",
        scrollTrigger: { trigger: img.closest("[data-parallax-wrap]") || img, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* ---------- Signature title letter stagger ---------- */
  if (hasGSAP && !reduceMotion) {
    document.querySelectorAll("[data-letters]").forEach(function (title) {
      var text = title.textContent;
      title.innerHTML = "";
      text.split("").forEach(function (ch) {
        var span = document.createElement("span");
        span.className = "ltr";
        span.textContent = ch === " " ? " " : ch;
        title.appendChild(span);
      });
      gsap.from(title.querySelectorAll(".ltr"), {
        scrollTrigger: { trigger: title, start: "top 85%" },
        yPercent: 120, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.03
      });
    });
  }

  /* ---------- Gallery Swiper ---------- */
  if (window.Swiper) {
    if (document.querySelector(".gallery__swiper")) {
      new Swiper(".gallery__swiper", {
        slidesPerView: "auto",
        spaceBetween: 20,
        grabCursor: true,
        navigation: { nextEl: ".gallery__btn--next", prevEl: ".gallery__btn--prev" },
        breakpoints: { 760: { spaceBetween: 28 } }
      });
    }

    if (document.querySelector(".reviews__swiper")) {
      new Swiper(".reviews__swiper", {
        slidesPerView: 1,
        loop: true,
        autoplay: { delay: 5200, disableOnInteraction: false },
        pagination: { el: ".reviews__dots", clickable: true },
        effect: "fade",
        fadeEffect: { crossFade: true }
      });
    }
  }

  /* ---------- Highlight today's row ONLY when actually open now ---------- */
  (function () {
    var rows = document.querySelectorAll("#hours tbody tr");
    if (!rows.length) return;
    // open/close in minutes from midnight; close > 1440 = runs past midnight into next day
    var HRS = {
      0: { o: 600, c: 1080 },  // Sun 10:00 AM – 6:00 PM
      1: { o: 600, c: 1260 },  // Mon 10:00 AM – 9:00 PM
      2: { o: 600, c: 1260 },  // Tue 10:00 AM – 9:00 PM
      3: { o: 600, c: 1260 },  // Wed 10:00 AM – 9:00 PM
      4: { o: 600, c: 1260 },  // Thu 10:00 AM – 9:00 PM
      5: { o: 600, c: 1260 },  // Fri 10:00 AM – 9:00 PM
      6: { o: 600, c: 1260 }   // Sat 10:00 AM – 9:00 PM
    };
    var d = new Date();
    var day = d.getDay();                       // 0 Sun .. 6 Sat
    var now = d.getHours() * 60 + d.getMinutes();
    var open = false;
    var t = HRS[day];
    if (t && now >= t.o && now < Math.min(t.c, 1440)) open = true;   // today's shift, up to midnight
    var yt = HRS[(day + 6) % 7];                                     // yesterday
    if (yt && yt.c > 1440 && now < (yt.c - 1440)) open = true;       // still open from last night's late shift
    if (!open) return;                                               // closed → no highlight, no "Open now"
    var rowIndex = day === 0 ? 6 : day - 1;     // table order: Mon..Sun
    if (rows[rowIndex]) rows[rowIndex].classList.add("is-now");
  })();

  // refresh ScrollTrigger after load (images settle)
  window.addEventListener("load", function () {
    if (hasGSAP) ScrollTrigger.refresh();
  });
})();
