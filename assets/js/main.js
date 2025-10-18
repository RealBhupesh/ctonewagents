// Main entry: lightweight module with dynamic imports for heavier features
const nav = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelectorAll('.site-nav a');
const yearEl = document.getElementById('year');
const contactForm = document.querySelector('.contact__form');
const formNote = document.querySelector('.form-note');
const skipLink = document.querySelector('.skip-link');
const mainContent = document.getElementById('main-content');

const prefersReducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = !!prefersReducedMotionMQ?.matches;

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

function init() {
  setupMenu();
  setupContactForm();
  setupSkipLink();
  markRevealTargets();

  // Dynamically import carousel if present
  if (document.querySelector('.carousel__viewport')) {
    import('./carousel.js').then(({ setupCarousel }) => {
      setupCarousel({ reducedMotion });
    }).catch(() => {});
  }

  // Defer reveal animations to idle to improve LCP; skip if reduced motion
  const startReveal = () => {
    if (reducedMotion) {
      // If reduced motion, just reveal immediately without importing module
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed'));
      return;
    }
    import('./reveal.js').then(({ setupScrollAnimations }) => {
      setupScrollAnimations({ reducedMotion });
    }).catch(() => {});
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(startReveal, { timeout: 1500 });
  } else {
    setTimeout(startReveal, 0);
  }
}

function setupSkipLink() {
  if (!skipLink || !mainContent) return;
  skipLink.addEventListener('click', (e) => {
    e.preventDefault();
    // Ensure main is programmatically focusable and focused
    if (!mainContent.hasAttribute('tabindex')) {
      mainContent.setAttribute('tabindex', '-1');
    }
    mainContent.focus({ preventScroll: true });
    mainContent.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}

function setupMenu() {
  if (!menuToggle || !nav) return;

  const closeMenu = () => nav.classList.remove('open');
  const mediaQuery = window.matchMedia('(max-width: 960px)');

  const syncState = () => {
    const isOpen = nav.classList.contains('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    nav.setAttribute('data-visible', String(isOpen));

    const shouldHide = mediaQuery.matches ? !isOpen : false;
    nav.setAttribute('aria-hidden', String(shouldHide));

    if (!mediaQuery.matches) {
      nav.classList.remove('open');
    }
  };

  menuToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    syncState();
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
      syncState();
    });
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    const isToggle = target === menuToggle || menuToggle.contains(target);
    const isNav = target === nav || nav.contains(target);

    if (!isToggle && !isNav) {
      closeMenu();
      syncState();
    }
  });

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', syncState);
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(syncState);
  }

  syncState();
}

function setupContactForm() {
  if (!contactForm) return;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    contactForm.classList.add('form--submitted');
    contactForm.setAttribute('aria-busy', 'true');

    if (formNote) {
      formNote.textContent = 'Thank you! We will be in touch shortly.';
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Message Sent ✓';
    }

    // Simulate async complete, then mark not busy for screen readers
    setTimeout(() => {
      contactForm.setAttribute('aria-busy', 'false');
    }, 300);
  });
}

function markRevealTargets() {
  const revealTargets = [
    '.service-card',
    '.solution-card',
    '.case-card',
    '.process__node',
    '.insight-card',
    '.tech__grid span',
    '.testimonial-card',
    '.contact__form',
  ];

  revealTargets.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.dataset.reveal = '';
    });
  });
}
