import Link from 'next/link';
import { APP_URL, primaryButton, textLink } from '@/components/homepage/styles';

// End-of-post call to action: light card, one primary button. Server component.
export default function CTASection() {
  return (
    <section aria-labelledby="blog-cta-title" className="mt-12 rounded-xl border border-zinc-200 bg-zinc-50 p-6 sm:p-8">
      <h2 id="blog-cta-title" className="text-2xl font-bold tracking-tight text-zinc-900">
        Check your 3D file for free
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-700">
        Upload an STL, GLB or zipped OBJ file up to 200 MB. The check is free, needs no account and runs on TEELI
        servers. The report lists open holes, non-manifold edges and flipped normals; repairing the file uses credits.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        <a href={`${APP_URL}/check?source=blog`} className={primaryButton}>
          Check my file free
        </a>
        <Link href="/tools/repair-stl-online" className={textLink}>
          Repair an STL file online
        </Link>
      </div>
    </section>
  );
}
