import Link from 'next/link';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import { textLink } from '@/components/homepage/styles';

const option =
  'flex min-h-12 cursor-pointer flex-wrap items-center justify-center gap-x-2 rounded-lg border border-zinc-300 bg-white px-2 py-2 text-sm font-semibold text-zinc-800 hover:border-zinc-600';

// Counts from the two STLs in the repair lab ZIP. This example never calls the upload service.
const examples = [
  {
    visibility: 'peer-checked/gap:grid',
    image: '/blog/repair-lab/blender-vortex-gap-practice.webp',
    alt: 'Three selected edges outline a missing triangle on the flat upper surface of the wheel in Blender.',
    file: '01-Vortex-gap.stl',
    triangles: '41,915',
    explanation: 'Each highlighted edge touches just one triangle. Together they outline a single missing face.',
  },
  {
    visibility: 'peer-checked/patch:grid',
    image: '/blog/repair-lab/blender-vortex-patch-practice.webp',
    alt: 'The triangle is filled in Blender and the curved slot alongside it remains open.',
    file: '02-Vortex-patched.stl',
    triangles: '41,916',
    explanation: 'One new face closes all three edges. The curved slot already had a continuous inner wall, so it stays open.',
  },
];

export default function VortexPractice() {
  return (
    <section id="vortex-practice" aria-labelledby="vortex-title" className="mt-8 max-w-4xl scroll-mt-20 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-wider text-orange-800">Practice · Vortex 92 · No upload</p>
      <h2 id="vortex-title" className="mt-2 text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
        Which gap on the wheel would you close?
      </h2>
      <p className="mt-2 text-sm leading-relaxed">
        <Link className={textLink} prefetch={false} href="/labs/vortex-92">Pick the gap on the full wheel</Link>
        {' '}or compare the two close-ups below. Watch the small triangle and the curved slot beside it.
      </p>
      <fieldset className="mt-4 min-w-0">
        <legend className="sr-only">Compare the original STL and the Blender patch</legend>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <input type="radio" id="vortex-gap" name="vortex-view" defaultChecked className="peer/gap sr-only" />
          <label
            htmlFor="vortex-gap"
            className={`${option} peer-checked/gap:border-orange-700 peer-checked/gap:bg-orange-50 peer-checked/gap:text-orange-900 peer-checked/gap:ring-1 peer-checked/gap:ring-orange-700 peer-focus-visible/gap:outline-2 peer-focus-visible/gap:outline-offset-4`}
          >
            Original <span className="font-normal">3 open edges</span>
          </label>
          <input type="radio" id="vortex-patch" name="vortex-view" className="peer/patch sr-only" />
          <label
            htmlFor="vortex-patch"
            className={`${option} peer-checked/patch:border-orange-700 peer-checked/patch:bg-orange-50 peer-checked/patch:text-orange-900 peer-checked/patch:ring-1 peer-checked/patch:ring-orange-700 peer-focus-visible/patch:outline-2 peer-focus-visible/patch:outline-offset-4`}
          >
            Patched <span className="font-normal">0 open edges</span>
          </label>
          {examples.map((example) => (
            <figure key={example.file} className={`col-span-2 hidden items-center gap-4 sm:grid-cols-[3fr_2fr] sm:gap-6 ${example.visibility}`}>
              <ResponsiveImage src={example.image} width={768} height={432} alt={example.alt} className="h-auto w-full rounded-lg" />
              <figcaption className="text-sm leading-relaxed">
                <strong className="block text-base text-zinc-900">{example.file}</strong>
                <span className="mb-2 block tabular-nums text-zinc-600">{example.triangles} triangles</span>
                {example.explanation}
              </figcaption>
            </figure>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 border-t border-zinc-200 pt-4 text-sm">
        <Link className={textLink} href="/blog/fix-non-manifold-edges-blender">Fix the missing face in Blender</Link>
        <a className={textLink} href="/blog/vortex-92-repair.zip" download>Download both STLs (ZIP, 1.45 MB)</a>
      </div>
    </section>
  );
}
