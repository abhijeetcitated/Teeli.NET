import type { Metadata } from 'next';
import Link from 'next/link';
import ProsePage, { ProseSection, RelatedLinks } from '@/components/site/ProsePage';
import { APP_URL, primaryButton, textLink } from '@/components/homepage/styles';

const TITLE = 'How to use TEELI';
const DESCRIPTION =
  'Upload an STL, GLB or zipped OBJ file, read the six-check report, repair the file with credits and download the repaired copy.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/docs' },
  openGraph: { url: 'https://teeli.net/docs', title: TITLE, description: DESCRIPTION },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const CHECKS = [
  { name: 'Watertight', meaning: 'open holes or non-manifold edges' },
  { name: 'Normals', meaning: 'faces pointing inward' },
  { name: 'Duplicate vertices', meaning: 'points a weld would merge' },
  { name: 'Degenerate triangles', meaning: 'zero-area faces' },
  { name: 'Self-intersections', meaning: 'faces crossing each other' },
  { name: 'Scale / units', meaning: 'model-size sanity' },
];

export default function DocsPage() {
  return (
    <ProsePage
      title="How to use TEELI"
      intro={
        <p>
          TEELI checks and repairs broken 3D files for 3D printing. These four steps take one file from upload to
          a repaired download.
        </p>
      }
    >
      <ProseSection id="upload" title="1. Upload your file">
        <p>
          Use the{' '}
          <Link href="/#free-check" className={textLink}>
            free check on the homepage
          </Link>{' '}
          or open the app at{' '}
          <a href={APP_URL} className={textLink}>
            app.teeli.net
          </a>
          . Add an STL, GLB or zipped OBJ file up to 200 MB. The check is free and needs no account, and the file is
          checked on TEELI servers.
        </p>
        <p>3MF files are not accepted yet. Export an STL from your slicer first, then upload that.</p>
      </ProseSection>

      <ProseSection id="report" title="2. Read the six-check report">
        <p>The report lists each check with the count of every defect it found:</p>
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-zinc-50">
          {CHECKS.map((check) => (
            <li key={check.name} className="px-4 py-3">
              <span className="font-semibold text-zinc-900">{check.name}</span> — {check.meaning}
            </li>
          ))}
        </ul>
        <p>
          The result link is visible only to whoever has it. Not sure what a term means? Look it up in the{' '}
          <Link href="/glossary" className={textLink}>
            glossary
          </Link>
          .
        </p>
      </ProseSection>

      <ProseSection id="repair" title="3. Repair with credits">
        <p>
          If the report finds problems, repair the file in the app. Repairing uses credits.
        </p>
      </ProseSection>

      <ProseSection id="download" title="4. Download the repaired copy">
        <p>Download the repaired file and open it in your slicer.</p>
        <div className="pt-2">
          <Link href="/#free-check" className={primaryButton}>
            Check my file free
          </Link>
        </div>
      </ProseSection>

      <RelatedLinks
        links={[
          { href: '/tools/fix-non-manifold-stl', label: 'Fix non-manifold STL' },
          { href: '/tools/repair-stl-online', label: 'Repair STL online' },
          { href: '/glossary', label: 'Glossary' },
          { href: '/contact', label: 'Contact' },
        ]}
      />
    </ProsePage>
  );
}
