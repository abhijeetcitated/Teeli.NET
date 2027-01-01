import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { getToolListings } from '@/lib/tools';

const TITLE = 'Blender Animation, 3D Printing and STL Repair Tools';
const DESCRIPTION =
  'Plan Blender shots, check dubbing sync, estimate render time or quote a print. Check STL, GLB or zipped OBJ files for free. Repair uses credits.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://teeli.net/tools',
  },
};

function Cards({ tools }: { tools: ReturnType<typeof getToolListings> }) {
  return (
    <ul className="mt-5 grid gap-4 md:grid-cols-3">
      {tools.map(tool => (
        <li key={tool.slug}>
          <Link prefetch={false} href={`/tools/${tool.slug}`}
            className="group flex h-full flex-col rounded-lg border border-[#d8dfda] bg-white p-6 transition-colors hover:border-[#08624f] focus-visible:outline-2 focus-visible:outline-[#08624f]">
            <h3 className="text-xl font-bold leading-tight tracking-tight text-[#172521] group-hover:text-[#08624f]">
              {tool.name}
            </h3>
            <p className="mb-6 mt-3 text-[15px] leading-relaxed text-zinc-700">{tool.metaDescription}</p>
            <span className="mt-auto text-sm font-semibold text-[#08624f]">Open tool →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ToolsIndexPage() {
  const tools = getToolListings();

  return (
    <>
      <main className="min-h-screen bg-[#fcfcf9] pt-16 text-zinc-700">
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-zinc-600">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition-colors duration-150 hover:text-[#08624f]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-zinc-900">
                Tools
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#172521] sm:text-5xl">
            Blender and 3D printing tools
          </h1>
          <section className="mt-10 border-t border-[#d8dfda] pt-7" aria-labelledby="animation">
            <h2 id="animation" className="text-2xl font-bold tracking-tight text-[#172521]">Animation</h2>
            <p className="mt-2 leading-relaxed">Try the examples or use your own numbers and files. All three tools run in your browser.</p>
            <Cards tools={tools.filter(tool => tool.format === 'Animation')} />
            <Link href="/kits/blender-camera" className="mt-5 inline-block font-semibold text-[#08624f] underline underline-offset-4">
              Practise three camera moves in a free Blender scene →
            </Link>
          </section>
          <section className="mt-10 border-t border-[#d8dfda] pt-7" aria-labelledby="printing">
            <h2 id="printing" className="text-2xl font-bold tracking-tight text-[#172521]">3D printing and file repair</h2>
            <p className="mt-2 max-w-3xl leading-relaxed">
            Price an FDM print using your slicer estimates, with no upload. To check a file, send an STL,
            GLB or zipped OBJ up to 200 MB to TEELI servers. Checks are free without an account. Repair uses credits.
            </p>
            <Cards tools={tools.filter(tool => tool.format !== 'Animation')} />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
