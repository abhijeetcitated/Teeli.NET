import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import CheckCard from '@/components/homepage/CheckCard';
import Footer from '@/components/FooterOptimized';
import { APP_URL, primaryButton, textLink } from '@/components/homepage/styles';
import { HOME_DESCRIPTION, HOME_TITLE } from '@/lib/site-schema';

// Server-rendered homepage: every block's text is in the initial HTML. The only client code on the page is
// the click-to-load check card (and the navbar's small-screen menu).
export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { url: 'https://teeli.net', title: HOME_TITLE, description: HOME_DESCRIPTION },
  twitter: { title: HOME_TITLE, description: HOME_DESCRIPTION },
};

// The six checks the real free check reports (same list as before; this page runs none of them itself).
const REPORTED_CHECKS = [
  { name: 'Watertight', meaning: 'open holes or non-manifold edges' },
  { name: 'Normals', meaning: 'faces pointing inward' },
  { name: 'Duplicate vertices', meaning: 'points a weld would merge' },
  { name: 'Degenerate triangles', meaning: 'zero-area faces' },
  { name: 'Self-intersections', meaning: 'faces crossing each other (skipped above 200k triangles and shown as "not checked")' },
  { name: 'Scale / units', meaning: 'model-size sanity' },
];

const PROBLEMS = [
  {
    title: 'Open holes',
    text: 'An open hole is a gap where edges border only one face, so the surface does not enclose a solid volume.',
    href: '/glossary/watertight-mesh',
    link: 'What a watertight mesh is',
  },
  {
    title: 'Non-manifold edges',
    text: 'A non-manifold edge is not shared by exactly two faces, so a slicer cannot tell the inside of the model from the outside.',
    href: '/glossary/non-manifold-edges',
    link: 'Non-manifold edges explained',
  },
  {
    title: 'Flipped normals',
    text: 'A flipped normal is a face pointing inward, which swaps inside and outside on that part of the model.',
    href: '/tools/repair-stl-online',
    link: 'Repair an STL file online',
  },
];

const STEPS = [
  { title: 'Upload', text: 'Add an STL, GLB or zipped OBJ file up to 200 MB. The check is free and runs on TEELI servers.' },
  { title: 'Read the report', text: 'The report lists each of the six checks with the count of every defect it found.' },
  { title: 'Repair a copy', text: 'If the report finds problems, repair the file with credits and download the repaired copy.' },
];

// Answers taken from content/tools/*.json.
const FAQ = [
  {
    q: 'Is the check free?',
    a: 'Yes. The check is free with no account: STL, GLB or zipped OBJ files up to 200 MB. Repairing uses credits.',
  },
  {
    q: 'Where is my file checked?',
    a: 'On TEELI servers. The result link is visible only to whoever has it. Guest files are deleted after 24 hours.',
  },
  {
    q: 'Does it work on Mac and Linux?',
    a: 'Yes. TEELI checks and repairs the file on its servers; you use it from the browser, on any operating system.',
  },
  {
    q: 'What is a non-manifold edge?',
    a: 'An edge of a triangle mesh that does not connect exactly two faces. With one face it leaves an open hole; with three or more it creates an internal wall. Slicers need manifold geometry to work out solid volumes.',
  },
  {
    q: 'Can I repair a 3MF file?',
    a: 'Not yet. Export an STL from your slicer, repair it, then re-import it.',
  },
];

const LINKS = [
  { href: '/tools/fix-non-manifold-stl', label: 'Fix non-manifold STL' },
  { href: '/tools/repair-stl-online', label: 'Repair STL online' },
  { href: '/tools/3d-printing-cost-calculator', label: '3D printing cost calculator' },
  { href: '/glossary/non-manifold-edges', label: 'Non-manifold edges' },
  { href: '/glossary/watertight-mesh', label: 'Watertight mesh' },
  { href: '/blog/bambu-studio-non-manifold-edges-troubleshooting-2026', label: 'Bambu Studio non-manifold edges' },
];

const section = 'mx-auto max-w-5xl px-4 sm:px-6';
const h2 = 'text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl';

