/* =========================================================
   HOME PAGE — parallax hero + scroll animation
   Powered by GSAP + ScrollTrigger (self-hosted in /vendor,
   loaded only on index.html — no other page is affected).
   Falls back gracefully to a static, fully-visible layout if
   GSAP fails to load or the user prefers reduced motion.
========================================================= */
(function () {
  /* ---- Header: sticky scroll state ---- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var updateHeaderState = function () {
      if (window.scrollY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });
  }

  /* ---- Nav clock: live Jakarta time ---- */
  var navClockTime = document.getElementById('navClockTime');
  if (navClockTime) {
    var updateClock = function () {
      try {
        var formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
        navClockTime.textContent = 'JKT ' + formatted;
      } catch (e) {
        navClockTime.textContent = 'JKT --:--';
      }
    };
    updateClock();
    window.setInterval(updateClock, 30000);
  }

  /* ---- Section roadmap: scrollspy dots + page-scroll progress ----
     IntersectionObserver marks whichever section is most centered
     in the viewport as .is-active on its matching dot; a plain
     scroll listener drives the vertical fill line as a 0-100%
     read of total page scroll. Independent of GSAP on purpose —
     this should keep working even if ScrollTrigger fails to load. */
  var roadmap = document.getElementById('roadmap');
  if (roadmap) {
    var roadmapFill = document.getElementById('roadmapFill');
    var roadmapDots = roadmap.querySelectorAll('.roadmap__dot');
    var sections = Array.prototype.map.call(roadmapDots, function (dot) {
      return document.getElementById(dot.dataset.section);
    }).filter(Boolean);

    var setActiveDot = function (id) {
      roadmapDots.forEach(function (dot) {
        dot.classList.toggle('is-active', dot.dataset.section === id);
      });
      // sections with a dark background (currently just Contact) flip
      // the pill to a light-on-dark variant so it stays legible instead
      // of blending into the section behind it.
      roadmap.classList.toggle('roadmap--on-dark', id === 'contact-preview');
      // hide the pill while still on the hero: on short mobile screens
      // it sits right on top of the "Get In Touch" button. It fades
      // in as soon as you scroll into the next section, where there's
      // room and it's actually useful.
      roadmap.classList.toggle('roadmap--hidden', id === 'home-hero');
    };

    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (entries) {
        var best = null;
        entries.forEach(function (entry) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        });
        if (best) setActiveDot(best.target.id);
      }, { threshold: [0.25, 0.5, 0.75], rootMargin: '-15% 0px -15% 0px' });

      sections.forEach(function (section) { spy.observe(section); });
    }

    var updateRoadmapFill = function () {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - doc.clientHeight;
      var pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      if (roadmapFill) roadmapFill.style.width = Math.min(100, Math.max(0, pct)) + '%';
    };
    updateRoadmapFill();
    window.addEventListener('scroll', updateRoadmapFill, { passive: true });
    window.addEventListener('resize', updateRoadmapFill);

    roadmapDots.forEach(function (dot) {
      dot.addEventListener('click', function (e) {
        var target = document.getElementById(dot.dataset.section);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ---- Running text (ticker): pixel-perfect seamless loop ----
     The old version used transform: translateX(-50%), which only
     loops cleanly if both halves of the track are pixel-identical.
     Google Fonts swapping in after first paint changes text width,
     so the halves briefly go out of sync -> a visible stutter/jump
     mid-loop. Fix: measure the real rendered width of ONE group in
     JS (after fonts are ready) and drive the loop off that exact
     pixel value instead of an assumed percentage. Re-measures on
     resize too. */
  var tickerTrack = document.getElementById('heroTickerTrack');
  if (tickerTrack) {
    var TICKER_SPEED = 42; // px per second — constant regardless of content width

    var setupTicker = function () {
      var firstGroup = tickerTrack.querySelector('.home-hero__ticker-group');
      if (!firstGroup) return;

      var groupWidth = firstGroup.getBoundingClientRect().width;
      if (!groupWidth) return;

      var duration = groupWidth / TICKER_SPEED;

      tickerTrack.style.setProperty('--ticker-shift', '-' + groupWidth + 'px');
      tickerTrack.style.animation = 'none';
      // force reflow so the animation restarts cleanly at the new duration/shift
      // instead of visually jumping from wherever the old one left off
      void tickerTrack.offsetWidth;
      tickerTrack.style.animation = 'home-ticker ' + duration + 's linear infinite';
    };

    var reduceMotionTicker =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotionTicker) {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(setupTicker).catch(setupTicker);
      } else {
        setupTicker();
      }

      var tickerResizeTimer = null;
      window.addEventListener('resize', function () {
        clearTimeout(tickerResizeTimer);
        tickerResizeTimer = setTimeout(setupTicker, 200);
      });
    }
  }

  /* ---- Back to top ---- */
  var backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    var reduceMotionScroll =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var toggleBackToTop = function () {
      if (window.scrollY > window.innerHeight * 0.6) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    };
    toggleBackToTop();
    window.addEventListener('scroll', toggleBackToTop, { passive: true });

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotionScroll ? 'auto' : 'smooth' });
    });
  }

  var revealEls = document.querySelectorAll('.home-main [data-reveal]');  function revealAllImmediately() {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hasGSAP =
    typeof window.gsap !== 'undefined' &&
    typeof window.ScrollTrigger !== 'undefined';

  // No animation library available (blocked/failed to load) —
  // never leave the page's content hidden.
  if (!hasGSAP) {
    revealAllImmediately();
    return;
  }

  if (reduceMotion) {
    revealAllImmediately();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  var heroSection = document.getElementById('home-hero');
  var heroImg = document.getElementById('heroParallaxImg');
  var heroTitle = document.querySelector('.home-hero__title');
  var heroMeta = document.querySelector('.home-hero__meta');
  var heroScroll = document.querySelector('.home-hero__scroll');

  /* ---- 1. HERO — layered parallax ---- */
  if (heroSection && heroImg) {
    gsap.set(heroImg, { scale: 1.18, transformOrigin: 'center center' });

    // background image drifts down slower than the page scroll speed
    gsap.to(heroImg, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6
      }
    });

    // title moves the opposite way, slightly faster — creates depth
    if (heroTitle) {
      gsap.to(heroTitle, {
        yPercent: -22,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6
        }
      });
    }

    // metadata row fades/drifts out first, fastest layer
    if (heroMeta) {
      gsap.to(heroMeta, {
        yPercent: -60,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: '40% top',
          scrub: 0.6
        }
      });
    }

    // gentle cinematic entrance on first load (not scroll-driven)
    gsap.from([heroMeta, heroTitle, heroImg.parentElement, heroScroll], {
      opacity: 0,
      y: 32,
      duration: 1.1,
      ease: 'power3.out',
      stagger: 0.12
    });
  }

  /* ---- 2. Generic section reveals (labels, headlines, body copy) ---- */
  revealEls.forEach(function (el) {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  /* ---- 3. Work grid — staggered entrance per artwork (per row) ---- */
  var workRows = document.querySelectorAll('.home-work__row');
  workRows.forEach(function (row) {
    var items = row.querySelectorAll('.home-work__item');
    if (!items.length) return;
    gsap.fromTo(
      items,
      { opacity: 0, y: 44 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: row,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  /* ---- Safety net: guarantee visibility even if a ScrollTrigger
     never fires (e.g. very short viewport, unexpected edge case) ---- */
  window.setTimeout(revealAllImmediately, 3500);

  /* ---- 4. Custom cursor (dot + trailing ring) ----
     Desktop / fine-pointer only — never touches touch devices,
     and silently does nothing if GSAP isn't available. */
  var isFinePointer =
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var dot = document.getElementById('cursorDot');
  var ring = document.getElementById('cursorRing');

  if (isFinePointer && dot && ring) {
    document.body.classList.add('has-custom-cursor');

    var setDotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
    var setDotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    var setRingX = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' });
    var setRingY = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });

    window.addEventListener('mousemove', function (e) {
      setDotX(e.clientX);
      setDotY(e.clientY);
      setRingX(e.clientX);
      setRingY(e.clientY);
    });

    document.addEventListener('mouseleave', function () {
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    });

    document.addEventListener('mouseenter', function () {
      gsap.to([dot, ring], { opacity: 1, duration: 0.2 });
    });

    // interactive elements → ring grows; elements on dark
    // backgrounds (contact section, footer) → ring flips to light
    var interactiveSelector =
      'a, button, .home-work__item, [onclick], input, textarea';
    var darkSectionSelector = '.home-contact, footer';

    document.addEventListener('mouseover', function (e) {
      var target = e.target.closest ? e.target.closest(interactiveSelector) : null;
      if (target) {
        document.body.classList.add('is-hovering');
      }
      var onDark = e.target.closest ? e.target.closest(darkSectionSelector) : null;
      if (onDark) {
        document.body.classList.add('is-hovering-dark');
      } else {
        document.body.classList.remove('is-hovering-dark');
      }
    });

    document.addEventListener('mouseout', function (e) {
      var target = e.target.closest ? e.target.closest(interactiveSelector) : null;
      if (target) {
        document.body.classList.remove('is-hovering');
      }
    });
  }
})();
