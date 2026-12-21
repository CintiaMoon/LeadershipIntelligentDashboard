import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { brand } from '@/brand';
import { BrandMark } from '@/components/ui/BrandMark';

/* The look of the landing page (specs/screens/Landing - Clarity.png); the rest of the application shares its tokens. */

const demoLogin = import.meta.env.VITE_DEMO_LOGIN === 'true';

const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent shadow-brand transition hover:bg-accent/90';
const outlineButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:bg-sidebar';
const container = 'mx-auto w-full max-w-[1120px] px-5 sm:px-6';

type Tone = { bar: string; icon: string };
const DIMENSIONS: { name: string; text: string; value: number; tone: Tone; icon: ReactNode }[] = [
  {
    name: 'Team health',
    text: 'Pace, workload and how people feel about the work they do together.',
    value: 78,
    tone: { bar: 'bg-dim-health', icon: 'bg-dim-health/15 text-dim-health' },
    icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  },
  {
    name: 'Delivery stability',
    text: 'How predictable delivery is and how well commitments hold.',
    value: 69,
    tone: { bar: 'bg-dim-delivery', icon: 'bg-dim-delivery/20 text-brand-mid' },
    icon: <path d="m4 16 5-5 4 4 7-8M15 7h5v5" />,
  },
  {
    name: 'Technical risk',
    text: 'How well technical risk and debt are understood and controlled.',
    value: 58,
    tone: { bar: 'bg-dim-risk', icon: 'bg-dim-risk/15 text-dim-risk' },
    icon: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />,
  },
  {
    name: 'Leadership load',
    text: 'Whether the load on leaders is one they can carry.',
    value: 81,
    tone: { bar: 'bg-dim-load', icon: 'bg-dim-load/15 text-dim-load' },
    icon: <path d="M4 17a8 8 0 1 1 16 0M12 17l4-5" />,
  },
];

const STEPS = [
  { title: 'Teams answer', text: 'Team members fill in a short questionnaire about pace, delivery, risk and leadership.' },
  { title: 'Answers combine', text: 'Responses are grouped per team — never listed one by one or tied to a person.' },
  { title: 'You act on insight', text: 'Read your score, see the patterns behind it, and compare assessments over time.' },
];

