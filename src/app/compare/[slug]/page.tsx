import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { APP_URL, primaryButton, textLink } from '@/components/homepage/styles';
import { getAllComparisons, getComparisonBySlug } from '@/lib/compare';

export async function generateStaticParams() {
  const items = getAllComparisons();
  return items.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const comp = getComparisonBySlug(slug);

  if (!comp) {
    return {
      title: 'Comparison Not Found',
      description: 'The requested 3D comparison could not be found.',
    };
  }

  const url = `https://teeli.net/compare/${comp.slug}`;

  return {
    title: comp.metaTitle,
    description: comp.metaDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: comp.metaTitle,
      description: comp.metaDescription,
      url: url,
      siteName: 'TEELI.NET',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: comp.metaTitle,
      description: comp.metaDescription,
    },
  };
}

const h2 = 'text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl';
const th = 'border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900';
const td = 'px-4 py-3 align-top';

export default async function CompareDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const comp = getComparisonBySlug(slug);

  if (!comp) {
    notFound();
  }

  const pageUrl = `https://teeli.net/compare/${comp.slug}`;
  // Article + BreadcrumbList only; the FAQ stays visible text.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: comp.headline,
        description: comp.metaDescription,
        datePublished: comp.updatedDate,
        dateModified: comp.updatedDate,
        author: { '@id': 'https://teeli.net/#organization' },
        publisher: { '@id': 'https://teeli.net/#organization' },
        mainEntityOfPage: pageUrl,
        inLanguage: 'en-US',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://teeli.net/' },
          { '@type': 'ListItem', position: 2, name: 'Compare', item: 'https://teeli.net/compare' },
          { '@type': 'ListItem', position: 3, name: comp.title, item: pageUrl },
        ],
      },
    ],
  };

  const items = [comp.itemA, comp.itemB, ...(comp.itemC ? [comp.itemC] : [])];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="min-h-screen bg-white pt-16 text-zinc-700">
        <article className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-zinc-600">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition-colors duration-150 hover:text-orange-800">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/compare" className="transition-colors duration-150 hover:text-orange-800">
                  Compare
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-zinc-900">
                {comp.slug}
              </li>
            </ol>
          </nav>

          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
            {comp.headline}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-zinc-700">{comp.summary}</p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {items.map((item) => (
              <div key={item.name} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">{item.badge}</p>
                <h2 className="mt-1 text-lg font-bold text-zinc-900">{item.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{item.description}</p>
              </div>
            ))}
          </div>

          <section aria-labelledby="matrix-title" className="mt-14">
            <h2 id="matrix-title" className={h2}>
              Side-by-side comparison
            </h2>
            <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50">
                  <tr>
                    <th scope="col" className={th}>
                      Feature
                    </th>
                    {items.map((item) => (
                      <th key={item.name} scope="col" className={th}>
                        {item.name}
                      </th>
                    ))}
                    <th scope="col" className={th}>
                      Verdict
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-zinc-700">
                  {comp.matrix.map((row, idx) => (
                    <tr key={idx}>
                      <th scope="row" className={`${td} font-semibold text-zinc-900`}>
                        {row.feature}
                      </th>
                      <td className={td}>{row.itemA}</td>
                      <td className={td}>{row.itemB}</td>
                      {comp.itemC && <td className={td}>{row.itemC}</td>}
                      <td className={`${td} font-semibold text-zinc-900`}>{row.winner || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="verdict-title" className="mt-14 rounded-xl border border-zinc-200 bg-zinc-50 p-6">
            <h2 id="verdict-title" className="text-xl font-bold text-zinc-900">
              Recommendation
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-zinc-700">{comp.verdict}</p>
            <a href={`${APP_URL}/check?source=compare:${comp.slug}`} className={`${primaryButton} mt-6`}>
              Check my file free
            </a>
          </section>

          <section aria-labelledby="faq-title" className="mt-14">
            <h2 id="faq-title" className={h2}>
              Questions
            </h2>
            <div className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
              {comp.faq.map((item, idx) => (
                <details key={idx} className="py-4">
                  <summary className="cursor-pointer text-base font-semibold text-zinc-900 transition-colors duration-150 hover:text-orange-700">
                    {item.question}
                  </summary>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-700">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="related-title" className="mt-14 border-t border-zinc-200 pt-8">
            <h2 id="related-title" className="text-lg font-bold text-zinc-900">
              Related guides and tools
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              {comp.relatedSlugs.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={textLink}>
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <p className="mt-10 text-sm text-zinc-600">
            Last updated <time dateTime={comp.updatedDate}>{comp.updatedDate}</time>
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
