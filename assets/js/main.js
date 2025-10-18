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
  setupProjectsShowcase();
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

function setupProjectsShowcase() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const projects = [
    {
      title: 'NovaBank Mobile Redesign',
      description: 'Modernizing fintech UX with performance-first web app patterns and realtime analytics.',
      image: 'assets/img/project-1.svg',
      tech: ['Next.js', 'TypeScript', 'GraphQL'],
      links: { live: '#', code: '#' }
    },
    {
      title: 'HealthSync Portal',
      description: 'Patient-first portal with secure messaging, triage automation, and accessibility baked in.',
      image: 'assets/img/project-2.svg',
      tech: ['React', 'Node.js', 'Design System'],
      links: { live: '#', code: '#' }
    },
    {
      title: 'Synth Retail Commerce',
      description: 'Headless commerce experience with personalization and experimentation at scale.',
      image: 'assets/img/project-3.svg',
      tech: ['Next.js', 'Edge Runtime', 'A/B Testing'],
      links: { live: '#', code: '#' }
    },
    {
      title: 'Insight Reactor Dashboards',
      description: 'Observability suite with adaptive charts and anomaly detection for platform teams.',
      image: 'assets/img/project-4.svg',
      tech: ['D3.js', 'Python', 'FastAPI'],
      links: { live: '#', code: '#' }
    },
    {
      title: 'AR Product Explorer',
      description: 'Immersive 3D product storytelling with progressive enhancement for mobile web.',
      image: 'assets/img/project-5.svg',
      tech: ['Three.js', 'WebGL', 'Vite'],
      links: { live: '#', code: '#' }
    },
    {
      title: 'Automation Copilot',
      description: 'AI-assisted workflows for operations with explainability and human-in-the-loop review.',
      image: 'assets/img/project-6.svg',
      tech: ['Python', 'TensorFlow', 'AWS'],
      links: { live: '#', code: '#' }
    }
  ];

  const toBadge = (name) => `<span class="tech-badge" role="listitem" aria-label="${name}">${name}</span>`;

  const toCard = (p, i) => `
    <article class="project-card tilt" role="listitem" aria-labelledby="project-${i}-title" data-reveal>
      <div class="project-media">
        <img src="${p.image}" alt="Screenshot of ${p.title}" loading="lazy" decoding="async" width="1200" height="800" />
        <div class="project-glare" aria-hidden="true"></div>
      </div>
      <div class="project-content">
        <h3 id="project-${i}-title" class="project-title">${p.title}</h3>
        <p class="project-summary">${p.description}</p>
        <div class="tech-badges" role="list" aria-label="Technologies used">${p.tech.map(toBadge).join('')}</div>
        <div class="project-actions">
          <a class="button button--primary" href="${p.links.live}" target="_blank" rel="noopener noreferrer" aria-label="Open live project: ${p.title}">
            <span class="icon" aria-hidden="true">↗</span>
            <span>Live</span>
          </a>
          <a class="button button--ghost" href="${p.links.code}" target="_blank" rel="noopener noreferrer" aria-label="Open source code on GitHub: ${p.title}">
            <svg class="icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38C13.71 14.53 16 11.54 16 8c0-4.42-3.58-8-8-8z"/></svg>
            <span>Code</span>
          </a>
        </div>
      </div>
    </article>
  `;

  grid.innerHTML = projects.map(toCard).join('');

  setupTilt(grid.querySelectorAll('.tilt'));
}

function setupTilt(nodes) {
  const mediaQueryReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (mediaQueryReduce.matches || !supportsHover) return;

  const cards = nodes || document.querySelectorAll('.tilt');

  cards.forEach((card) => {
    let raf = 0;
    const glare = card.querySelector('.project-glare');

    const onMove = (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      const rotateX = (0.5 - y) * 10;
      const rotateY = (x - 0.5) * 12;

      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
        if (glare) {
          glare.style.background = `radial-gradient(220px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.18), transparent 42%)`;
        }
      });
    };

    const reset = () => {
      card.style.transform = '';
      if (glare) glare.style.background = 'none';
    };

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', reset);
    card.addEventListener('blur', reset, true);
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
  '.project-card',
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
