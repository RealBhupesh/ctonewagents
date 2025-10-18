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

  const statusEl = document.getElementById('form-status');
  const submitButton = contactForm.querySelector('button[type="submit"]');

  const z = window.z;
  const schema = z
    ? z.object({
        name: z.string().min(2, 'Please enter your full name.'),
        email: z
          .string()
          .email('Please enter a valid email address.'),
        topic: z.enum([
          'Product Acceleration',
          'Automation & Data',
          'Experience Design',
          'Innovation Residency',
        ], {
          invalid_type_error: 'Please select a project focus.',
          required_error: 'Please select a project focus.',
        }),
        message: z.string().min(10, 'Please provide a bit more detail (at least 10 characters).'),
        website: z.string().max(0).optional().or(z.literal('')),
      })
    : null;

  const setFieldError = (field, message) => {
    const input = contactForm.querySelector(`[name="${field}"]`);
    const errorEl = document.getElementById(`${field}-error`);
    if (input) {
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = message;
      } else {
        input.removeAttribute('aria-invalid');
        if (errorEl) errorEl.textContent = '';
      }
    }
  };

  const clearAllErrors = () => {
    ['name', 'email', 'topic', 'message'].forEach((f) => setFieldError(f, ''));
  };

  const serializeForm = (form) => {
    const data = Object.fromEntries(new FormData(form).entries());
    return {
      name: (data.name || '').trim(),
      email: (data.email || '').trim(),
      topic: (data.topic || '').trim(),
      message: (data.message || '').trim(),
      website: (data.website || '').trim(), // honeypot
    };
  };

  const showStatus = (msg, type) => {
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.dataset.type = type || '';
  };

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAllErrors();

    const payload = serializeForm(contactForm);

    // Client-side validation
    if (schema) {
      const result = schema.safeParse(payload);
      if (!result.success) {
        const fieldErrors = result.error.formErrors.fieldErrors || {};
        Object.keys(fieldErrors).forEach((k) => {
          const message = fieldErrors[k] && fieldErrors[k][0] ? fieldErrors[k][0] : 'Invalid value.';
          setFieldError(k, message);
        });
        showStatus('Please fix the highlighted fields and try again.', 'error');
        return;
      }
    } else {
      // Fallback minimal validation if Zod not available
      let bad = false;
      if (!payload.name || payload.name.length < 2) {
        setFieldError('name', 'Please enter your full name.');
        bad = true;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
        setFieldError('email', 'Please enter a valid email address.');
        bad = true;
      }
      if (!payload.topic) {
        setFieldError('topic', 'Please select a project focus.');
        bad = true;
      }
      if (!payload.message || payload.message.length < 10) {
        setFieldError('message', 'Please provide a bit more detail (at least 10 characters).');
        bad = true;
      }
      if (bad) {
        showStatus('Please fix the highlighted fields and try again.', 'error');
        return;
      }
    }

    // Honeypot check: silently "succeed" to mislead bots
    if (payload.website) {
      showStatus('Thank you! We will be in touch shortly.', 'success');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Message Sent ✓';
      }
      contactForm.reset();
      return;
    }

    // Submit to API
    showStatus('Sending…', 'loading');
    contactForm.setAttribute('aria-busy', 'true');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          topic: payload.topic,
          message: payload.message,
          website: payload.website,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data && data.success) {
        showStatus(data.message || 'Thank you! We will be in touch shortly.', 'success');
        if (formNote) {
          formNote.textContent = 'Thank you! We will be in touch shortly.';
        }
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = 'Message Sent ✓';
        }
        contactForm.reset();
      } else {
        // Handle errors
        if (res.status === 429) {
          showStatus(data.message || 'Too many submissions. Please try again later.', 'error');
        } else if (data && data.errors) {
          Object.keys(data.errors).forEach((k) => setFieldError(k, data.errors[k]));
          showStatus(data.message || 'Please fix the highlighted fields and try again.', 'error');
        } else {
          showStatus(data.message || 'Something went wrong. Please try again later.', 'error');
        }
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = 'Send Message';
        }
      }
    } catch (err) {
      showStatus('Network error. Please try again later.', 'error');
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Send Message';
      }
    } finally {
      contactForm.removeAttribute('aria-busy');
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
