/* =========================================================
   LENS DISTORTION CURSOR EFFECT — v2 (lightweight, reusable)
   ---------------------------------------------------------
   A small circle follows the cursor and applies a native CSS
   `backdrop-filter` (SVG feDisplacementMap for the "buyar"
   warp + feColorMatrix/feBlend for RGB channel split) to
   whatever's actually behind it — the real, live DOM. No
   screenshotting, no WebGL — just the browser's own GPU
   compositor moving one small element.

   Applied to:
   - hero title + image        (.home-hero__frame)
   - every artwork card        (.home-work__item)
   - About section text        (.home-about__grid)
   - Archive Of Art head text  (.home-work__head)
   - Contact headline          (.home-contact__headline)
   - Arts page gallery items   (.gallery-item)
   - Gear page product cards   (.gear-card)

   Deliberately NOT applied to: nav bar, footer, the running
   ticker text, the nav clock/small labels, the hero "Get In
   Touch" CTA, or the "More About Me" / "View All Art" links
   (those get a glassmorphism hover instead — see home.css).
   Distortion on things people need to read precisely or click
   hurts usability more than it helps.

   Scope & safety:
   - Desktop / fine-pointer only.
   - Respects prefers-reduced-motion.
   - Skips entirely if the browser doesn't support
     backdrop-filter — page renders exactly as before.
========================================================= */
(function () {
  'use strict';

  var HERO_LENS_SIZE = 110;   // px
  var WORK_LENS_SIZE = 90;    // px — cards are smaller, keep the lens tighter
  var TEXT_LENS_SIZE = 90;    // px — for headline/body text blocks
  var WARP_SCALE = 22;        // feDisplacementMap "scale" — how much it warps
  var RGB_SPLIT = 2.5;        // feOffset dx — how much color fringing
  var FOLLOW_EASE = 0.28;     // 0..1, lower = laggier trailing lens

  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var supportsBackdrop =
    window.CSS && CSS.supports &&
    (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));

  if (prefersReduced || !isFinePointer || !supportsBackdrop) return;

  injectFilter();

  attachLens(document.querySelector('.home-hero__frame'), HERO_LENS_SIZE, '.home-hero__cta-link');

  document.querySelectorAll('.home-work__item').forEach(function (item) {
    attachLens(item, WORK_LENS_SIZE);
  });

  // text sections — .home-link children are excluded so the
  // separate glassmorphism hover on those isn't fought/covered
  attachLens(document.querySelector('.home-about__grid'), TEXT_LENS_SIZE, '.home-link');
  attachLens(document.querySelector('.home-work__head'), TEXT_LENS_SIZE);
  attachLens(document.querySelector('.home-contact__headline'), TEXT_LENS_SIZE);

  // Arts page — gallery grid items (no-op if this page has none)
  document.querySelectorAll('.gallery-item').forEach(function (item) {
    attachLens(item, WORK_LENS_SIZE);
  });

  // Gear page — product cards (no-op if this page has none).
  // Excludes the buy button so its own hover state isn't fought/covered.
  document.querySelectorAll('.gear-card').forEach(function (card) {
    attachLens(card, WORK_LENS_SIZE, '.buy-button');
  });

  // ---------------------------------------------------------
  // Attaches one trailing lens to a container. The container
  // must be (or become) position:relative so the lens can be
  // absolutely positioned inside it. If excludeSelector is
  // given, the lens hides while the cursor is over a matching
  // descendant (e.g. a link that has its own hover treatment).
  // ---------------------------------------------------------
  function attachLens(container, size, excludeSelector) {
    if (!container) return;

    var computedPosition = window.getComputedStyle(container).position;
    if (computedPosition === 'static') {
      container.style.position = 'relative';
    }

    var lens = document.createElement('div');
    lens.className = 'lens-glass';
    lens.style.width = size + 'px';
    lens.style.height = size + 'px';
    container.appendChild(lens);

    var mouseX = 0, mouseY = 0;
    var lensX = -9999, lensY = -9999;
    var hovering = false;

    container.addEventListener('mousemove', function (e) {
      if (excludeSelector && e.target.closest && e.target.closest(excludeSelector)) {
        hovering = false;
        lens.style.opacity = '0';
        return;
      }
      var r = container.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
      if (!hovering) { lensX = mouseX; lensY = mouseY; }
      hovering = true;
      lens.style.opacity = '1';
    });

    container.addEventListener('mouseleave', function () {
      hovering = false;
      lens.style.opacity = '0';
    });

    function frame() {
      requestAnimationFrame(frame);
      if (!hovering) return;
      lensX += (mouseX - lensX) * FOLLOW_EASE;
      lensY += (mouseY - lensY) * FOLLOW_EASE;
      lens.style.transform =
        'translate3d(' + (lensX - size / 2) + 'px,' + (lensY - size / 2) + 'px,0)';
    }
    requestAnimationFrame(frame);
  }

  function injectFilter() {
    if (document.getElementById('lensDistortionFilter')) return;
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.overflow = 'hidden';
    svg.innerHTML =
      '<filter id="lensDistortionFilter" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves="2" seed="6" result="noise"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="noise" scale="' + WARP_SCALE + '" xChannelSelector="R" yChannelSelector="G" result="warped"/>' +
        '<feColorMatrix in="warped" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="rCh"/>' +
        '<feColorMatrix in="warped" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="gCh"/>' +
        '<feColorMatrix in="warped" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bCh"/>' +
        '<feOffset in="rCh" dx="' + RGB_SPLIT + '" dy="0" result="rShift"/>' +
        '<feOffset in="bCh" dx="-' + RGB_SPLIT + '" dy="0" result="bShift"/>' +
        '<feBlend in="rShift" in2="gCh" mode="screen" result="rg"/>' +
        '<feBlend in="rg" in2="bShift" mode="screen"/>' +
      '</filter>';
    document.body.appendChild(svg);
  }
})();
