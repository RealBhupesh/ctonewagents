export function setupScrollAnimations({ reducedMotion = false } = {}) {
  const revealables = document.querySelectorAll('[data-reveal]');

  if (reducedMotion) {
    revealables.forEach((el) => el.classList.add('revealed'));
    return;
  }

  if (!('IntersectionObserver' in window)) return;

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
