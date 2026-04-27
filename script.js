/**
 * Nova X Pro — script.js
 * Handles: scroll progress, navbar state, scroll reveal,
 *          parallax, hero phone parallax, sticky nav,
 *          smooth anchor scrolling, mobile menu.
 */

'use strict';

/* ============================================================
   UTILITIES
   ============================================================ */

/**
 * Throttle a function to fire at most once per animation frame.
 * @param {Function} fn
 * @returns {Function}
 */
function rafThrottle(fn) {
  let scheduled = false;
  return function (...args) {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => {
        fn.apply(this, args);
        scheduled = false;
      });
    }
  };
}

/**
 * Clamp a value between min and max.
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/* ============================================================
   SCROLL PROGRESS BAR
   Updates a thin bar at the very top of the viewport.
   ============================================================ */
(function initProgressBar() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;

  function update() {
    const scrollY  = window.scrollY;
    const docH     = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docH > 0 ? (scrollY / docH) * 100 : 0;
    bar.style.width = clamp(progress, 0, 100) + '%';
  }

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
  update(); // Run once on load
})();

/* ============================================================
   NAVBAR — transparent → frosted on scroll
   ============================================================ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const THRESHOLD = 60; // px before styles change

  function update() {
    if (window.scrollY > THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
  update();
})();

/* ============================================================
   MOBILE MENU TOGGLE
   ============================================================ */
(function initMobileMenu() {
  const btn    = document.getElementById('nav-hamburger');
  const menu   = document.getElementById('nav-mobile');
  if (!btn || !menu) return;

  function toggle() {
    const isOpen = menu.classList.toggle('open');
    btn.classList.toggle('active', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-hidden',  String(!isOpen));
    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  btn.addEventListener('click', toggle);

  // Close menu when a link inside it is clicked
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  });
})();

/* ============================================================
   SMOOTH ANCHOR SCROLLING
   Offsets scroll by nav height so content isn't hidden.
   ============================================================ */
