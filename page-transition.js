/* =========================================================
   PAGE-TRANSITION.JS
   ---------------------------------------------------------
   Small, dependency-free fade transition between pages.
   Every page already fades IN on load (see each stylesheet's
   `fadeIn` keyframes on <body>) — this adds the matching
   fade OUT right before leaving, so navigating the site feels
   like one continuous page instead of a hard reload/flash.

   Deliberately its own file (not part of nav-shared.js) so it
   can be dropped into ANY page — including index.html, which
   already has its own cursor/animation logic — without any
   risk of colliding with that page's existing scripts.
========================================================= */
(function () {
  'use strict';

  var FADE_MS = 220;

  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  var style = document.createElement('style');
  style.textContent =
    'body.is-leaving{opacity:0!important;transition:opacity ' + (FADE_MS / 1000) + 's ease!important;}';
  document.head.appendChild(style);

  document.addEventListener('click', function (e) {
    // modifier/middle-click -> let the browser open it normally (new tab etc.)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    var link = e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;

    var href = link.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    if (link.target && link.target !== '' && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url;
    try {
      url = new URL(href, window.location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== window.location.origin) return; // external link, don't intercept
    if (url.pathname === window.location.pathname && url.hash) return; // same-page anchor

    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(function () {
      window.location.href = url.href;
    }, FADE_MS);
  });

  // If the page is restored from bfcache (back/forward), make sure
  // it isn't stuck mid-fade-out.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      document.body.classList.remove('is-leaving');
    }
  });
})();
