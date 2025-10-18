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
  renderAbout();
  renderSkillsExperience();
  markRevealTargets();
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

function renderAbout() {
  const data = window.profileData && window.profileData.about;
  if (!data) return;

  const nameEl = document.getElementById('about-name');
  const avatarEl = document.getElementById('about-avatar');
  const metaEl = document.getElementById('about-title-location');
  const bioEl = document.getElementById('about-bio');
  const linksEl = document.getElementById('about-links');

  if (nameEl && data.name) {
    nameEl.textContent = data.name;
  }

  if (avatarEl) {
    if (data.avatar) avatarEl.src = data.avatar;
    const altName = data.name || 'profile';
    avatarEl.alt = `Portrait of ${altName}`;
  }

  if (metaEl) {
    const title = data.title ? data.title : '';
    const location = data.location ? data.location : '';
    metaEl.textContent = [title, location].filter(Boolean).join(' — ');
  }

  if (bioEl && Array.isArray(data.bio)) {
    bioEl.innerHTML = '';
    data.bio.forEach((paragraph) => {
      const p = document.createElement('p');
      p.textContent = paragraph;
      bioEl.appendChild(p);
    });
  }

  if (linksEl && Array.isArray(data.links)) {
    linksEl.innerHTML = '';
    data.links.forEach((link) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = link.href;
      a.textContent = link.label;
      a.rel = 'noopener noreferrer';
      if (/^https?:/i.test(link.href)) a.target = '_blank';
      li.appendChild(a);
      linksEl.appendChild(li);
    });
  }
}

function renderSkillsExperience() {
  const profile = window.profileData || {};

  const skillsEl = document.getElementById('skills-categories');
  if (skillsEl && Array.isArray(profile.skills)) {
    skillsEl.innerHTML = '';
    profile.skills.forEach((group) => {
      const section = document.createElement('section');
      section.className = 'skill-category';

      const title = document.createElement('h4');
      title.className = 'skill-category__title';
      title.textContent = group.category || 'Skills';

      const badges = document.createElement('div');
      badges.className = 'skill-badges';

      (group.items || []).forEach((item) => {
        const span = document.createElement('span');
        span.className = 'skill-badge';
        span.textContent = item;
        badges.appendChild(span);
      });

      section.appendChild(title);
      section.appendChild(badges);
      skillsEl.appendChild(section);
    });
  }

  const expEl = document.getElementById('experience-timeline');
  if (expEl && Array.isArray(profile.experience)) {
    expEl.innerHTML = '';
    profile.experience.forEach((exp) => {
      const li = document.createElement('li');
      li.className = 'timeline__item';

      const heading = document.createElement('h4');
      heading.className = 'timeline__role';
      const company = exp.company ? ` @ ${exp.company}` : '';
      heading.textContent = `${exp.role || ''}${company}`.trim();

      const meta = document.createElement('div');
      meta.className = 'timeline__meta';
      const time = document.createElement('time');
      const start = exp.start || '';
      const end = exp.end || 'Present';
      time.setAttribute('datetime', `${start}-${end}`);
      time.textContent = `${start} — ${end}`;
      meta.appendChild(time);

      li.appendChild(heading);
      li.appendChild(meta);

      if (exp.summary) {
        const p = document.createElement('p');
        p.className = 'timeline__summary';
        p.textContent = exp.summary;
        li.appendChild(p);
      }

      expEl.appendChild(li);
    });
  }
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
    '.skill-badge',
    '.timeline__item'
  ];

  revealTargets.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.dataset.reveal = '';
    });
  });
}
