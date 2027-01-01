import Link from 'next/link';
import MobileMenu from '@/components/homepage/MobileMenu';
import { APP_URL, secondaryButton } from '@/components/homepage/styles';
import { floatingNavItems } from '@/lib/site-nav';

// Light site navbar (server component). Solid white bar, so it stays readable on the pages that are still dark.
// The only client code is the small-screen menu.
export default function FloatingNavbarOptimized() {
  return (
    <header data-site-header="" className="fixed inset-x-0 top-0 z-50 h-16 border-b border-zinc-200 bg-white text-zinc-900">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" prefetch={false} className="text-lg font-extrabold tracking-tight text-zinc-900">
          TEELI<span className="font-normal text-zinc-600">.NET</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {floatingNavItems.map((item) => (
            <Link
              key={item.href}
              prefetch={false}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-900"
            >
              {item.label}
            </Link>
          ))}
          <a href={APP_URL} className={`${secondaryButton} ml-3`}>
            Open app
          </a>
        </nav>
        <MobileMenu links={floatingNavItems} />
      </div>
    </header>
  );
}