export default function Home() {
  return (
    <>
      <main className="min-h-screen bg-white pt-16 text-zinc-900">
        {/* 1. Hero */}
        <section className={`${section} pb-12 pt-16 sm:pt-24`}>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Check and repair broken 3D files: STL, GLB and zipped OBJ
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-700">
            Upload a model for a free check with no account: the report counts open holes, non-manifold edges and
            flipped normals before you decide to repair.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a href="#free-check" className={primaryButton}>
              Check my file free
            </a>
            <a href={APP_URL} className={textLink}>
              Open the app
            </a>
            <Link href="#blender-animation" prefetch={false} className={textLink}>
              Explore Blender animation <span aria-hidden="true">↓</span>
            </Link>
          </div>
        </section>

        {/* 2. Free check */}
        <section id="free-check" aria-labelledby="free-check-title" className={`${section} scroll-mt-20 py-12`}>
          <h2 id="free-check-title" className={h2}>
            Free check
          </h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <CheckCard />
              <p className="mt-3 text-sm text-zinc-600">
                Prefer a full page?{' '}
                <a href="https://app.teeli.net/check?source=home" className={textLink}>
                  Open the check in a new tab
                </a>
              </p>
            </div>
            <div className="lg:col-span-2">
              <h3 className="text-base font-bold text-zinc-900">What the free check reports</h3>
              <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                {REPORTED_CHECKS.map((check) => (
                  <li key={check.name}>
                    <span className="font-semibold text-zinc-900">{check.name}</span> — {check.meaning}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-zinc-600">
                Every number in your report comes from your file — nothing is simulated.
              </p>
            </div>
          </div>
        </section>

        <section id="blender-animation" aria-labelledby="animation-title" className={`${section} scroll-mt-20 py-4`}>
          <div className="grid overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 md:grid-cols-2">
            <Link
              href="/blog/claude-blender-animation#ring-breakdown"
              prefetch={false}
              className="group relative block min-h-full overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
              aria-label="Watch the ring toss breakdown from 100 Points"
            >
              <Image
                src="/blog/100-points/three-rings.webp"
                alt="A student balances a ring on one finger at the fair."
                width={1280}
                height={720}
                unoptimized
                className="h-full w-full object-cover object-left motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
              />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-md bg-zinc-950/85 px-3 py-2 text-xs font-semibold text-white">
                <span aria-hidden="true">▶</span> 0:50
              </span>
            </Link>
            <div className="self-center p-5 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-zinc-600">100 Points · Blender animation</p>
              <h2 id="animation-title" className={`${h2} mt-3`}>When does the ring leave his hand?</h2>
              <p className="mt-3 leading-relaxed text-zinc-700">
                We cut to a wider lens one frame before the throw. Follow the wrist from the Blender rig to the
                finished shot, then step through the release yourself.
              </p>
              <Link href="/blog/claude-blender-animation#ring-breakdown" prefetch={false} className={`${textLink} mt-4 inline-block`}>
                Watch the breakdown <span aria-hidden="true">→</span>
              </Link>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-zinc-200 pt-4 text-sm font-semibold">
                <Link href="/kits/blender-camera" prefetch={false} className="underline underline-offset-4 hover:text-orange-700">
                  Free camera kit
                </Link>
                <Link href="/tools/blender-shot-list" prefetch={false} className="underline underline-offset-4 hover:text-orange-700">
                  Shot planner
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. What goes wrong */}
        <section aria-labelledby="problems-title" className={`${section} py-12`}>
          <h2 id="problems-title" className={h2}>
            What goes wrong in a 3D file
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PROBLEMS.map((problem) => (
              <div key={problem.title} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <h3 className="text-lg font-bold text-zinc-900">{problem.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{problem.text}</p>
                <Link href={problem.href} className={`${textLink} mt-3 inline-block text-sm`}>
                  {problem.link}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 4. How it works */}
        <section aria-labelledby="how-title" className={`${section} py-12`}>
          <h2 id="how-title" className={h2}>
            How it works
          </h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <p className="text-sm font-bold text-orange-700">Step {i + 1}</p>
                <h3 className="mt-1 text-lg font-bold text-zinc-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. FAQ */}
        <section aria-labelledby="faq-title" className={`${section} py-12`}>
          <h2 id="faq-title" className={h2}>
            Questions
          </h2>
          <div className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="cursor-pointer text-base font-semibold text-zinc-900 transition-colors duration-150 hover:text-orange-700">
                  {item.q}
                </summary>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-700">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 6. Links, final button */}
        <section aria-label="Guides" className={`${section} pb-16 pt-8`}>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={textLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <a href="#free-check" className={primaryButton}>
              Check my file free
            </a>
          </div>
          <p className="mt-6 text-sm text-zinc-600">The app can also render a repaired model in the cloud.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}
