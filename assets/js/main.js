/* ==========================================================================
   Ulukışla Yerel Eylem Grubu Derneği — Ana sayfa etkileşimleri
   Bağımlılık yok; tüm özellikler eksik öğelerde sessizce devre dışı kalır.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(selector, scope) {
    return (scope || doc).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || doc).querySelectorAll(selector));
  }

  /* ---------- Yıl ---------- */
  $$("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Header gölgesi ---------- */
  var header = $("#siteHeader");
  var toTop = $("#toTop");
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || root.scrollTop || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 640);
    /* Hero ve üst bölümdeyken menüde aktif bağlantı bırakma. */
    if (navLinks && sections && sections.length &&
        sections[0].getBoundingClientRect().top > window.innerHeight * 0.52) {
      setActive("");
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobil menü ---------- */
  var nav = $("#mainNav");
  var navToggle = $(".nav-toggle");
  var backdrop = $("#navBackdrop");

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    if (backdrop) {
      backdrop.classList.toggle("is-visible", open);
      backdrop.setAttribute("aria-hidden", open ? "false" : "true");
    }
    doc.body.classList.toggle("nav-open", open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    $$("a", nav).forEach(function (link) {
      link.addEventListener("click", function () {
        setNav(false);
      });
    });

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setNav(false);
      });
    }

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && nav.classList.contains("is-open")) setNav(false);
    });
  }

  /* ---------- Aktif menü bağlantısı ---------- */
  var navLinks = $$(".main-nav a[href^='#']");
  var sections = navLinks
    .map(function (link) {
      return doc.getElementById(link.getAttribute("href").slice(1));
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Görünüme girince açılma ---------- */
  var revealItems = $$(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Tema çubukları ---------- */
  var themeRows = $$(".theme-row");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    themeRows.forEach(function (row) {
      row.classList.add("is-visible");
    });
  } else {
    var themeObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.3 });

    themeRows.forEach(function (row) {
      themeObserver.observe(row);
    });
  }

  /* ---------- Toast ---------- */
  var toast = $("#toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  /* ---------- Paylaşım ---------- */
  function shareUrl() {
    return window.location.href.split("#")[0];
  }

  $$("[data-share]").forEach(function (button) {
    button.addEventListener("click", function () {
      var kind = button.getAttribute("data-share");
      var url = shareUrl();
      var title = "Ulukışla YEG Derneği kuruldu ve ilk genel kurulunu gerçekleştirdi";
      var text = title + " — " + url;

      if (kind === "whatsapp") {
        button.href = "https://wa.me/?text=" + encodeURIComponent(text);
      } else if (kind === "mail") {
        button.href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(text);
      }
    });
  });

  $$("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var url = shareUrl();

      function fallbackCopy() {
        var input = doc.createElement("textarea");
        input.value = url;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        doc.body.appendChild(input);
        input.select();
        try {
          doc.execCommand("copy");
          showToast("Bağlantı kopyalandı");
        } catch (error) {
          showToast("Bağlantı kopyalanamadı");
        }
        doc.body.removeChild(input);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(function () {
          showToast("Bağlantı kopyalandı");
        }, fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  });

  /* ---------- Galeri lightbox ---------- */
  var galleryItems = $$(".g-item");
  var lightbox = $("#lightbox");
  var lbImage = $("#lbImage");
  var lbTitle = $("#lbTitle");
  var lbDesc = $("#lbDesc");
  var lbClose = $(".lb-close", lightbox);
  var lbPrev = $(".lb-prev", lightbox);
  var lbNext = $(".lb-next", lightbox);
  var currentIndex = 0;
  var lastFocused = null;

  function renderSlide(index) {
    var button = galleryItems[index];
    if (!button || !lbImage) return;
    var img = $("img", button);
    lbImage.src = button.getAttribute("data-full") || (img ? img.getAttribute("src") : "");
    lbImage.alt = img ? img.getAttribute("alt") || "" : "";
    if (lbTitle) lbTitle.textContent = button.getAttribute("data-title") || "";
    if (lbDesc) lbDesc.textContent = button.getAttribute("data-desc") || "";
    currentIndex = index;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = doc.activeElement;
    renderSlide(index);
    lightbox.hidden = false;
    root.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    root.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function stepLightbox(direction) {
    var next = (currentIndex + direction + galleryItems.length) % galleryItems.length;
    renderSlide(next);
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener("click", function () {
      openLightbox(index);
    });
  });

  if (lightbox) {
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    doc.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") stepLightbox(-1);
      else if (event.key === "ArrowRight") stepLightbox(1);
      else if (event.key === "Tab") {
        var focusables = $$("button", lightbox).filter(function (el) {
          return !el.hidden;
        });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
