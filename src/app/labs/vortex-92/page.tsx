import type { Metadata } from 'next';
import Link from 'next/link';
import ExampleActions from '@/components/ExampleActions';
import Footer from '@/components/FooterOptimized';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import { Challenge, Verify } from './Challenge';
import styles from './lab.module.css';

const title = 'Find the Missing STL Face | Vortex 92 Challenge';
const description = 'Can you spot the missing triangle on a 3D wheel? Compare real Blender views, inspect the Bambu Studio paths and verify both practice STLs locally.';
const url = 'https://teeli.net/labs/vortex-92';
const image = 'https://teeli.net/blog/vortex-92-social.webp';

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', siteName: 'TEELI', images: [{ url: image, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LearningResource', name: title, description, url, image,
      learningResourceType: 'Interactive exercise', inLanguage: 'en', isAccessibleForFree: true,
      teaches: 'Distinguish a missing STL face from an intentional through-hole by checking edge usage.',
      datePublished: '2026-12-23', publisher: { '@id': 'https://teeli.net/#organization' },
      isBasedOn: 'https://teeli.net/blog/fix-non-manifold-edges-blender',
    },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://teeli.net/' },
      { '@type': 'ListItem', position: 2, name: 'Vortex 92', item: url },
    ] },
  ],
};

export default function VortexLab() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav aria-label="Breadcrumb" className={styles.row}>
            <span><Link href="/" prefetch={false}>Home</Link> &nbsp; / &nbsp; Vortex 92</span>
            <span className={styles.label}>STL repair exercise</span>
          </nav>

          <Challenge>
            <section className={styles.columns}>
              <div>
                <p className={styles.label}>03 / Read the toolpaths</p>
                <h2>The slicer crossed the gap.</h2>
                <p>At Z 12 mm, Bambu Studio planned extrusion across the triangle in both files. Look inside the orange outline. Would the filament estimate alone have warned you?</p>
                <aside>
                  <strong>Try it in Blender</strong>
                  <p>Import the first STL at scale 1. In Edit Mode, use Edge Select and deselect everything. Choose Select → Select All by Trait → Non-Manifold. Frame the selection. If it outlines just this triangle, press F once. Deselect and repeat the check.</p>
                </aside>
                <details className={styles.note}>
                  <summary>Test conditions and limits</summary>
                  <p>20 Dec 2026 · Blender 5.3.1 on Windows 11. Bambu Studio 2.9.2.65 command line, X1 Carbon, 0.4 mm nozzle, 0.20 mm Standard, Bambu PLA Basic, 15% grid infill, two walls and supports off.</p>
                  <p>These estimates come from the original slice. Matching estimates cannot establish identical paths, strength or fit. No physical print was tested. A mesh with zero boundary edges can still contain intersections or reversed faces.</p>
                </details>
              </div>
              <figure>
                <a href="/blog/repair-lab/vortex-paths.webp" target="_blank" rel="noopener" aria-label="Open the layer 60 paths at full size in a new tab">
                  <ResponsiveImage src="/blog/repair-lab/vortex-paths.webp" width={1200} height={675}
                    alt="Top layer extrusion lines cross the orange triangle in the original and patched wheel." />
                </a>
                <figcaption>Layer 60 · Select the comparison to enlarge both paths.</figcaption>
              </figure>
            </section>
            <section className={styles.columns} id="verify">
              <div>
                <p className={styles.label}>04 / Reproduce it</p>
                <h2>Check the two files yourself.</h2>
                <p>Run the comparison here or choose an unchanged copy of the practice ZIP. Your browser reads both meshes locally. Your file stays on this device.</p>
                <details className={styles.note}>
                  <summary>How the check works</summary>
                  <p>The verifier checks the ZIP fingerprint before reading either file. It matches triangles by exact coordinates in any order, counts the faces sharing each edge and tests whether the added triangle matches all three original boundary edges.</p>
                  <p>We use 1 mm per STL unit. The offline lesson includes a separate Python check. Neither check reruns the slicer.</p>
                </details>
              </div>
              <Verify />
            </section>
          </Challenge>

          <div className={styles.resources}>
            <div>
              <h2>Take it to the workshop</h2>
              <p>The lesson pack includes the offline exercise, Python verifier and measurements. Save the original STL pair separately for the file check.</p>
              <ExampleActions example="vortex_lab">
                <div className={styles.links}>
                  <a href="/blog/vortex-92-repair.zip" download>Practice STLs (ZIP, 1.45 MB)</a>
                  <a href="/labs/vortex-92/vortex-92-lesson.zip" download>Offline lesson (ZIP, 308 KB)</a>
                </div>
              </ExampleActions>
            </div>
            <nav aria-label="Related resources" className="grid content-center gap-3">
              <Link prefetch={false} href="/blog/fix-non-manifold-edges-blender">Follow the Blender walkthrough</Link>
              <Link prefetch={false} href="/glossary/non-manifold-edges">Understand non-manifold edges</Link>
              <Link prefetch={false} href="/tools/fix-non-manifold-stl">Check your own STL</Link>
            </nav>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