(function initSmoothScroll() {
  const NAV_HEIGHT = 52; // matches --nav-h CSS variable

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return; // Skip bare '#'

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   INTERSECTION OBSERVER — SCROLL REVEAL
   Adds .in-view class to animate elements as they enter viewport.
   ============================================================ */
(function initScrollReveal() {
  const selectors = [
    '.reveal-up',
    '.reveal-left',
    '.reveal-right',
    '.reveal-scale',
  ];

  const elements = document.querySelectorAll(selectors.join(', '));
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          // Once revealed, stop observing to save resources
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,      // 12% visible triggers animation
      rootMargin: '0px 0px -40px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ============================================================
   HERO PHONE PARALLAX
   Phone moves subtly as user scrolls — adds depth.
   ============================================================ */
(function initHeroParallax() {
  const phone = document.getElementById('hero-phone');
  if (!phone) return;

  function update() {
    const scrollY = window.scrollY;
    // Translate phone up slightly as user scrolls
    const translateY = scrollY * 0.25;
    // Scale down slightly as it scrolls away
    const scale = 1 - clamp(scrollY * 0.0003, 0, 0.12);
    // Fade out as user scrolls past hero
    const opacity = 1 - clamp(scrollY * 0.003, 0, 1);

    phone.style.transform = `translateY(${-translateY}px) scale(${scale})`;
    phone.style.opacity    = opacity;
  }

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
})();

/* ============================================================
   FEATURE SECTION PARALLAX
   Feature phone illustrations shift vertically on scroll.
   ============================================================ */
(function initFeatureParallax() {
  const phoneContainers = document.querySelectorAll('.feature-phone-container');
  if (!phoneContainers.length) return;

  function update() {
    phoneContainers.forEach(container => {
      const rect   = container.getBoundingClientRect();
      const viewH  = window.innerHeight;
      // How far from center of viewport (range roughly -1 to 1)
      const ratio  = (rect.top + rect.height / 2 - viewH / 2) / viewH;
      const shift  = ratio * 30; // max 30px parallax
      container.style.transform = `translateY(${shift}px)`;
    });
  }

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
  update();
})();

/* ============================================================
   IMAGE SCALE ON SCROLL (Feature glow intensity)
   Increases glow opacity as feature enters viewport center.
   ============================================================ */
(function initGlowParallax() {
  const glows = document.querySelectorAll('.feature-glow');
  if (!glows.length) return;

  function update() {
    glows.forEach(glow => {
      const rect  = glow.closest('.feature-block').getBoundingClientRect();
      const viewH = window.innerHeight;
      // Progress: 0 when entering, 1 when centered, 0 when leaving
      const progress = 1 - Math.abs((rect.top + rect.height / 2 - viewH / 2) / (viewH / 2));
      const opacity  = clamp(progress, 0.15, 0.6);
      glow.style.opacity = opacity;
    });
  }

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
  update();
})();

/* ============================================================
   SECTION SNAP INDICATOR
   Active section is highlighted in the URL hash (non-disrupting).
   ============================================================ */
(function initActiveSectionTracking() {
  const sections = document.querySelectorAll('section[id], article[id]');
  if (!sections.length) return;

  const navLinks = document.querySelectorAll('.nav-links a');
  const NAV_OFFSET = 80;

  function findActiveSection() {
    let active = null;
    sections.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top < NAV_OFFSET + 100) {
        active = section;
      }
    });
    return active;
  }

  function updateNavLinks(activeId) {
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${activeId}`) {
        link.style.opacity = '1';
        link.style.fontWeight = '500';
      } else {
        link.style.opacity = '';
        link.style.fontWeight = '';
      }
    });
  }

  function update() {
    const active = findActiveSection();
    if (active) updateNavLinks(active.id);
  }

  window.addEventListener('scroll', rafThrottle(update), { passive: true });
  update();
})();

/* ============================================================
   SPEC CARDS — COUNT-UP ANIMATION
   Numbers animate upward when spec section enters view.
   ============================================================ */
(function initSpecAnimation() {
  const specCards = document.querySelectorAll('.spec-card');
  if (!specCards.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Cascade stagger: each card gets a slight delay
          setTimeout(() => {
            entry.target.classList.add('in-view');
          }, i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  specCards.forEach(card => observer.observe(card));
})();

/* ============================================================
   HERO CTA — subtle pulsing ring on "Buy Now"
   Adds a gentle attention-drawing animation.
   ============================================================ */
(function initHeroCTAPulse() {
  const buyBtn = document.querySelector('.hero-ctas .btn-primary');
  if (!buyBtn) return;

  // Create a pulsing ring element
  const ring = document.createElement('span');
  ring.style.cssText = `
    position: absolute;
    inset: -4px;
    border-radius: 980px;
    border: 2px solid rgba(0,113,227,0.5);
    animation: ctaRingPulse 2.4s ease-out infinite;
    pointer-events: none;
  `;

  // Inject keyframes once
  if (!document.getElementById('cta-ring-style')) {
    const style = document.createElement('style');
    style.id = 'cta-ring-style';
    style.textContent = `
      @keyframes ctaRingPulse {
        0%   { transform: scale(1);   opacity: 0.8; }
        100% { transform: scale(1.5); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  buyBtn.style.position = 'relative';
  buyBtn.appendChild(ring);
})();

/* ============================================================
   SHOWCASE CARDS — 3D TILT ON HOVER
   Adds a subtle perspective tilt following the cursor.
   ============================================================ */
(function initCardTilt() {
  const cards = document.querySelectorAll('.showcase-card');
  if (!cards.length) return;

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      // Cursor position relative to card center (range -1 to 1)
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
      // Max rotation of 8°
      const rotY =  x * 8;
      const rotX = -y * 8;
      card.style.transform     = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04) translateY(-6px)`;
      card.style.boxShadow     = `${-x * 10}px ${-y * 10}px 40px rgba(0,0,0,0.15)`;
      card.style.transition    = 'transform 0.1s linear, box-shadow 0.1s linear';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.boxShadow  = '';
      card.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease-out';
    });
  });
})();

/* ============================================================
   GRADIENT BACKGROUND ANIMATION — Tagline strip
   Subtle colour shift in the dark tagline strip.
   ============================================================ */
(function initTaglineAnimation() {
  const strip = document.querySelector('.tagline-strip');
  if (!strip) return;

  let hue = 220;
  let dir  = 1;

  function tick() {
    hue += 0.08 * dir;
    if (hue >  235) dir = -1;
    if (hue <  210) dir =  1;
    // Very subtle blue tint shift
    strip.style.background = `hsl(${hue}, 15%, 11%)`;
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();

/* ============================================================
   PAGE LOAD ANIMATION
   Triggers the hero reveal elements with a slight delay
   after the DOM is fully loaded.
   ============================================================ */
window.addEventListener('DOMContentLoaded', () => {
  // Small delay so the first paint is clean before animations start
  setTimeout(() => {
    document.querySelectorAll('.hero .reveal-up, .hero .reveal-scale').forEach(el => {
      el.classList.add('in-view');
    });
  }, 200);
});

/* ============================================================
   RESIZE HANDLER
   Recalculates any layout-dependent values on resize.
   ============================================================ */
(function initResize() {
  function onResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 768) {
      const menu = document.getElementById('nav-mobile');
      const btn  = document.getElementById('nav-hamburger');
      if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        btn && btn.classList.remove('active');
        btn && btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    }
  }

  window.addEventListener('resize', rafThrottle(onResize));
})();
