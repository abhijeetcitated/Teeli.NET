import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { textLink } from '@/components/homepage/styles';
import { getAllComparisons } from '@/lib/compare';

const TITLE = '3D File Format Comparisons for 3D Printing';
const DESCRIPTION =
  'STL, OBJ and 3MF compared for 3D printing: what each format stores, which slicers open it and which one to export for your print.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://teeli.net/compare',
  },
};

export default function CompareIndexPage() {
  const comparisons = getAllComparisons();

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
                Compare
              </li>
            </ol>
          </nav>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-5xl">
            3D file format comparisons
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-700">
            Side-by-side comparisons of the file formats used for 3D printing: what each one stores, which slicers
            open it and which one to export.
          </p>

          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {comparisons.map((item) => (
              <li key={item.slug} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <p className="text-xs text-zinc-600">
                  Updated <time dateTime={item.updatedDate}>{item.updatedDate}</time>
                </p>
                <h2 className="mt-1 text-xl font-bold text-zinc-900">
                  <Link href={`/compare/${item.slug}`} className={textLink}>
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{item.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
