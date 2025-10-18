export type SocialLink = { label: string; href: string };

export interface PersonalProfile {
  name: string;
  tagline: string;
  location?: string;
  avatar: string;
  bio: string;
  skills: string[];
  links: SocialLink[];
}

export const personal: PersonalProfile = {
  name: "Bhupesh",
  tagline: "Full‑stack Developer • UI Engineer • Problem Solver",
  location: "India",
  avatar: "/public/avatar.svg",
  bio:
    "I’m a product‑minded engineer who loves building fast, accessible web apps with a focus on DX and maintainable systems. I enjoy working across the stack, from component libraries and design systems to APIs and data layers.",
  skills: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "GraphQL",
    "PostgreSQL",
    "Tailwind CSS",
    "Testing Library",
  ],
  links: [
    { label: "GitHub", href: "https://github.com/placeholder-bhupesh" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/placeholder-bhupesh" },
    { label: "Email", href: "mailto:hello@example.com" },
  ],
};
