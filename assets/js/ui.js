export function createBadge(text) {
  const span = document.createElement('span');
  span.className = 'badge';
  span.textContent = text;
  return span;
}

export function createButton({ label, href = '#', variant = 'primary' }) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  a.className = variant === 'ghost' ? 'ghost' : 'primary';
  return a;
}

export function createSectionHeader({ eyebrow, title }) {
  const header = document.createElement('div');
  header.className = 'section__header';

  if (eyebrow) {
    const e = document.createElement('span');
    e.className = 'eyebrow';
    e.textContent = eyebrow;
    header.appendChild(e);
  }

  const h2 = document.createElement('h2');
  h2.textContent = title;
  header.appendChild(h2);

  return header;
}