const PROMISES = [
  { title: 'Explained, never a black box', text: 'Follow every score from the answers, through the dimensions and patterns, to the final number.', icon: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4" /> },
  { title: 'Answers stay anonymous', text: 'Answers are combined per team and never listed one by one or tied to a person.', icon: <path d="M6 11h12v9H6v-9Zm3 0V8a3 3 0 0 1 6 0v3" /> },
  { title: 'Reports you can share', text: 'Read results on screen, compare two assessments, or export to PDF or CSV.', icon: <path d="M7 3h7l4 4v14H7V3Zm7 0v4h4M9.5 13h5M9.5 17h5" /> },
];

function Icon({ children, className = 'size-5' }: { children: ReactNode; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark className="size-8" />
      <span className="text-lg font-semibold tracking-tight text-ink">{brand.name}</span>
    </span>
  );
}

/** A picture of a result with sample numbers, so the visitor sees what the product produces. */
function PreviewCard() {
  const circumference = 2 * Math.PI * 52;
  return (
    <div className="rounded-3xl border border-line bg-surface/90 shadow-pop ring-8 ring-canvas/50" aria-hidden="true">
      <div className="flex items-center gap-1.5 border-b border-line px-5 py-3.5">
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="ml-3 text-xs text-ink-faint">Platform team · Q4 assessment</span>
      </div>
      <div className="p-5">
        <div className="grid gap-5 sm:grid-cols-[190px_1fr]">
          <div className="flex flex-col items-center rounded-2xl bg-accent-soft/70 px-4 py-5">
            <p className="text-[11px] font-semibold tracking-widest text-ink-soft">LI SCORE</p>
            <div className="relative mt-3 grid size-32 place-items-center">
              <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" className="text-accent/15" strokeWidth="9" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" className="text-accent" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${circumference * 0.72} ${circumference}`} />
              </svg>
              <div className="text-center">
                <p className="text-4xl font-semibold tracking-tight text-ink">72</p>
                <p className="text-xs text-ink-faint">/100</p>
              </div>
            </div>
            <p className="mt-3 text-xs font-semibold text-ok">▲ 6 vs last assessment</p>
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-semibold text-ink">Dimensions</p>
              <p className="text-[11px] text-ink-faint">sample data</p>
            </div>
            <ul className="mt-3 space-y-3.5">
              {[
                ['Team health', 78, 'bg-dim-health'],
                ['Delivery stability', 69, 'bg-dim-delivery'],
                ['Technical risk', 58, 'bg-dim-risk'],
                ['Leadership load', 81, 'bg-dim-load'],
              ].map(([name, value, color]) => (
                <li key={name}>
                  <div className="flex justify-between text-xs text-ink-soft">
                    <span>{name}</span>
                    <span>{value}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-line">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-risk-medium/25 bg-risk-medium-soft px-4 py-3">
          <Icon className="mt-0.5 size-4 shrink-0 text-risk-medium">
            <path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z" />
          </Icon>
          <div>
            <p className="text-xs font-semibold text-risk-medium">Pattern found</p>
            <p className="text-xs text-risk-medium">Commitments slip in sprints where technical debt work is deferred.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The page at the root of the site for someone who is not signed in: what the product is, and the two ways in. A signed-in person
 * never sees it; the root takes them to their companies.
 */
export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-canvas text-ink antialiased">
      <div className="landing-glow">
        <header className={`${container} flex items-center justify-between gap-4 py-4`}>
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#dimensions" className="hover:text-ink">Dimensions</a>
            <a href="#trust" className="hover:text-ink">Trust &amp; privacy</a>
            {demoLogin && <Link to="/demo-login" className="hover:text-ink">Test accounts</Link>}
          </nav>
          <nav aria-label="Account" className="flex items-center gap-3">
            <Link to="/login" className="px-2 text-sm font-semibold text-ink hover:text-accent-ink">Sign in</Link>
            <Link to="/register" className="inline-flex min-h-10 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent shadow-brand hover:bg-accent/90">
              Create an account
            </Link>
          </nav>
        </header>

        <main>
          <section className={`${container} grid items-center gap-12 pb-24 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-14`}>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 py-1 pl-1.5 pr-3 text-xs text-ink-soft">
                <span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent-ink">New</span>
                Leadership Intelligence Score
              </p>
              <h1 className="mt-6 text-5xl font-bold leading-[1.08] tracking-tight sm:text-[56px]">
                See how your teams are{' '}
                <span className="bg-gradient-to-r from-accent via-dim-load to-dim-health bg-clip-text text-transparent">really led</span>
                {' '}— and what to do about it.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
                Turn your teams&apos; answers into one Leadership Intelligence Score, the four dimensions behind it, and the patterns that explain it.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/register" className={primaryButton}>Create a free account <span aria-hidden="true">→</span></Link>
                {demoLogin && <Link to="/demo-login" className={outlineButton}>Explore test accounts</Link>}
                {!demoLogin && <Link to="/login" className={outlineButton}>Sign in</Link>}
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-faint">
                {['Anonymous by design', 'Explainable scores', 'PDF & CSV reports'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="text-ok">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <PreviewCard />
          </section>
        </main>
      </div>

      <section id="how" aria-labelledby="how-title" className={`${container} py-20`}>
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-accent-ink">How it works</p>
        <h2 id="how-title" className="mt-3 text-center text-4xl font-bold tracking-tight">From honest answers to clear action</h2>
        <p className="mt-4 text-center text-lg text-ink-soft">Three simple steps, no spreadsheets, no guesswork.</p>
        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-sidebar p-7">
              <span className="grid size-10 place-items-center rounded-xl bg-navy text-sm font-semibold text-on-navy">{i + 1}</span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="dimensions" aria-labelledby="dimensions-title" className="mx-3 rounded-[2rem] bg-navy py-20 text-on-navy sm:mx-10">
        <div className={container}>
          <p className="text-xs font-semibold uppercase tracking-widest text-dim-health">Four dimensions, one score</p>
          <h2 id="dimensions-title" className="mt-3 text-4xl font-bold tracking-tight">Everything that shapes how a team is led</h2>
          <p className="mt-4 max-w-lg text-lg text-on-navy-soft">Each dimension feeds the Leadership Intelligence Score, so you always know where the number comes from.</p>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIMENSIONS.map((d) => (
              <li key={d.name} className="rounded-2xl border border-on-navy/10 bg-navy-raised/70 p-6">
                <span className={`grid size-10 place-items-center rounded-xl ${d.tone.icon}`}>
                  <Icon>{d.icon}</Icon>
                </span>
                <h3 className="mt-5 font-semibold tracking-tight">{d.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-on-navy-soft">{d.text}</p>
                <div className="mt-5 h-1.5 rounded-full bg-on-navy/10" aria-hidden="true">
                  <div className={`h-full rounded-full ${d.tone.bar}`} style={{ width: `${d.value}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="trust" aria-labelledby="trust-title" className={`${container} py-20`}>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-ink">Built to be trusted</p>
        <h2 id="trust-title" className="mt-3 text-4xl font-bold tracking-tight">Transparent, private, shareable</h2>
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {PROMISES.map((p) => (
            <li key={p.title} className="border-t border-line pt-6">
              <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent-ink">
                <Icon>{p.icon}</Icon>
              </span>
              <h3 className="mt-5 font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cta-title" className="mx-3 rounded-[2rem] bg-gradient-to-br from-accent via-brand-mid to-brand-end px-6 py-20 text-center text-on-navy sm:mx-10">
        <h2 id="cta-title" className="text-4xl font-bold tracking-tight">Start your first assessment today</h2>
        <p className="mt-3 text-lg text-on-navy/85">Set up a team in minutes and get your Leadership Intelligence Score.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/register" className="inline-flex min-h-11 items-center rounded-lg bg-on-navy px-5 text-sm font-semibold text-accent-ink hover:bg-on-navy/90">Create an account</Link>
          {demoLogin ? (
            <Link to="/demo-login" className="inline-flex min-h-11 items-center rounded-lg border border-on-navy/40 bg-on-navy/10 px-5 text-sm font-semibold text-on-navy hover:bg-on-navy/20">Try a test account</Link>
          ) : (
            <Link to="/login" className="inline-flex min-h-11 items-center rounded-lg border border-on-navy/40 bg-on-navy/10 px-5 text-sm font-semibold text-on-navy hover:bg-on-navy/20">Sign in</Link>
          )}
        </div>
      </section>

      <footer className="mt-16 border-t border-line">
        <div className={`${container} flex flex-wrap items-center justify-between gap-3 py-8 text-xs text-ink-faint`}>
          <p><span className="font-semibold text-ink">{brand.name}</span> · {brand.tagline}</p>
          <p>The score is a diagnostic signal about an organization, never a judgment of a person.</p>
        </div>
      </footer>
    </div>
  );
}
