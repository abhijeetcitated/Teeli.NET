import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import ExampleActions from '@/components/ExampleActions';
import Footer from '@/components/FooterOptimized';
import GlossaryMarkdown from '@/components/glossary/GlossaryMarkdown';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import { APP_URL, primaryButton, secondaryButton, textLink } from '@/components/homepage/styles';
import { getAllGlossaryTerms, getGlossaryTermBySlug } from '@/lib/glossary';

export async function generateStaticParams() {
  return getAllGlossaryTerms().map((t) => ({ term: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ term: string }>;
}): Promise<Metadata> {
  const { term: slug } = await params;
  const data = getGlossaryTermBySlug(slug);

  if (!data) {
    return {
      title: 'Term not found',
      description: 'The requested 3D geometry term could not be found.',
    };
  }

  const url = `https://teeli.net/glossary/${data.slug}`;

  // The root layout's template adds " | TEELI"; metaTitle carries no brand of its own.
  return {
    title: data.metaTitle,
    description: data.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: data.metaTitle,
      description: data.metaDescription,
      url,
      siteName: 'TEELI.NET',
      type: 'article',
      // Only the revision date is known for these terms.
      modifiedTime: data.updatedDate,
      ...(data.diagram && {
        images: [{ url: data.diagram.src, width: data.diagram.width, height: data.diagram.height, alt: data.diagram.alt }],
      }),
      authors: [data.author.name],
    },
    twitter: {
      card: 'summary_large_image',
      ...(data.diagram && { images: [data.diagram.src] }),
      title: data.metaTitle,
      description: data.metaDescription,
    },
  };
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

const h2 = 'text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl';

export default async function GlossaryTermPage({
  params,
}: {
  params: Promise<{ term: string }>;
}) {
  const { term: slug } = await params;
  const data = getGlossaryTermBySlug(slug);

  if (!data) {
    notFound();
  }

  // Only link related terms that are published (unpublished slugs would 404).
  const publishedSlugs = new Set(getAllGlossaryTerms().map((t) => t.slug));
  const relatedTerms = data.relatedTerms.filter((t) => publishedSlugs.has(t.slug));
  const relatedTools = data.relatedTools ?? [];
  const handout = data.slug === 'non-manifold-edges' && data.diagram?.handout;
  const pageUrl = `https://teeli.net/glossary/${data.slug}`;

  // Structured data: Article + DefinedTerm (in the glossary's DefinedTermSet) + BreadcrumbList.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        mainEntityOfPage: pageUrl,
        headline: data.headline,
        description: data.metaDescription,
        // The original publication date is unknown.
        dateModified: data.updatedDate,
        author: {
          '@type': 'Person',
          name: data.author.name,
          url: data.author.url,
          sameAs: data.author.sameAs,
        },
        publisher: {
          '@type': 'Organization',
          name: 'TEELI',
          url: 'https://teeli.net',
          logo: { '@type': 'ImageObject', url: 'https://teeli.net/teeli-logo.png' },
        },
        ...(handout && {
          hasPart: {
            '@type': 'DigitalDocument',
            name: 'Non-manifold edges in STL files',
            url: 'https://teeli.net' + handout,
            encodingFormat: 'application/pdf',
          },
        }),
        about: { '@id': `${pageUrl}#term` },
        ...(data.diagram && { image: `https://teeli.net${data.diagram.src}` }),
      },
      {
        '@type': 'DefinedTerm',
        '@id': `${pageUrl}#term`,
        name: data.term,
        description: data.shortDefinition,
        url: pageUrl,
        inDefinedTermSet: {
          '@type': 'DefinedTermSet',
          '@id': 'https://teeli.net/glossary#set',
          name: 'TEELI 3D Mesh & Geometry Glossary',
          url: 'https://teeli.net/glossary',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://teeli.net/' },
          { '@type': 'ListItem', position: 2, name: 'Glossary', item: 'https://teeli.net/glossary' },
          { '@type': 'ListItem', position: 3, name: data.term, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="min-h-screen bg-white pb-16 pt-16 text-zinc-900">
        <article className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
          <div className="max-w-3xl">
            <nav aria-label="Breadcrumb" className="text-sm text-zinc-600">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" prefetch={false} className="transition-colors duration-150 hover:text-orange-800">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/glossary" prefetch={false} className="transition-colors duration-150 hover:text-orange-800">
                    Glossary
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-medium text-zinc-900">
                  {data.term}
                </li>
              </ol>
            </nav>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
              {data.headline}
            </h1>

            <p className="mt-4 text-sm text-zinc-600">
              Updated <time dateTime={data.updatedDate}>{formatDate(data.updatedDate)}</time> · {data.readTime} · By{' '}
              {data.author.name}
            </p>

            {/* Definition first: the quotable answer sits at the top of <main>. */}
            <section aria-labelledby="definition-title" className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-6">
              <h2 id="definition-title" className="text-sm font-bold uppercase tracking-wide text-zinc-600">
                Definition
              </h2>
              <p className="mt-2 text-lg font-medium leading-relaxed text-zinc-900">{data.shortDefinition}</p>

              {data.quickAnswers.length > 0 && (
                <dl className="mt-6 grid gap-4 border-t border-zinc-200 pt-6 sm:grid-cols-3">
                  {data.quickAnswers.map((qa) => (
                    <div key={qa.question}>
                      <dt className="text-sm font-bold text-zinc-900">{qa.question}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-zinc-700">{qa.answer}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>

            {data.diagram && (
              <figure id="face-count" className="mt-5 scroll-mt-20">
                <ResponsiveImage
                  src={data.diagram.src}
                  width={data.diagram.width}
                  height={data.diagram.height}
                  alt={data.diagram.alt}
                  priority
                />
                <figcaption className="mt-2 text-base leading-relaxed text-zinc-700">
                  {data.diagram.caption}
                </figcaption>
              </figure>
            )}

            {handout ? (
              <ExampleActions example="edge_count">
                <div className="mt-4 flex flex-wrap items-start gap-x-6 gap-y-3">
                  <a href={handout} download className={secondaryButton}>
                    Download the one-page guide (PDF)
                  </a>
                  <Link prefetch={false} href="/labs/vortex-92" data-step="vortex_lab" className={secondaryButton}>
                    Try the wheel challenge
                  </Link>
                  <details className="min-w-0 text-sm text-zinc-700">
                    <summary className={`${textLink} cursor-pointer py-3`}>Cite this diagram</summary>
                    <p className="max-w-lg select-all rounded-lg bg-zinc-50 p-3 leading-relaxed [overflow-wrap:anywhere]">
                      {data.author.name}. “{data.headline}” TEELI, {formatDate(data.updatedDate)}. {pageUrl}#face-count
                    </p>
                  </details>
                </div>
                <section aria-labelledby="check-title" className="mt-7 rounded-xl border border-zinc-200 p-5">
                  <h2 id="check-title" className="text-lg font-bold text-zinc-900">Where did you spot the problem?</h2>
                  <ul className="mt-3 space-y-3 text-base">
                    <li>
                      <Link prefetch={false} href="/blog/bambu-studio-non-manifold-edges-troubleshooting-2026" data-step="bambu" className={textLink}>
                        Find the affected layer in Bambu Studio
                      </Link>
                    </li>
                    <li>
                      <Link prefetch={false} href="/blog/fix-non-manifold-edges-blender" data-step="blender" className={textLink}>
                        Patch a missing triangle in Blender
                      </Link>
                    </li>
                    <li>
                      <Link prefetch={false} href="/tools/fix-non-manifold-stl" data-step="checker" className={textLink}>
                        Check an STL for free
                      </Link>
                      <p className="mt-1 text-sm text-zinc-600">The check runs on TEELI servers. Repair uses credits.</p>
                    </li>
                  </ul>
                </section>
              </ExampleActions>
            ) : (
              <section aria-labelledby="check-title" className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
                <h2 id="check-title" className="text-lg font-bold text-zinc-900">
                  Check your 3D file free
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                  Upload an STL, GLB or zipped OBJ file up to 200 MB. The check is free, needs no account and runs on
                  TEELI servers. Repair uses credits.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-6">
                  <a href={`${APP_URL}/check?source=glossary:${data.slug}`} className={primaryButton}>
                    Check my file free
                  </a>
                  <Link href="/tools/repair-stl-online" className={`${textLink} text-sm`}>
                    Repair an STL file online
                  </Link>
                </div>
              </section>
            )}

            <div className="mt-4">
              <GlossaryMarkdown content={data.content} />
            </div>

            {data.faq.length > 0 && (
              <section aria-labelledby="faq-title" className="mt-14">
                <h2 id="faq-title" className={h2}>
                  Frequently asked questions
                </h2>
                <div className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
                  {data.faq.map((item) => (
                    <details key={item.question} className="py-4">
                      <summary className="cursor-pointer text-base font-semibold text-zinc-900 transition-colors duration-150 hover:text-orange-700">
                        {item.question}
                      </summary>
                      <p className="mt-2 text-base leading-relaxed text-zinc-700">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {relatedTools.length > 0 && (
              <section aria-labelledby="tools-title" className="mt-14">
                <h2 id="tools-title" className={h2}>
                  Related tools
                </h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {relatedTools.map((tool) => (
                    <li key={tool.url} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                      {tool.url.startsWith('/') ? (
                        <Link href={tool.url} className={textLink}>
                          {tool.name}
                        </Link>
                      ) : (
                        <a href={tool.url} className={textLink}>
                          {tool.name}
                        </a>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-zinc-700">{tool.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {relatedTerms.length > 0 && (
              <section aria-labelledby="terms-title" className="mt-14">
                <h2 id="terms-title" className={h2}>
                  Related terms
                </h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {relatedTerms.map((t) => (
                    <li key={t.slug}>
                      <Link href={`/glossary/${t.slug}`} className={secondaryButton}>
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <footer className="mt-14 border-t border-zinc-200 pt-6 text-sm text-zinc-700">
              <p>
                Written by <span className="font-semibold text-zinc-900">{data.author.name}</span>, {data.author.role}.
                {data.author.sameAs[0] && (
                  <>
                    {' '}
                    <a href={data.author.sameAs[0]} rel="noopener noreferrer" className={textLink}>
                      LinkedIn
                    </a>
                  </>
                )}
              </p>
              <p className="mt-1 text-zinc-600">
                Last updated <time dateTime={data.updatedDate}>{formatDate(data.updatedDate)}</time>.
              </p>
            </footer>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
