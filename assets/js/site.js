(function () {
  // 舊網址相容
  if (location.hash === "#audi-chatbot") {
    location.replace("audi.html");
    return;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Scroll: progress bar, sheet parallax, hero tags ---------- */

  var progress = document.querySelector(".progress");
  var hero = document.querySelector(".hero");
  var visuals = document.querySelectorAll(".showcase-visual");
  var ticking = false;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var range = document.documentElement.scrollHeight - vh;
    progress.style.transform = "scaleX(" + (range > 0 ? clamp(window.scrollY / range, 0, 1) : 0) + ")";

    var still = reduceMotion.matches;
    if (hero) hero.style.setProperty("--scroll", still ? 0 : clamp(window.scrollY, 0, vh));

    // 圖片從下方 8% 的位置跟上，紙張貼齊頂端時剛好歸位
    visuals.forEach(function (visual) {
      var top = visual.closest(".showcase").getBoundingClientRect().top;
      visual.style.transform = still ? "" : "translateY(" + (clamp(top / vh, 0, 1) * 8).toFixed(2) + "%)";
    });
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  window.addEventListener("load", requestUpdate);
  reduceMotion.addEventListener("change", requestUpdate);
  update();

  // 鍵盤焦點回到已被蓋住的專案連結時，捲回該專案
  var works = document.getElementById("works");
  if (works) {
    works.addEventListener("focusin", function (event) {
      if (event.target.matches(":focus-visible") && works.getBoundingClientRect().top < 0) {
        works.scrollIntoView();
      }
    });
  }

  /* ---------- Heading reveal ---------- */

  var masks = document.querySelectorAll(".mask");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    masks.forEach(function (mask) {
      observer.observe(mask);
    });
  } else {
    masks.forEach(function (mask) {
      mask.classList.add("is-in");
    });
  }

  /* ---------- Copy email (falls back to mailto) ---------- */

  var toast = document.querySelector(".toast");
  var toastTimer;

  document.querySelectorAll("[data-copy-email]").forEach(function (link) {
    var email = link.getAttribute("href").replace("mailto:", "");
    if (!navigator.clipboard) return;
    link.setAttribute("aria-label", "複製信箱 " + email);

    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      toast.textContent = ""; // 重複複製時也會再次播報
      navigator.clipboard.writeText(email).then(
        function () {
          toast.textContent = "已複製 " + email;
          toast.classList.add("is-visible");
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () {
            toast.classList.remove("is-visible");
          }, 2400);
        },
        function () {
          location.href = link.href;
        }
      );
    });
  });

  /* ---------- Footer eyes ---------- */

  var eyes = document.querySelectorAll(".eye");
  window.addEventListener(
    "pointermove",
    function (event) {
      if (reduceMotion.matches) return;
      eyes.forEach(function (eye) {
        var rect = eye.getBoundingClientRect();
        if (rect.top > window.innerHeight) return;
        var dx = event.clientX - (rect.left + rect.width / 2);
        var dy = event.clientY - (rect.top + rect.height / 2);
        var distance = Math.hypot(dx, dy) || 1;
        var reach = Math.min(distance, rect.width * 0.22);
        eye.style.setProperty("--look-x", ((dx / distance) * reach).toFixed(1) + "px");
        eye.style.setProperty("--look-y", ((dy / distance) * reach).toFixed(1) + "px");
      });
    },
    { passive: true }
  );

  /* ---------- Lightbox ---------- */

  var lightbox = document.querySelector(".lightbox");
  if (!lightbox) return;

  var lightboxImage = lightbox.querySelector("img");
  var closeButton = lightbox.querySelector(".lightbox-close");
  var lastFocus = null;

  function openLightbox(trigger) {
    var img = trigger.querySelector("img");
    lastFocus = trigger;
    lightboxImage.src = img.currentSrc || img.src;
    lightboxImage.alt = img.alt;
    lightbox.hidden = false;
    document.documentElement.classList.add("is-lightbox-open");
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.documentElement.classList.remove("is-lightbox-open");
    lastFocus.focus();
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openLightbox(trigger);
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "Tab") event.preventDefault(); // 關閉鈕是唯一可聚焦的元素
  });
})();
