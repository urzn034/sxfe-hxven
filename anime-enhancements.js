/* =========================================================
   ANIME-ENHANCEMENTS.JS
   ---------------------------------------------------------
   A small motion-design layer built on Anime.js (v3, global
   `anime`) that sits ALONGSIDE the site's existing animation
   systems (GSAP on index.html, vanilla rAF cursor/lens on the
   other pages, CSS keyframes for the mobile nav, etc).

   It never touches:
     - the GSAP hero/parallax/reveal sequence on index.html
     - the custom cursor / lens-distortion logic
     - the slideshow's own transform-based transition
     - the layout-toggle / modal open-close state machine

   Everything below is additive and self-guarding: every block
   checks that its target elements exist before doing anything,
   so this one file can be safely included on every page.

   Respects `prefers-reduced-motion: reduce` (skips all motion,
   content stays exactly as CSS/HTML already renders it) and
   fails silently + leaves content fully visible if Anime.js
   itself didn't load (e.g. CDN blocked).
========================================================= */
(function () {
  'use strict';

  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hasAnime = typeof window.anime === 'function';

  // Nothing to enhance with — content is already fully visible
  // via the page's normal CSS, so there is nothing to reveal.
  if (reduceMotion || !hasAnime) return;

  var run = function () {
    revealHeader();
    animateBrand();
    revealSlideshowIntro();
    setupSlideshowCrossfade();
    setupGalleryReveal('.gallery-item');
    setupGalleryReveal('.gear-card');
    setupImageHoverPop('.gallery-item img');
    setupImageHoverPop('.gear-card .gear-image img');
    setupModalCinematicOpen();
    setupLayoutToggleFlip();
    setupFooterReveal();
    revealAboutPage();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  /* =========================================================
     1. NAVBAR ENTRANCE
     ---------------------------------------------------------
     Fades the header in on load. Opacity only (never transform)
     because #siteHeader is the containing element for the
     position:fixed mobile-menu button — animating transform on
     an ancestor of a fixed-position element would briefly change
     its containing block and make it jump. Opacity is fully safe.
  ========================================================= */
  function revealHeader() {
    var header = document.getElementById('siteHeader');
    if (!header) return;
    anime.set(header, { opacity: 0 });
    anime({
      targets: header,
      opacity: [0, 1],
      duration: 500,
      easing: 'easeOutQuad'
    });
  }

  /* =========================================================
     2. BRAND TYPOGRAPHY MOTION (SXFE HXVEN.)
     ---------------------------------------------------------
     Splits the existing logo text into per-character spans at
     runtime (no manual HTML edits, no duplicated branding) and
     gives it a quiet, staggered opacity + translateY entrance.
     Runs on whichever logo element is actually visible for the
     current viewport (desktop .logo or .mobile-logo).
  ========================================================= */
  function animateBrand() {
    ['.nav-left .logo', '.mobile-logo'].forEach(function (selector) {
      var el = document.querySelector(selector);
      if (!el || el.dataset.animeSplit) return;
      el.dataset.animeSplit = 'true';

      var text = el.textContent;
      el.textContent = '';
      var chars = text.split('').map(function (ch) {
        var span = document.createElement('span');
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.style.display = 'inline-block';
        el.appendChild(span);
        return span;
      });

      anime.set(chars, { opacity: 0, translateY: 8 });
      anime({
        targets: chars,
        opacity: [0, 1],
        translateY: [8, 0],
        duration: 420,
        delay: anime.stagger(16, { start: 160 }),
        easing: 'easeOutCubic'
      });
    });
  }

  /* =========================================================
     3. SLIDESHOW / HERO INTRO (arts.html)
     ---------------------------------------------------------
     The slideshow's own slide-to-slide transition (translateX,
     0.6s cubic-bezier) already handles ongoing navigation and is
     left completely untouched. This only adds a one-time, quiet
     settle-in for the very first paint of the container so the
     page doesn't feel like it "just appears" above the gallery.
  ========================================================= */
  function revealSlideshowIntro() {
    var el = document.querySelector('.slideshow-container');
    if (!el) return;
    anime.set(el, { opacity: 0, translateY: 14 });
    anime({
      targets: el,
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 650,
      delay: 120,
      easing: 'easeOutCubic'
    });
  }

  /* =========================================================
     3b. SLIDESHOW CROSSFADE
     ---------------------------------------------------------
     slideshow.js owns 100% of the actual mechanics (wrapper,
     translateX transition, autoplay, swipe, keyboard, dots) —
     none of that is touched or rebuilt. slideshow.js declares
     `plusSlides` / `currentSlide` as plain top-level function
     declarations (not inside an IIFE), which means they attach
     to `window` and can be safely wrapped from here: the wrapper
     runs a quiet opacity crossfade on the outgoing/incoming
     slide image on top of the existing horizontal transition,
     then always calls the original function so autoplay, swipe,
     keyboard nav, and the dots keep working exactly as before —
     whichever entry point triggered the change.

     The active slide is read from the DOM (`.dot.active`) rather
     than from slideshow.js's internal `slideIndex` variable, so
     this stays decoupled from its internals.
  ========================================================= */
  function setupSlideshowCrossfade() {
    var slides = document.querySelectorAll('.slide');
    var dots = document.querySelectorAll('.dots .dot');
    if (!slides.length || !dots.length) return;
    if (typeof window.plusSlides !== 'function' || typeof window.currentSlide !== 'function') return;

    function getActiveDotIndex() {
      for (var i = 0; i < dots.length; i++) {
        if (dots[i].classList.contains('active')) return i;
      }
      return -1;
    }

    function crossfade(fromIndex, toIndex) {
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
      var outImg = slides[fromIndex] && slides[fromIndex].querySelector('img');
      var inImg = slides[toIndex] && slides[toIndex].querySelector('img');
      if (outImg) {
        anime({
          targets: outImg,
          opacity: [1, 0.55, 1],
          duration: 600,
          easing: 'easeInOutQuad'
        });
      }
      if (inImg) {
        anime.set(inImg, { opacity: 0.55 });
        anime({
          targets: inImg,
          opacity: [0.55, 1],
          duration: 450,
          delay: 150,
          easing: 'easeOutQuad'
        });
      }
    }

    function wrap(fnName) {
      var original = window[fnName];
      window[fnName] = function () {
        var before = getActiveDotIndex();
        original.apply(this, arguments);
        var after = getActiveDotIndex();
        crossfade(before, after);
      };
    }

    wrap('plusSlides');
    wrap('currentSlide');
  }

  /* =========================================================
     4. SCROLL-TRIGGERED REVEAL (gallery grid / gear grid)
     ---------------------------------------------------------
     Each card fades + rises + settles in slightly from scale
     0.97, once, the first time it enters the viewport. Uses
     IntersectionObserver (not scroll handlers) for performance,
     and never re-animates an item that already revealed itself.
     Does not touch layout, grid structure, or the layout toggle.
  ========================================================= */
  function setupGalleryReveal(selector) {
    var items = document.querySelectorAll(selector);
    if (!items.length) return;

    items.forEach(function (item) {
      // Both .gallery-item and .gear-card carry a CSS
      // `transition: all ...` rule (for other, unrelated hover/
      // filter states). Left in place, that rule would fight
      // Anime.js's own per-frame inline-style updates during the
      // reveal (double-easing / stutter). Anime.js already
      // provides its own easing, so the item's own transition is
      // switched off — its hover/filter behavior lives on child
      // elements (.item-overlay, img) with their own transitions,
      // which are untouched.
      item.style.transition = 'none';
      anime.set(item, { opacity: 0, translateY: 26, scale: 0.97 });
    });

    if (!('IntersectionObserver' in window)) {
      // No IO support — reveal immediately rather than hide content.
      anime({ targets: items, opacity: 1, translateY: 0, scale: 1, duration: 1 });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var index = Array.prototype.indexOf.call(items, el);
          anime({
            targets: el,
            opacity: [0, 1],
            translateY: [26, 0],
            scale: [0.97, 1],
            duration: 700,
            delay: (index % 4) * 70,
            easing: 'easeOutCubic'
          });
          obs.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach(function (item) { observer.observe(item); });

    // Safety net: if IntersectionObserver never fires for some
    // items (very short viewport, edge cases), never leave
    // artwork permanently invisible.
    window.setTimeout(function () {
      items.forEach(function (item) {
        if (window.getComputedStyle(item).opacity === '0') {
          anime({ targets: item, opacity: 1, translateY: 0, scale: 1, duration: 400, easing: 'easeOutCubic' });
        }
      });
    }, 4000);
  }

  /* =========================================================
     5. IMAGE HOVER MICRO-INTERACTION
     ---------------------------------------------------------
     Subtle scale-up on the artwork image itself on hover, on
     top of the existing CSS overlay reveal (untouched). Desktop
     / mouse-driven only — touch devices don't fire hover, so
     this never interferes with tapping to open the modal.
  ========================================================= */
  function setupImageHoverPop(selector) {
    var images = document.querySelectorAll(selector);
    if (!images.length) return;

    images.forEach(function (img) {
      var container = img.closest('.gallery-item, .gear-card');
      if (!container) return;

      container.addEventListener('mouseenter', function () {
        anime({ targets: img, scale: 1.035, duration: 450, easing: 'easeOutQuad' });
      });
      container.addEventListener('mouseleave', function () {
        anime({ targets: img, scale: 1, duration: 400, easing: 'easeOutQuad' });
      });
    });
  }

  /* =========================================================
     6. ARTWORK MODAL — CINEMATIC OPEN
     ---------------------------------------------------------
     modal.js already owns the entire open/close state machine
     (scroll-to-close drag physics, thumbnails, body-scroll lock,
     etc) — none of that is touched. This only watches for the
     moment #previewModal receives its "show" class (already set
     by modal.js's own openModal(), after it has finished building
     the DOM) and layers a quick scale + fade + stagger on top of
     the content that's already there. Closing is left exactly as
     modal.js already implements it (drag-to-close + fade-out),
     since that logic is stateful and easy to destabilize.
  ========================================================= */
  function setupModalCinematicOpen() {
    var modal = document.getElementById('previewModal');
    if (!modal || !('MutationObserver' in window)) return;

    var wasShown = false;

    var observer = new MutationObserver(function () {
      var isShown = modal.classList.contains('show');
      if (isShown && !wasShown) {
        wasShown = true;
        playOpenAnimation();
      } else if (!isShown) {
        wasShown = false;
      }
    });

    observer.observe(modal, { attributes: true, attributeFilter: ['class'] });

    function playOpenAnimation() {
      var mainContent = modal.querySelector('.main-content');
      var thumbs = modal.querySelectorAll('.thumbnails img');
      if (!mainContent) return;

      anime.set(mainContent, { opacity: 0, scale: 0.96 });
      anime({
        targets: mainContent,
        opacity: [0, 1],
        scale: [0.96, 1],
        duration: 550,
        delay: 70,
        easing: 'easeOutCubic'
      });

      if (thumbs.length) {
        anime.set(thumbs, { opacity: 0, translateY: 10 });
        anime({
          targets: thumbs,
          opacity: [0, 1],
          translateY: [10, 0],
          duration: 420,
          delay: anime.stagger(35, { start: 180 }),
          easing: 'easeOutCubic'
        });
      }
    }
  }

  /* =========================================================
     6b. LAYOUT TOGGLE — FADE + SCALE TRANSITION
     ---------------------------------------------------------
     modal.js's own switchToLayout1/2 are closured inside its
     `DOMContentLoaded` handler (not on `window`), so they can't
     be wrapped like the slideshow functions. Instead: a second,
     independent click listener on the same #layoutToggle button
     takes over the actual visual transition, while modal.js still
     owns the bookkeeping (class swap, icon, localStorage, the
     isLayoutTransitioning guard/timing) untouched.

     Earlier version FLIPped each tile's raw position from old to
     new layout — but grid vs. list are fundamentally different
     shapes (different column counts, aspect ratios), so items had
     to travel huge distances across the screen. Combined with
     modal.js's own instant opacity:0 cut, it read as chaotic/
     over-the-top rather than smooth.

     This version: cancel modal.js's hard opacity cuts in the same
     tick they happen (before the browser ever paints them, so the
     flash never shows), and drive a calm fade + slight scale on
     the tiles ourselves — a quick synchronized fade-out, then a
     gentle staggered fade-in once the tiles are already sitting in
     their new grid/list positions. No cross-screen travel.
  ========================================================= */
  function setupLayoutToggleFlip() {
    var toggle = document.getElementById('layoutToggle');
    var grid = document.getElementById('galleryGrid');
    if (!toggle || !grid) return;

    var busy = false;

    toggle.addEventListener('click', function () {
      if (busy) return; // a transition is already in flight; modal.js's own
                         // isLayoutTransitioning guard will no-op this click
                         // anyway, so there's nothing new to animate.
      var items = grid.querySelectorAll('.gallery-item');
      if (!items.length) return;
      busy = true;

      // modal.js (listener registered before this one) just set
      // grid.style.opacity = '0' with transitions disabled — undo it
      // in this same synchronous tick so the hard cut never paints.
      grid.style.transition = 'none';
      grid.style.opacity = '1';

      anime.remove(items);
      anime({
        targets: items,
        opacity: [1, 0],
        scale: [1, 0.97],
        duration: 140,
        easing: 'easeInOutQuad'
      });

      // Safety net: if the class never actually changes (e.g. modal.js
      // ignored the click), don't stay stuck "busy" forever.
      window.setTimeout(function () { busy = false; }, 900);
    });

    if (!('MutationObserver' in window)) return;

    var observer = new MutationObserver(function () {
      // modal.js just swapped the layout class, force-reflowed (tiles
      // are already in their new grid/list positions), and is about to
      // fade grid opacity 0 -> 1 over 300ms on its own. Cancel that too
      // so only one transition is running, then bring the tiles in.
      grid.style.transition = 'none';
      grid.style.opacity = '1';

      var items = grid.querySelectorAll('.gallery-item');
      anime.remove(items);
      anime.set(items, { opacity: 0, scale: 0.97 });
      anime({
        targets: items,
        opacity: [0, 1],
        scale: [0.97, 1],
        duration: 380,
        easing: 'easeOutCubic',
        delay: anime.stagger(16)
      });

      busy = false;
    });

    observer.observe(grid, { attributes: true, attributeFilter: ['class'] });
  }

  /* =========================================================
     7b. ABOUT PAGE ENTRANCE
     ---------------------------------------------------------
     about.html has no shared header/footer of its own (it's a
     standalone "back" page), so it gets its own quiet load-in:
     title, then bio paragraphs, then the representation block,
     then the social links — a simple top-to-bottom stagger.
     No-ops entirely on every other page (selector won't match).
  ========================================================= */
  function revealAboutPage() {
    var title = document.querySelector('.artist-name');
    if (!title) return; // not the About page

    var bioParas = document.querySelectorAll('.bio p');
    var representation = document.querySelector('.representation');
    var contactInfo = document.querySelector('.contact-info');

    var targets = [title]
      .concat(Array.prototype.slice.call(bioParas))
      .concat(representation ? [representation] : [])
      .concat(contactInfo ? [contactInfo] : []);

    anime.set(targets, { opacity: 0, translateY: 18 });
    anime({
      targets: targets,
      opacity: [0, 1],
      translateY: [18, 0],
      duration: 600,
      delay: anime.stagger(70, { start: 60 }),
      easing: 'easeOutCubic'
    });
  }

  /* =========================================================
     7. FOOTER ENTRANCE
     ---------------------------------------------------------
     A quiet reveal once the footer reaches the viewport: the
     divider line expands, and the three footer columns fade up
     with a tiny stagger. Purely additive — footer markup/links
     are untouched.
  ========================================================= */
  function setupFooterReveal() {
    var footer = document.querySelector('footer');
    if (!footer) return;

    var line = footer.querySelector('.footer-line');
    var columns = footer.querySelectorAll('.footer-left, .footer-center, .footer-right');
    var bottom = footer.querySelector('.footer-bottom');

    if (line) anime.set(line, { scaleX: 0, transformOrigin: 'left center' });
    if (columns.length) anime.set(columns, { opacity: 0, translateY: 16 });
    if (bottom) anime.set(bottom, { opacity: 0 });

    var reveal = function () {
      if (line) {
        anime({ targets: line, scaleX: [0, 1], duration: 700, easing: 'easeOutCubic' });
      }
      if (columns.length) {
        anime({
          targets: columns,
          opacity: [0, 1],
          translateY: [16, 0],
          duration: 550,
          delay: anime.stagger(90),
          easing: 'easeOutCubic'
        });
      }
      if (bottom) {
        anime({ targets: bottom, opacity: [0, 1], duration: 500, delay: 300, easing: 'easeOutCubic' });
      }
    };

    if (!('IntersectionObserver' in window)) {
      reveal();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          reveal();
          obs.disconnect();
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(footer);

    // Safety net: if the footer never crosses the IO threshold
    // (very tall viewport, edge cases), never leave it invisible.
    window.setTimeout(function () {
      var stillHidden = columns.length && window.getComputedStyle(columns[0]).opacity === '0';
      if (stillHidden) reveal();
    }, 4000);
  }
})();
