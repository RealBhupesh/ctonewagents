(function () {
  const supportsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onReady(cb) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', cb);
    } else {
      cb();
    }
  }

  function iconFor(platform) {
    const p = (platform || '').toLowerCase();
    if (p.includes('github')) {
      return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.68c-2.78.6-3.37-1.17-3.37-1.17-.45-1.15-1.1-1.46-1.1-1.46-.9-.6.07-.59.07-.59 1 .07 1.53 1.04 1.53 1.04.9 1.53 2.37 1.08 2.95.83.09-.66.35-1.08.64-1.33-2.22-.25-4.55-1.11-4.55-4.95 0-1.09.39-1.98 1.03-2.68-.1-.26-.45-1.3.1-2.7 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.8c.85 0 1.7.12 2.49.34 1.9-1.29 2.74-1.02 2.74-1.02.56 1.4.21 2.44.1 2.7.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>';
    }
    if (p.includes('twitter') || p.includes('x.com')) {
      return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21.5l-7.5 8.57L22.5 22h-6.727l-5.27-6.4L4.5 22H1.244l8.06-9.206L1 2h6.838l4.76 5.568L18.244 2zm-2.355 18h2.031L8.2 4h-2.1l9.789 16z"/></svg>';
    }
    if (p.includes('linkedin')) {
      return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.5 8.5h4V23h-4V8.5zm7.5 0h3.84v1.98h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V23H16.5v-6.46c0-1.54-.03-3.53-2.15-3.53-2.15 0-2.48 1.67-2.48 3.41V23H8V8.5z"/></svg>';
    }
    return '<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"12\" r=\"10\" /></svg>';
  }

  function animateIn(sequence) {
    if (supportsReducedMotion) return;
    const motionLib = window.motion && typeof window.motion.animate === 'function' ? window.motion : null;

    sequence.forEach((el, i) => {
      if (!el) return;
      if (motionLib) {
        motionLib.animate(
          el,
          { opacity: [0, 1], transform: ['translateY(16px) scale(.98)', 'translateY(0) scale(1)'] },
          { duration: 0.56, easing: 'cubic-bezier(.22,.61,.36,1)', delay: i * 0.08, fill: 'both' }
        );
      } else if (typeof el.animate === 'function') {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(16px) scale(.98)' },
            { opacity: 1, transform: 'translateY(0) scale(1)' }
          ],
          { duration: 560, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both', delay: i * 80 }
        );
      }
    });
  }

  function hydrateHero(data) {
    const badge = document.querySelector('.hero .badge');
    const heading = document.querySelector('.hero h1');
    const blurb = document.querySelector('.hero p');
    const actions = document.querySelector('.hero .hero__actions');
    const avatarWrap = document.getElementById('hero-avatar');
    const socialsWrap = document.getElementById('social-badges');

    if (badge && data.label) badge.textContent = data.label;
    if (heading && data.headline) heading.innerHTML = data.headline;
    if (blurb && data.bio) blurb.textContent = data.bio;

    if (actions && Array.isArray(data.ctas)) {
      actions.innerHTML = '';
      data.ctas.slice(0, 2).forEach((btn) => {
        const a = document.createElement('a');
        a.href = btn.href || '#';
        a.className = btn.variant === 'primary' ? 'primary' : 'ghost';
        a.textContent = btn.label || '';
        a.setAttribute('role', 'button');
        actions.appendChild(a);
      });
    }

    if (avatarWrap && data.avatar) {
      const img = document.createElement('img');
      img.src = data.avatar;
      img.alt = data.name ? `${data.name} avatar` : 'Profile avatar';
      img.width = 56;
      img.height = 56;
      avatarWrap.innerHTML = '';
      avatarWrap.appendChild(img);
    }

    if (socialsWrap && Array.isArray(data.socials)) {
      socialsWrap.innerHTML = '';
      data.socials.forEach((s) => {
        const a = document.createElement('a');
        a.href = s.url || '#';
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.innerHTML = `${iconFor(s.platform)}<span>${s.platform}</span>`;
        socialsWrap.appendChild(a);
      });
    }

    animateIn([
      badge,
      heading,
      blurb,
      actions,
      avatarWrap,
      socialsWrap
    ]);
  }

  function init() {
    fetch('assets/data/personal.json')
      .then((r) => r.json())
      .then((data) => hydrateHero(data))
      .catch(() => {
        // No data? Animate existing elements only
        const badge = document.querySelector('.hero .badge');
        const heading = document.querySelector('.hero h1');
        const blurb = document.querySelector('.hero p');
        const actions = document.querySelector('.hero .hero__actions');
        animateIn([badge, heading, blurb, actions]);
      });
  }

  onReady(init);
})();
