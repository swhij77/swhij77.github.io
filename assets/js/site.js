(function () {
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector("#site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var subnav = document.querySelector(".case-subnav");
  if (!subnav) return;

  var links = Array.prototype.slice.call(subnav.querySelectorAll("a[href^='#']"));
  var sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function setActive() {
    var current = sections[0];
    var offset = 140;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top - offset <= 0) {
        current = section;
      }
    });
    links.forEach(function (link) {
      var active = current && link.getAttribute("href") === "#" + current.id;
      link.classList.toggle("is-active", Boolean(active));
    });
  }

  setActive();
  window.addEventListener("scroll", setActive, { passive: true });
})();
