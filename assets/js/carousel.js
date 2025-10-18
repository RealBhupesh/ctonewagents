export function setupCarousel({ reducedMotion = false } = {}) {
  const carouselViewport = document.querySelector('.carousel__viewport');
  const prevBtn = document.querySelector('.carousel__nav--prev');
  const nextBtn = document.querySelector('.carousel__nav--next');

  if (!carouselViewport || !prevBtn || !nextBtn) return;

  const cardWidth = () => carouselViewport.querySelector('.case-card')?.offsetWidth || 320;
  const behavior = reducedMotion ? 'auto' : 'smooth';

  prevBtn.addEventListener('click', () => {
    carouselViewport.scrollBy({ left: -cardWidth() - 24, behavior });
  });

  nextBtn.addEventListener('click', () => {
    carouselViewport.scrollBy({ left: cardWidth() + 24, behavior });
  });
}
