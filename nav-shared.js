/* =========================================================
   NAV-SHARED.JS
   ---------------------------------------------------------
   Powers the parts of the navbar + cursor that used to only
   exist on index.html:
     - sticky header "scrolled" state   (#siteHeader)
     - live Jakarta clock                (#navClockTime)
     - hamburger -> full-screen mobile menu (#mobileMenuToggle / #mobileMenu)
     - custom cursor (dot + trailing ring), no GSAP dependency
       so it can run on any page without extra vendor scripts.

   Everything here checks the element exists before touching it,
   so dropping this file into any page is safe even if that page
   doesn't have every piece (e.g. no #siteHeader yet).
========================================================= */
(function () {
  'use strict';

  /* ---- Header: sticky scroll state ---- */
  var header = document.getElementById('siteHeader') || document.querySelector('header');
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

  /* ---- Mobile menu: hamburger <-> full-screen nav ----
     Exposed on window so existing inline onclick="toggleMobileMenu()"
     markup keeps working unchanged. */
  window.toggleMobileMenu = function () {
    var menuToggle = document.getElementById('mobileMenuToggle') || document.querySelector('.mobile-menu-toggle');
    var mobileMenu = document.getElementById('mobileMenu');
    if (!menuToggle || !mobileMenu) return;

    var isOpen = mobileMenu.classList.toggle('active');

    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');

    // lock page scroll while the full-screen menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (!isOpen) {
      var menuItems = mobileMenu.querySelectorAll('.mobile-nav__item');
      menuItems.forEach(function (item) {
        item.style.animation = 'none';
        setTimeout(function () {
          item.style.animation = '';
        }, 50);
      });
    }
  };

  // Close the menu automatically if the viewport grows past mobile size
  window.addEventListener('resize', function () {
    var mobileMenu = document.getElementById('mobileMenu');
    var menuToggle = document.getElementById('mobileMenuToggle') || document.querySelector('.mobile-menu-toggle');
    if (!mobileMenu || !menuToggle) return;
    if (window.innerWidth > 768 && mobileMenu.classList.contains('active')) {
      mobileMenu.classList.remove('active');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  });

  /* ---- Custom cursor (dot + trailing ring) ----
     Desktop / fine-pointer only — never touches touch devices.
     Vanilla requestAnimationFrame lerp, no GSAP required, so this
     behaves the same on every page regardless of which vendor
     scripts that page happens to load. */
  var isFinePointer =
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var dot = document.getElementById('cursorDot');
  var ring = document.getElementById('cursorRing');

  if (isFinePointer && dot && ring) {
    document.body.classList.add('has-custom-cursor');

    var mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    var dotX = mouseX, dotY = mouseY;
    var ringX = mouseX, ringY = mouseY;
    var DOT_EASE = 0.35;
    var RING_EASE = 0.14;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    document.addEventListener('mouseleave', function () {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });

    document.addEventListener('mouseenter', function () {
      dot.style.opacity = '';
      ring.style.opacity = '';
    });

    function frame() {
      requestAnimationFrame(frame);
      dotX += (mouseX - dotX) * DOT_EASE;
      dotY += (mouseY - dotY) * DOT_EASE;
      ringX += (mouseX - ringX) * RING_EASE;
      ringY += (mouseY - ringY) * RING_EASE;
      dot.style.transform = 'translate3d(' + dotX + 'px,' + dotY + 'px,0) translate(-50%,-50%)';
      ring.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0) translate(-50%,-50%)';
    }
    requestAnimationFrame(frame);

    // interactive elements -> ring grows; elements on dark
    // backgrounds -> ring flips to light
    var interactiveSelector =
      'a, button, .home-work__item, .gallery-item, .gear-card, .spotify-btn, [onclick], input, textarea';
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
