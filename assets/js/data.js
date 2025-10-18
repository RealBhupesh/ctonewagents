// Data-driven config for About, Skills, and Experience sections
// Update this file to customize content without touching markup/JS logic.

window.profileData = {
  about: {
    name: 'Alex Jordan',
    title: 'Principal Engineer & Experience Architect',
    location: 'New York, USA',
    avatar: 'assets/img/avatar.svg',
    bio: [
      'I design and build human-centered digital products that perform at scale. With a background spanning design systems, platform engineering, and growth experimentation, I help teams ship faster with confidence.',
      'My focus is on crafting resilient architectures, elegant interfaces, and measurable experiences. I love turning ambiguity into momentum through strategy, prototyping, and iterative delivery.'
    ],
    links: [
      { label: 'Email', href: 'mailto:alex@binix.studio' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com' },
      { label: 'GitHub', href: 'https://github.com' }
    ]
  },
  skills: [
    {
      category: 'Languages',
      items: ['TypeScript', 'JavaScript', 'Python', 'SQL']
    },
    {
      category: 'Frameworks',
      items: ['React', 'Next.js', 'Node.js', 'Express']
    },
    {
      category: 'Cloud & DevOps',
      items: ['AWS', 'Docker', 'Kubernetes', 'CI/CD']
    },
    {
      category: 'Data & AI',
      items: ['TensorFlow', 'LangChain', 'Pinecone', 'Airflow']
    },
    {
      category: 'Practices',
      items: ['Design Systems', 'Accessibility', 'Experimentation', 'TDD']
    }
  ],
  experience: [
    {
      company: 'Binix Studio',
      role: 'Principal Engineer',
      start: '2022',
      end: 'Present',
      summary: 'Leading cross-functional teams to design and ship intelligent, measurable experiences for enterprise partners.'
    },
    {
      company: 'NovaBank',
      role: 'Lead Frontend Architect (Consulting)',
      start: '2020',
      end: '2022',
      summary: 'Drove global design system adoption and performance optimization across 12 markets.'
    },
    {
      company: 'Synth Retail Labs',
      role: 'Senior Full-Stack Engineer',
      start: '2017',
      end: '2020',
      summary: 'Built scalable headless commerce experiences with personalization and experimentation.'
    }
  ]
};
