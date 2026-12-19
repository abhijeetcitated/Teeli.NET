import type { ReactNode } from 'react';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { textLink } from '@/components/homepage/styles';

// Light, server-rendered wrapper for the text pages (about, contact, docs, legal). White page, one <h1>,
// a long-text column, and the footer once at the end. The root layout's fixed navbar is h-16, hence pt-16.

type ProsePageProps = {
  title: string;
  intro?: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
};

export default function ProsePage({ title, intro, meta, children }: ProsePageProps) {
  return (
    <>
      <main className="min-h-screen bg-white pt-16 text-zinc-700">
        <article className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
          <header className="border-b border-zinc-200 pb-8">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">{title}</h1>
            {intro ? <div className="mt-4 space-y-3 text-lg leading-relaxed text-zinc-700">{intro}</div> : null}
            {meta ? <div className="mt-4 text-sm text-zinc-600">{meta}</div> : null}
          </header>
          <div className="mt-10 space-y-10">{children}</div>
        </article>
      </main>
      <Footer />
    </>
  );
}

export const proseH2 = 'text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl';

export function ProseSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="scroll-mt-20">
      <h2 id={id ? `${id}-title` : undefined} className={proseH2}>
        {title}
      </h2>
      <div className="mt-4 space-y-3 leading-relaxed text-zinc-700">{children}</div>
    </section>
  );
}

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

// Numbered legal sections ("2. Who We Are ..."): heading, paragraphs, then a plain bullet list.
export function LegalSections({ sections }: { sections: LegalSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className={proseH2}>{section.title}</h2>
          <div className="mt-4 space-y-3 leading-relaxed text-zinc-700">
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets ? (
              <ul className="list-disc space-y-2 pl-5 marker:text-zinc-500">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ))}
    </>
  );
}

export function RelatedLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Related pages" className="border-t border-zinc-200 pt-8">
      <h2 className="text-sm font-semibold text-zinc-900">Related pages</h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={textLink}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
