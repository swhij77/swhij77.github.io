(function () {
  if (location.hash === "#audi-chatbot") {
    location.replace("audi.html");
    return;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopStack = window.matchMedia("(min-width: 861px)");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".showcase"));
  var visuals = Array.prototype.slice.call(document.querySelectorAll(".showcase-visual"));
  var ticking = false;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function updateScrollEffects() {
    ticking = false;
    var canStack = desktopStack.matches && !reduceMotion && cards.length > 1;
    var vh = window.innerHeight;

    cards.forEach(function (card, index) {
      if (!canStack) {
        card.style.transform = "";
        card.style.setProperty("--dim", "0");
        card.style.boxShadow = "";
        return;
      }

      var next = cards[index + 1];
      if (!next) {
        card.style.transform = "translateZ(0) scale(1)";
        card.style.setProperty("--dim", "0");
        return;
      }

      var nextTop = next.getBoundingClientRect().top;
      var start = vh * 0.92;
      var end = 118;
      var progress = clamp((start - nextTop) / (start - end), 0, 1);
      var scale = 1 - progress * 0.05;
      card.style.transform = "translateZ(0) scale(" + scale.toFixed(4) + ")";
      card.style.setProperty("--dim", (progress * 0.16).toFixed(3));
      card.style.boxShadow =
        "0 " +
        (18 + progress * 22).toFixed(1) +
        "px " +
        (50 + progress * 28).toFixed(1) +
        "px rgba(20, 20, 22, " +
        (0.05 + progress * 0.08).toFixed(3) +
        ")";
    });

    if (reduceMotion) return;

    visuals.forEach(function (visual) {
      var img = visual.querySelector("img");
      if (!img) return;
      var rect = visual.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      var travel = (vh - rect.top) / (vh + rect.height);
      var shift = (travel - 0.5) * 28;
      var hovered = visual.closest(".showcase") && visual.closest(".showcase").matches(":hover");
      var scale = hovered ? 1.12 : 1.08;
      img.style.transform = "translate3d(0, " + shift.toFixed(2) + "px, 0) scale(" + scale + ")";
    });
  }

  function requestTick() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick);
  cards.forEach(function (card) {
    card.addEventListener("mouseenter", requestTick);
    card.addEventListener("mouseleave", requestTick);
  });
  desktopStack.addEventListener("change", requestTick);
  updateScrollEffects();

  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );
    reveals.forEach(function (el, index) {
      el.style.transitionDelay = Math.min(index % 4, 3) * 70 + "ms";
      observer.observe(el);
    });
  }

  var lightbox = document.querySelector(".lightbox");
  if (!lightbox) return;

  var lightboxImage = lightbox.querySelector("img");
  var closeButton = lightbox.querySelector(".lightbox-close");
  var lastFocus = null;

  function openLightbox(img) {
    lastFocus = document.activeElement;
    lightboxImage.src = img.currentSrc || img.src;
    lightboxImage.alt = img.alt || "";
    lightbox.hidden = false;
    document.body.classList.add("is-lightbox-open");
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.body.classList.remove("is-lightbox-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var img = trigger.querySelector("img");
      if (img) openLightbox(img);
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });
})();
