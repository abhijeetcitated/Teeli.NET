import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { textLink } from '@/components/homepage/styles';
import { getToolListings } from '@/lib/tools';

const TITLE = '3D Printing Tools for STL Repair and Cost Estimates';
const DESCRIPTION =
  'Estimate 3D printing costs and quote repeat orders. Check STL, GLB or zipped OBJ files for free without an account. Repair uses credits.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://teeli.net/tools',
  },
};

export default function ToolsIndexPage() {
  const tools = getToolListings();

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
            3D printing and file repair tools
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-700">
            Price an FDM print using your slicer estimates, with no upload. To check a file, send an STL,
            GLB or zipped OBJ up to 200 MB to TEELI servers. Checks are free without an account. Repair uses credits.
          </p>

          <ul className="mt-10 grid gap-4 md:grid-cols-3">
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
