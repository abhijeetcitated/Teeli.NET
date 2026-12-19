import Footer from '@/components/FooterOptimized';

// The site navbar (fixed, h-16) comes from the root layout, so the blog renders no header of its own.
// This <main> is the only one on every /blog page: pages below must not render another.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="min-h-screen bg-white pt-16 text-zinc-900">{children}</main>
      <Footer />
    </>
  );
}
