const nav = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelectorAll('.site-nav a');
const yearEl = document.getElementById('year');
const carouselViewport = document.querySelector('.carousel__viewport');
const prevBtn = document.querySelector('.carousel__nav--prev');
const nextBtn = document.querySelector('.carousel__nav--next');
const contactForm = document.querySelector('.contact__form');
const formNote = document.querySelector('.form-note');

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

actionable(() => {
  setupMenu();
  setupCarousel();
  setupScrollAnimations();
  setupContactForm();
});

function actionable(cb) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cb);
  } else {
    cb();
  }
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

function setupCarousel() {
  if (!carouselViewport || !prevBtn || !nextBtn) return;

  const cardWidth = () => carouselViewport.querySelector('.case-card')?.offsetWidth || 320;

  prevBtn.addEventListener('click', () => {
    carouselViewport.scrollBy({ left: -cardWidth() - 24, behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    carouselViewport.scrollBy({ left: cardWidth() + 24, behavior: 'smooth' });
  });
}

function setupScrollAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const revealables = document.querySelectorAll('[data-reveal]');

  revealables.forEach((element, index) => {
    element.style.setProperty('--reveal-delay', `${index * 60}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) {
          target.classList.add('revealed');
          observer.unobserve(target);
        }
      });
    },
    {
      threshold: 0.16,
    }
  );

  revealables.forEach((element) => observer.observe(element));
}

function setupContactForm() {
  if (!contactForm) return;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    contactForm.classList.add('form--submitted');

    if (formNote) {
      formNote.textContent = 'Thank you! We will be in touch shortly.';
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Message Sent ✓';
    }
  });
}

// mark elements for reveal
const revealTargets = [
  '.service-card',
  '.solution-card',
  '.case-card',
  '.process__node',
  '.insight-card',
  '.tech__grid span',
  '.testimonial-card',
  '.contact__form'
];

revealTargets.forEach((selector) => {
  document.querySelectorAll(selector).forEach((element) => {
    element.dataset.reveal = '';
  });
});
