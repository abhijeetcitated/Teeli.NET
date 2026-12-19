import type { Metadata } from 'next';
import Link from 'next/link';
import ProsePage, { ProseSection } from '@/components/site/ProsePage';
import { APP_URL, primaryButton, textLink } from '@/components/homepage/styles';

const TITLE = 'About TEELI';
const DESCRIPTION =
  'TEELI checks and repairs broken 3D files for 3D printing: STL, GLB and zipped OBJ up to 200 MB. The check is free and needs no account.';

export const metadata: Metadata = {
  title: 'About',
  description: DESCRIPTION,
  alternates: { canonical: '/company/about' },
  openGraph: { url: 'https://teeli.net/company/about', title: TITLE, description: DESCRIPTION },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const CHECKS = [
  'Watertight',
  'Normals',
  'Duplicate vertices',
  'Degenerate triangles',
  'Self-intersections',
  'Scale / units',
];

export default function AboutPage() {
  return (
    <ProsePage
      title="About TEELI"
      intro={
        <p>
          TEELI is an online service that checks and repairs broken 3D files for 3D printing. It is built by
          Teeli.NET, a software company.
        </p>
      }
    >
      <ProseSection id="what-it-does" title="What TEELI does">
        <p>
          You upload an STL, GLB or zipped OBJ file up to 200 MB. The check is free and needs no account. Your file
          is checked on TEELI servers, and the report covers six checks:
        </p>
        <ul className="list-disc space-y-1 pl-5 marker:text-zinc-500">
          {CHECKS.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ul>
        <p>
          If the report finds problems, you can repair the file with credits and download the repaired copy. The
          result link is visible only to whoever has it. The app can also render a repaired model in the cloud.
        </p>
        <p>3MF files are not accepted yet. Export an STL from your slicer, repair it, then re-import it.</p>
      </ProseSection>

      <ProseSection id="start" title="Try it">
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/#free-check" className={primaryButton}>
            Check my file free
          </Link>
          <Link href="/tools" className={textLink}>
            Browse the tools
          </Link>
          <a href={APP_URL} className={textLink}>
            Open the app
          </a>
        </div>
        <p>
          Questions? See the{' '}
          <Link href="/docs" className={textLink}>
            how-to guide
          </Link>{' '}
          or{' '}
          <Link href="/contact" className={textLink}>
            contact us
          </Link>
          .
        </p>
      </ProseSection>
    </ProsePage>
  );
}
