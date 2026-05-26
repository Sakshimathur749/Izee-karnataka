(function () {
  var GOOGLE_SHEETS_WEBAPP_URL =
    "https://script.google.com/macros/s/AKfycbzXSmZih8Q9SNHT6_lq3olksHbarIwMyc4aHXHHCckiOQOer6VJtieokcJvCT3RCX2CBA/exec";

  var THANK_YOU_URL = "https://admissions.izeeedu.com/thank-you.html";

  function postToGoogleSheets(payload) {
    if (!GOOGLE_SHEETS_WEBAPP_URL) return Promise.resolve();
    return fetch(GOOGLE_SHEETS_WEBAPP_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    }).catch(function () {});
  }

  function fieldValue(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el && el.value ? String(el.value).trim() : "";
  }

  /** Lead generation form → Google Sheet tab `Applications`. */
  function initApplyForms() {
    document.querySelectorAll("[data-apply-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!form.reportValidity()) return;

        var entryDate = form.querySelector('input[name="entry_date"]');
        var pageUrl = form.querySelector('input[name="page_url"]');
        if (entryDate) entryDate.value = new Date().toISOString();
        if (pageUrl) pageUrl.value = window.location.href;

        var submitBtn = form.querySelector('button[type="submit"]');
        var defaultBtnText = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting…";
        }

        var payload = {
          name: fieldValue(form, "name"),
          email: fieldValue(form, "email"),
          phone: fieldValue(form, "phone"),
          preferred_course: fieldValue(form, "preferred_course"),
          specialization: fieldValue(form, "specialization"),
          entry_date: entryDate ? entryDate.value : "",
          page_url: pageUrl ? pageUrl.value : "",
          user_agent: navigator.userAgent || "",
        };

        postToGoogleSheets(payload).finally(function () {
          window.setTimeout(function () {
            window.location.href = THANK_YOU_URL;
          }, 800);
        });
      });
    });
  }

  initApplyForms();
  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      document.querySelectorAll(".faq-item").forEach(function (el) {
        el.classList.remove("is-open");
        var t = el.querySelector(".faq-trigger");
        if (t) t.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Hiring partners carousel — 6 logos visible on desktop */
  var partnerLogoFiles = [
    "Logo | Png.webp",
    "Logo | Png-1.webp",
    "Logo | Png-2.webp",
    "Logo | Png-3.webp",
    "Logo | Png-4.webp",
    "Logo | Png-5.webp",
    "Logo | Png-6.webp",
    "Logo | Png-7.webp",
    "Logo | Png-8.webp",
    "Logo | Png-9.webp",
    "Logo | Png-10.webp",
    "Logo | Png-11.webp",
    "Logo | Png-12.webp",
    "Logo | Png-13.webp",
    "Logo | Png-14.webp",
    "Logo | Png-15.webp",
    "Logo | Png-16.webp",
    "Logo | Png-17.webp",
    "Logo | Png-18.webp",
    "Logo | Png-19.webp",
    "Logo | Png-20.webp",
    "Logo | Png-21.webp",
    "Logo | Png-22.webp",
    "Logo | Png-23.webp",
    "Logo | Png-24.webp",
    "Logo | Png-25.webp",
    "Logo | Png-26.webp",
    "Logo | Png-27.webp",
    "Logo | Png-28.webp",
    "Logo | Png-29.webp",
  ];

  function getPartnersPerView() {
    if (window.innerWidth <= 480) return 2;
    if (window.innerWidth <= 768) return 3;
    if (window.innerWidth <= 1100) return 4;
    return 6;
  }

  function buildPartnerSlides(files) {
    return files
      .map(function (file, index) {
        var src = "images/companyLogos/" + encodeURIComponent(file);
        return (
          '<div class="partners__slide">' +
          '<img src="' +
          src +
          '" alt="Hiring partner company logo ' +
          (index + 1) +
          '" loading="lazy" decoding="async" />' +
          "</div>"
        );
      })
      .join("");
  }

  var partnersViewport = document.querySelector("[data-partners-viewport]");
  var partnersTrack = document.querySelector("[data-partners-track]");
  var partnersCarousel = document.querySelector(".partners__carousel");

  if (partnersViewport && partnersTrack && partnerLogoFiles.length) {
    var partnersState = {
      index: 0,
      total: partnerLogoFiles.length,
      resetPending: false,
    };

    function renderPartners() {
      var perView = getPartnersPerView();
      partnersViewport.style.setProperty(
        "--partners-per-view",
        String(perView),
      );

      var slides = buildPartnerSlides(partnerLogoFiles);
      partnersTrack.innerHTML = slides + slides;

      partnersState.index = 0;
      partnersState.resetPending = false;
      updatePartnersPosition(false);
    }

    function getPartnerSlideWidth() {
      var slide = partnersTrack.querySelector(".partners__slide");
      return slide ? slide.offsetWidth : 0;
    }

    function updatePartnersPosition(animate) {
      var offset = partnersState.index * getPartnerSlideWidth();
      partnersTrack.style.transition = animate ? "transform 0.6s ease" : "none";
      partnersTrack.style.transform = "translateX(-" + offset + "px)";
    }

    function onPartnersTransitionEnd(e) {
      if (e.target !== partnersTrack || e.propertyName !== "transform") return;
      if (!partnersState.resetPending) return;
      partnersState.resetPending = false;
      partnersState.index = 0;
      updatePartnersPosition(false);
    }

    function stepPartners() {
      partnersState.index += 1;
      updatePartnersPosition(true);
      if (partnersState.index >= partnersState.total) {
        partnersState.resetPending = true;
      }
    }

    var partnersAutoplay;

    function startPartnersAutoplay() {
      clearInterval(partnersAutoplay);
      partnersAutoplay = setInterval(stepPartners, 3000);
    }

    partnersTrack.addEventListener("transitionend", onPartnersTransitionEnd);
    renderPartners();
    startPartnersAutoplay();

    var partnersResizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(partnersResizeTimer);
      partnersResizeTimer = setTimeout(function () {
        renderPartners();
        startPartnersAutoplay();
      }, 200);
    });

    if (partnersCarousel) {
      partnersCarousel.addEventListener("mouseenter", function () {
        clearInterval(partnersAutoplay);
      });
      partnersCarousel.addEventListener("mouseleave", startPartnersAutoplay);
    }
  }

  /* Duplicate ticker content for seamless loop */
  var tickerTrack = document.querySelector(".ticker__track");
  if (tickerTrack) {
    tickerTrack.innerHTML = tickerTrack.innerHTML + tickerTrack.innerHTML;
  }

  /* Smooth scroll */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();
