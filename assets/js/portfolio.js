import { personal } from './personal-data.js';
import { projects } from './projects-data.js';
import { createBadge, createButton } from './ui.js';

function onReady(cb) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cb);
  } else {
    cb();
  }
}

onReady(() => {
  renderAbout();
  renderProjects();
});

function renderAbout() {
  const titleEl = document.getElementById('about-title');
  if (titleEl) {
    titleEl.textContent = `Hi, I\u2019m ${personal.name}\u2009—\u2009${personal.tagline}`;
  }

  const about = document.getElementById('about-content');
  if (!about) return;

  // left column: bio + skills
  const left = document.createElement('div');
  const bio = document.createElement('p');
  bio.textContent = personal.bio;
  left.appendChild(bio);

  const skillWrap = document.createElement('div');
  skillWrap.className = 'tech__grid';
  personal.skills.forEach((s) => {
    const b = document.createElement('span');
    b.textContent = s;
    skillWrap.appendChild(b);
  });
  left.appendChild(skillWrap);

  // right column: avatar + links
  const right = document.createElement('div');

  const avatar = document.createElement('img');
  avatar.src = personal.avatar;
  avatar.alt = `${personal.name} avatar`;
  avatar.width = 160;
  avatar.height = 160;
  avatar.style.borderRadius = '999px';
  avatar.style.border = '1px solid rgba(255,255,255,0.12)';
  avatar.style.background = 'rgba(14,21,47,0.6)';
  avatar.style.padding = '6px';
  avatar.style.marginBottom = '12px';
  right.appendChild(avatar);

  const links = document.createElement('ul');
  links.className = 'contact__channels';
  personal.links.forEach((l) => {
    const li = document.createElement('li');
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = l.label;
    const a = document.createElement('a');
    a.href = l.href;
    a.textContent = l.href.replace(/^mailto:/, '');
    a.target = l.href.startsWith('http') ? '_blank' : '_self';
    a.rel = 'noreferrer noopener';
    li.appendChild(label);
    li.appendChild(a);
    links.appendChild(li);
  });
  right.appendChild(links);

  about.appendChild(left);
  about.appendChild(right);
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  projects.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'solution-card';
    card.id = p.slug;

    if (p.image) {
      const img = document.createElement('img');
      img.src = p.image;
      img.alt = `${p.title} preview image`;
      img.style.width = '100%';
      img.style.borderRadius = '12px';
      img.style.marginBottom = '12px';
      img.loading = 'lazy';
      card.appendChild(img);
    }

    const h3 = document.createElement('h3');
    h3.textContent = p.title;
    card.appendChild(h3);

    const summary = document.createElement('p');
    summary.textContent = p.summary;
    card.appendChild(summary);

    if (p.tags?.length) {
      const tags = document.createElement('div');
      tags.className = 'tags';
      p.tags.forEach((t) => tags.appendChild(createBadge(t)));
      card.appendChild(tags);
    }

    const actions = document.createElement('div');
    actions.className = 'hero__actions';
    if (p.links?.live) {
      actions.appendChild(createButton({ label: 'Live', href: p.links.live, variant: 'primary' }));
    }
    if (p.links?.repo) {
      actions.appendChild(createButton({ label: 'Repo', href: p.links.repo, variant: 'ghost' }));
    }
    if (actions.childElementCount) {
      card.appendChild(actions);
    }

    grid.appendChild(card);
  });
}
