import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { textLink } from '@/components/homepage/styles';
import { getAllTools } from '@/lib/tools';

const TITLE = 'STL, GLB and OBJ Check and Repair Tools';
const DESCRIPTION =
  'Check STL, GLB and zipped OBJ files free with no account, then repair a copy with credits: non-manifold edges, open holes and flipped normals.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://teeli.net/tools',
  },
};

export default function ToolsIndexPage() {
  const tools = getAllTools();

  return (
    <>
      <main className="min-h-screen bg-white pt-16 text-zinc-700">
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-zinc-600">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition-colors duration-150 hover:text-orange-800">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-zinc-900">
                Tools
              </li>
            </ol>
          </nav>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-5xl">
            3D file check and repair tools
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-700">
            Check an STL, GLB or zipped OBJ file up to 200 MB for free with no account; it is checked on TEELI
            servers. Repairing a file uses credits.
          </p>

          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {tools.map((tool) => (
              <li key={tool.slug} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">{tool.format.toUpperCase()}</p>
                <h2 className="mt-1 text-xl font-bold text-zinc-900">
                  <Link href={`/tools/${tool.slug}`} className={textLink}>
                    {tool.name}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{tool.metaDescription}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
