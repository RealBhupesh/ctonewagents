import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <section id="home" className="section">
        <div className="grid gap-8 md:grid-cols-2 items-center">
          <div>
            <span className="section-eyebrow">Next-gen IT Studio</span>
            <h1 className="mt-3 text-4xl md:text-6xl font-extrabold tracking-tight">
              Designing intelligent experiences for ambitious brands.
            </h1>
            <p className="mt-4 text-base text-muted max-w-prose">
              Binix blends creativity, strategy, and engineering to build human-centered digital ecosystems that perform at scale and evolve faster than the market.
            </p>
            <div className="mt-6 flex gap-3">
              <Link href="#case-studies" className="btn-primary">View Impact</Link>
              <Link href="#contact" className="btn-ghost">Schedule a Discovery Call</Link>
            </div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card p-6 min-h-64" aria-hidden>
            <div className="h-48 rounded-lg bg-gradient-to-tr from-accent/30 to-accent2/20" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="h-20 rounded-lg border border-border/60 bg-bg/60" />
              <div className="h-20 rounded-lg border border-border/60 bg-bg/60" />
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="section">
        <header className="mb-8 max-w-2xl">
          <span className="section-eyebrow">Services</span>
          <h2 className="section-title mt-2">End-to-end capabilities engineered for exponential growth.</h2>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: 'Digital Product Acceleration', icon: '⚡️' },
            { title: 'Intelligent Automation', icon: '🧠' },
            { title: 'Immersive Web Experiences', icon: '🌐' },
            { title: 'Resilience & Scale', icon: '🔒' },
          ].map((s) => (
            <article key={s.title} className="rounded-xl border border-border/60 bg-card p-5 shadow-brand transition-transform hover:-translate-y-1">
              <div className="text-lg">{s.icon}</div>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted">
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Cum assumenda eligendi porro similique.
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="solutions" className="section">
        <header className="mb-8 max-w-2xl">
          <span className="section-eyebrow">Innovation Programs</span>
          <h2 className="section-title mt-2">Modular solutions that evolve alongside your business momentum.</h2>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="rounded-xl border border-border/60 bg-card p-6 transition-transform hover:-translate-y-1">
              <h3 className="font-semibold">Solution {n}</h3>
              <p className="mt-2 text-sm text-muted">Short description of the program value.</p>
            </div>
          ))}
        </div>
      </section>

      <section id="case-studies" className="section">
        <header className="mb-8 max-w-2xl">
          <span className="section-eyebrow">Case Studies</span>
          <h2 className="section-title mt-2">Designing bold futures with progressive partners.</h2>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <article key={n} className="rounded-xl border border-border/60 bg-card p-6">
              <span className="text-xs tracking-widest text-muted">Industry</span>
              <h3 className="mt-2 font-semibold">Impact headline {n}</h3>
              <p className="mt-2 text-sm text-muted">Concise outcome-focused description for the case.</p>
            </article>
          ))}
        </div>
      </section>

      <section id="process" className="section">
        <header className="mb-8 max-w-2xl">
          <span className="section-eyebrow">Signature Process</span>
          <h2 className="section-title mt-2">A circular, insight-driven operating system for transformation.</h2>
        </header>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['Discover', 'Design', 'Build', 'Evolve'].map((step, i) => (
            <li key={step} className="rounded-xl border border-border/60 bg-card p-6">
              <span className="text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 font-semibold">{step}</h3>
              <p className="mt-2 text-sm text-muted">Brief explanation of this stage.</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="contact" className="section">
        <header className="mb-8 max-w-2xl">
          <span className="section-eyebrow">Contact</span>
          <h2 className="section-title mt-2">Let’s architect the next wave of your digital evolution.</h2>
        </header>
        <form className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm font-medium">Full Name</span>
            <input className="rounded-md border border-border/60 bg-bg px-3 py-2" placeholder="Alex Jordan" required />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-medium">Email</span>
            <input type="email" className="rounded-md border border-border/60 bg-bg px-3 py-2" placeholder="you@company.com" required />
          </label>
          <label className="grid gap-1 sm:col-span-2">
            <span className="text-sm font-medium">Opportunity Details</span>
            <textarea rows={4} className="rounded-md border border-border/60 bg-bg px-3 py-2" placeholder="Tell us about your future vision..." required />
          </label>
          <div className="sm:col-span-2">
            <button className="btn-primary" type="submit">Send Message</button>
          </div>
        </form>
      </section>
    </>
  );
}
