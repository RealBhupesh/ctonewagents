import Link from 'next/link';

type SocialLink = {
  href: string;
  label: string;
};

const defaultSocial: SocialLink[] = [
  { href: 'https://twitter.com', label: 'Twitter' },
  { href: 'https://github.com', label: 'GitHub' },
  { href: 'mailto:hello@binix.studio', label: 'Email' },
];

export default function Footer({ social = defaultSocial }: { social?: SocialLink[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="container-wrap my-10 grid gap-3 border-t border-border/60 pt-8 text-sm text-muted">
      <div className="flex items-center justify-between gap-3">
        <div className="text-lg font-extrabold tracking-wider text-foreground">
          binix<span className="text-accent">.</span>
        </div>
        <div className="flex items-center gap-4">
          {social.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="hover:text-foreground focus-visible:text-foreground">
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-4" aria-label="Footer">
          <Link href="#home" className="hover:text-foreground">Back to top</Link>
          <Link href="#services" className="hover:text-foreground">Capabilities</Link>
          <Link href="#contact" className="hover:text-foreground">Engage</Link>
        </nav>
        <span>© {year} Binix Studio. All rights reserved.</span>
      </div>
    </footer>
  );
}
