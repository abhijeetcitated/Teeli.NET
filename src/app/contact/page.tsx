import type { Metadata } from 'next';
import Link from 'next/link';
import ProsePage, { ProseSection } from '@/components/site/ProsePage';
import { textLink } from '@/components/homepage/styles';
import { LINKEDIN_COMPANY_URL, REDDIT_PROFILE_URL } from '@/lib/social-links';

const TITLE = 'Contact TEELI';
const DESCRIPTION =
  'Contact TEELI by email at work@teeli.net about a 3D file check or repair, privacy, or anything else. TEELI is also on LinkedIn and Reddit.';

export const metadata: Metadata = {
  title: 'Contact',
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: { url: 'https://teeli.net/contact', title: TITLE, description: DESCRIPTION },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const card = 'rounded-xl border border-zinc-200 bg-zinc-50 p-5';

export default function ContactPage() {
  return (
    <ProsePage
      title="Contact TEELI"
      intro={<p>Questions about a file check, a repair, your account or your data? Email us.</p>}
    >
      <ProseSection id="email" title="Email">
        <div className={card}>
          <p className="text-sm text-zinc-600">Support, general questions and privacy requests</p>
          <p className="mt-1 text-lg">
            <a href="mailto:work@teeli.net" className={textLink}>
              work@teeli.net
            </a>
          </p>
        </div>
      </ProseSection>

      <ProseSection id="elsewhere" title="Elsewhere">
        <ul className="grid gap-4 sm:grid-cols-2">
          <li className={card}>
            <p className="text-sm text-zinc-600">Company page</p>
            <p className="mt-1">
              <a href={LINKEDIN_COMPANY_URL} target="_blank" rel="noopener noreferrer" className={textLink}>
                TEELI on LinkedIn
              </a>
            </p>
          </li>
          <li className={card}>
            <p className="text-sm text-zinc-600">Profile</p>
            <p className="mt-1">
              <a href={REDDIT_PROFILE_URL} target="_blank" rel="noopener noreferrer" className={textLink}>
                TEELI on Reddit
              </a>
            </p>
          </li>
        </ul>
        <p>
          New to TEELI? Read{' '}
          <Link href="/docs" className={textLink}>
            how to use TEELI
          </Link>{' '}
          or{' '}
          <Link href="/company/about" className={textLink}>
            what TEELI is
          </Link>
          .
        </p>
      </ProseSection>
    </ProsePage>
  );
}
