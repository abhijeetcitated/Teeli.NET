import Link from 'next/link';
import { LINKEDIN_COMPANY_URL, REDDIT_PROFILE_URL } from '@/lib/social-links';

// Compact light footer (server component). Solid white, so it stays readable at the bottom of the pages that
// are still dark. Every link points at a live page.
const LINKS = [
  { label: 'About', href: '/company/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Cookies', href: '/cookies' },
];

const linkClass = 'text-zinc-700 transition-colors duration-150 hover:text-orange-700';

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-200 bg-white text-sm text-zinc-700">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/" className="font-extrabold tracking-tight text-zinc-900">
            TEELI<span className="font-normal text-zinc-600">.NET</span>
          </Link>
          <p className="mt-1 text-zinc-600">Check and repair broken 3D files: STL, GLB and zipped OBJ.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>
              {link.label}
            </Link>
          ))}
          <a href={LINKEDIN_COMPANY_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
            LinkedIn
          </a>
          <a href={REDDIT_PROFILE_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
            Reddit
          </a>
        </nav>
        <p className="text-zinc-600">&copy; 2026 TEELI.NET</p>
      </div>
    </footer>
  );
}
