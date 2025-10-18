export interface ProjectLink {
  live?: string;
  repo?: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  image: string;
  tags: string[];
  links: ProjectLink;
}

export const projects: Project[] = [
  {
    slug: "design-system-kit",
    title: "Design System Kit",
    summary:
      "Composable UI primitives and tokens powering consistent, accessible interfaces across products.",
    image: "/public/project-1.svg",
    tags: ["TypeScript", "React", "Storybook"],
    links: {
      repo: "https://github.com/example/design-system-kit",
    },
  },
  {
    slug: "nextjs-insights",
    title: "Next.js Insights",
    summary:
      "Analytics-aware Next.js starter with performance budgets, route-level metrics, and DX tooling.",
    image: "/public/project-2.svg",
    tags: ["Next.js", "Vercel", "Analytics"],
    links: {
      live: "https://example.com/nextjs-insights",
      repo: "https://github.com/example/nextjs-insights",
    },
  },
  {
    slug: "taskforge",
    title: "TaskForge",
    summary:
      "Full-stack task manager with optimistic updates, role-based access, and offline sync.",
    image: "/public/project-3.svg",
    tags: ["Node.js", "PostgreSQL", "Prisma"],
    links: {
      live: "https://example.com/taskforge",
      repo: "https://github.com/example/taskforge",
    },
  },
  {
    slug: "ai-notes",
    title: "AI Notes",
    summary:
      "Lightweight notes app with semantic search and AI-assisted tagging.",
    image: "/public/project-4.svg",
    tags: ["AI", "Vector Search", "UX"],
    links: {
      repo: "https://github.com/example/ai-notes",
    },
  },
];
