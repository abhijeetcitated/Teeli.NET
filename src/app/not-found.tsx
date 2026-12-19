import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import { primaryButton, secondaryButton, textLink } from '@/components/homepage/styles';

// Plain light 404. The root layout renders the fixed h-16 navbar above it, hence pt-16.
export default function NotFound() {
  return (
    <>
      <main className="min-h-[70vh] bg-white pt-16 text-zinc-700">
        <div className="mx-auto max-w-3xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <p className="text-sm font-semibold text-zinc-600">404 — Page not found</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
            This page does not exist
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-zinc-700">
            The link may be old, or the page may have moved. Try one of these instead.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/" className={primaryButton}>
              Go to the homepage
            </Link>
            <Link href="/tools" className={secondaryButton}>
              Free tools
            </Link>
            <Link href="/blog" className={textLink}>
              Read the blog
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
