import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { APP_URL, primaryButton, textLink } from '@/components/homepage/styles';
import { getAllGlossaryTerms } from '@/lib/glossary';

const TITLE = '3D Mesh & Geometry Glossary for 3D Printing';
const DESCRIPTION =
  'Plain definitions of the 3D mesh errors that stop a print, such as non-manifold edges and watertight meshes, with how to check and fix each one.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://teeli.net/glossary',
  },
  openGraph: {
    title: `${TITLE} | TEELI`,
    description: DESCRIPTION,
    url: 'https://teeli.net/glossary',
    siteName: 'TEELI.NET',
  },
};

export default function GlossaryIndexPage() {
  const terms = getAllGlossaryTerms();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': 'https://teeli.net/glossary#set',
    name: 'TEELI 3D Mesh & Geometry Glossary',
    description: DESCRIPTION,
    url: 'https://teeli.net/glossary',
    hasDefinedTerm: terms.map((t) => ({
      '@type': 'DefinedTerm',
      name: t.term,
      description: t.shortDefinition,
      url: `https://teeli.net/glossary/${t.slug}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="min-h-screen bg-white pb-16 pt-16 text-zinc-900">
        <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-sm text-zinc-600">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition-colors duration-150 hover:text-orange-800">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-zinc-900">
                Glossary
              </li>
            </ol>
          </nav>

          <div className="mt-6 max-w-3xl">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-5xl">
              3D Mesh &amp; Geometry Glossary
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-zinc-700">
              Plain definitions of the mesh errors that stop a 3D print, what each slicer shows for them, and how to
              fix them.
            </p>
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {terms.map((term) => (
              <li key={term.slug} className="flex flex-col rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <h2 className="text-xl font-bold text-zinc-900">
                  <Link
                    href={`/glossary/${term.slug}`}
                    className="transition-colors duration-150 hover:text-orange-800"
                  >
                    {term.term}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-zinc-600">{term.readTime}</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-700">{term.shortDefinition}</p>
                <Link href={`/glossary/${term.slug}`} className={`${textLink} mt-4 inline-block self-start text-sm`}>
                  Read the full definition
                  <span className="sr-only">: {term.term}</span>
                </Link>
              </li>
            ))}
          </ul>

          <section aria-labelledby="check-title" className="mt-14 rounded-xl border border-zinc-200 bg-zinc-50 p-6">
            <h2 id="check-title" className="text-2xl font-bold tracking-tight text-zinc-900">
              Check a 3D file for these errors
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-zinc-700">
              Upload an STL, GLB or zipped OBJ file up to 200 MB. The free check needs no account, runs on TEELI
              servers and counts open holes, non-manifold edges and flipped normals. Repair uses credits.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-6">
              <a href={`${APP_URL}/check?source=glossary`} className={primaryButton}>
                Check my file free
              </a>
              <Link href="/tools/repair-stl-online" className={`${textLink} text-sm`}>
                Repair an STL file online
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
