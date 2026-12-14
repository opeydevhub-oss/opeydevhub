
(function () {
  "use strict";

  /* Persistent light/dark theme switch */
  var themeToggle = document.querySelector(".theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    var dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      var icon = themeToggle.querySelector(".theme-toggle__icon");
      var label = themeToggle.querySelector(".theme-toggle__label");
      if (icon) icon.textContent = dark ? "☀" : "☾";
      if (label) label.textContent = dark ? "Light mode" : "Dark mode";
    }
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#0b1220" : "#fafbfd");
    try { window.localStorage.setItem("odh-theme", dark ? "dark" : "light"); } catch (error) {}
  }
  if (themeToggle) {
    var savedTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    applyTheme(savedTheme);
    themeToggle.addEventListener("click", function () {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
  }



  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav-links");

  if (toggle && nav) {
    function closeMenu() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
    }

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 761px)").matches) closeMenu();
    });
  }

  var filters = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var projects = Array.prototype.slice.call(document.querySelectorAll("[data-category]"));

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var selected = button.getAttribute("data-filter");

      filters.forEach(function (item) {
        item.setAttribute("aria-pressed", String(item === button));
      });

      projects.forEach(function (card) {
        var categories = (card.getAttribute("data-category") || "").split(/\s+/);
        card.hidden = selected !== "all" && categories.indexOf(selected) === -1;
      });
    });
  });

  var year = document.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealItems = document.querySelectorAll(
    "[data-reveal], .section-heading, .project-card, .service-card, .process-card, .value-item, .about-art, .contact-panel__aside"
  );

  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("has-js");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var siblings = entry.target.parentElement
          ? Array.prototype.slice.call(entry.target.parentElement.children)
          : [];
        var index = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = Math.min(Math.max(index, 0) * 75, 420) + "ms";
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* Reading progress indicator */
  var progress = document.createElement("div");
  progress.id = "odh-scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>";
  document.body.appendChild(progress);
  var progressBar = progress.firstElementChild;
  var ticking = false;
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    progressBar.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking && !reduceMotion) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  /* Gentle pointer tilt on project cards, disabled for touch and reduced motion */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".project-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width;
        var y = (event.clientY - rect.top) / rect.height;
        card.style.transform = "perspective(900px) rotateX(" + ((.5-y)*3) + "deg) rotateY(" + ((x-.5)*4) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* Colour atmosphere and small, independent interactions */
  var hero = document.querySelector(".hero");
  if (hero && !reduceMotion) {
    ["a","b","c"].forEach(function (kind) {
      var orb = document.createElement("span");
      orb.className = "odh-ambient odh-ambient--" + kind;
      orb.setAttribute("aria-hidden","true");
      hero.appendChild(orb);
    });
  }
  if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var glow = document.createElement("div");
    glow.className = "odh-pointer-glow";
    glow.setAttribute("aria-hidden","true");
    document.body.appendChild(glow);
    document.addEventListener("pointermove", function (event) {
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
      document.body.classList.add("odh-pointer-active");
    }, {passive:true});
    document.addEventListener("pointerleave", function () {
      document.body.classList.remove("odh-pointer-active");
    });
    document.querySelectorAll(".hero-cta,.nav-cta").forEach(function (button) {
      button.addEventListener("pointermove", function (event) {
        var rect = button.getBoundingClientRect();
        var dx = (event.clientX - rect.left - rect.width/2) / rect.width;
        var dy = (event.clientY - rect.top - rect.height/2) / rect.height;
        button.style.transform = "translate(" + (dx*5) + "px," + (dy*4) + "px)";
      });
      button.addEventListener("pointerleave", function () { button.style.transform = ""; });
    });
  }


  /* Pointer-responsive hero depth and accessible project-stack setup */
  if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var heroSurface = document.querySelector(".hero");
    if (heroSurface) {
      heroSurface.addEventListener("pointermove", function (event) {
        var rect = heroSurface.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - .5;
        var py = (event.clientY - rect.top) / rect.height - .5;
        heroSurface.style.setProperty("--pointer-x", (px * 18) + "px");
        heroSurface.style.setProperty("--pointer-y", (py * 14) + "px");
      }, {passive:true});
    }
  }
  /* Keep filtered project cards from leaving empty sticky layers */
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var visibleCards = projects.filter(function (card) { return !card.hidden; });
      visibleCards.forEach(function (card, index) {
        card.style.setProperty("--stack-order", String(index + 1));
        card.style.zIndex = String(index + 1);
      });
    });
  });


  /* Project constellation: all tiles appear together, then one can be brought forward */
  var projectGrid = document.querySelector(".project-scatter-grid");
  if (projectGrid) {
    var projectCards = Array.prototype.slice.call(projectGrid.querySelectorAll(".project-card"));
    projectCards.forEach(function(card,index) {
      card.setAttribute("tabindex","0");
      card.setAttribute("role","button");
      card.setAttribute("aria-label","Explore project: " + ((card.querySelector("h3") || {}).textContent || "Project"));
      var close = document.createElement("button");
      close.type = "button";
      close.className = "project-card-close";
      close.setAttribute("aria-label","Close project details");
      close.textContent = "×";
      close.hidden = true;
      close.addEventListener("click",function(event) {
        event.stopPropagation();
        projectGrid.classList.remove("has-selection");
        projectCards.forEach(function(item){item.classList.remove("is-selected");item.removeAttribute("aria-expanded");});
        projectCards.forEach(function(item){var b=item.querySelector(".project-card-close");if(b)b.hidden=true;});
        card.focus();
      });
      card.appendChild(close);
      card.addEventListener("click",function(event) {
        if (event.target.closest("a") || event.target.closest(".project-card-close")) return;
        if (card.classList.contains("is-selected")) return;
        projectCards.forEach(function(item){
          item.classList.remove("is-selected");
          item.setAttribute("aria-expanded","false");
          var b=item.querySelector(".project-card-close");if(b)b.hidden=true;
        });
        card.classList.add("is-selected");
        card.setAttribute("aria-expanded","true");
        close.hidden=false;
        projectGrid.classList.add("has-selection");
        close.focus({preventScroll:true});
      });
      card.addEventListener("keydown",function(event) {
        if (event.target!==card) return;
        if (event.key==="Enter" || event.key===" ") {event.preventDefault();card.click();}
      });
    });
    window.setTimeout(function(){projectGrid.classList.add("project-scatter-ready");},220);
  }

  /* Hero portrait card: auto-reveal after three seconds, or immediately on tap/click */
  var heroFlipCard = document.querySelector(".hero-flip-card");
  var heroLaptop = document.querySelector(".hero-laptop");
  if (heroFlipCard) {
    var flipTimer = window.setTimeout(function () {
      heroFlipCard.classList.add("is-flipped");
      heroFlipCard.setAttribute("aria-pressed","true");
      if (heroLaptop && !reduceMotion) {
        heroLaptop.style.animation = "none";
        void heroLaptop.offsetWidth;
        heroLaptop.style.animation = "hero-laptop-open .95s cubic-bezier(.2,.8,.2,1) both";
      }
    }, 3000);
    heroFlipCard.addEventListener("click", function () {
      window.clearTimeout(flipTimer);
      var flipped = heroFlipCard.classList.toggle("is-flipped");
      heroFlipCard.setAttribute("aria-pressed",String(flipped));
      if (flipped && heroLaptop && !reduceMotion) {
        heroLaptop.style.animation = "none";
        void heroLaptop.offsetWidth;
        heroLaptop.style.animation = "hero-laptop-open .95s cubic-bezier(.2,.8,.2,1) both";
      }
    });
  }

  /* Start the review phone sequence only when the section enters the viewport */
  var reviewShowcase = document.querySelector(".review-showcase");
  if (reviewShowcase && "IntersectionObserver" in window) {
    var reviewStarted = false;
    var reviewObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting || reviewStarted) return;
        reviewStarted = true;
        reviewShowcase.classList.add("review-started");
        reviewObserver.disconnect();
      });
    }, {threshold:0.25});
    reviewObserver.observe(reviewShowcase);
  } else if (reviewShowcase) {
    reviewShowcase.classList.add("review-started");
  }

})();