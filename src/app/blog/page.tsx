import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllBlogPosts } from '@/lib/blog';
import { textLink } from '@/components/homepage/styles';
import { isoDate } from '@/components/blog/dates';

const TITLE = '3D Printing File Repair Blog';
const DESCRIPTION =
  'Guides to checking and repairing broken 3D files: non-manifold edges, open holes and flipped normals in STL, GLB and OBJ models, and slicer errors.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: { type: 'website', url: 'https://teeli.net/blog', title: TITLE, description: DESCRIPTION },
  twitter: { title: TITLE, description: DESCRIPTION },
};

// Server-rendered list of every post (newest first). No client JS.
export default function BlogPage() {
  const posts = getAllBlogPosts();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
      <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">Blog</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-700">
        Guides to fixing 3D files that will not slice or load: non-manifold edges, open holes, flipped normals and slicer
        errors. Explore 3D rendering with a{' '}
        <Link href="/blog/3d-product-rendering-process-tools-visualization" className={textLink}>
          Blender product lighting project
        </Link>{' '}
        you can download and edit.
      </p>

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <li key={post.slug} className="flex flex-col rounded-xl border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-sm text-zinc-600">
              <time dateTime={isoDate(post.date)}>{post.date}</time>
              {post.category ? <> · {post.category}</> : null}
            </p>
            <h2 className="mt-2 text-lg font-bold leading-snug text-zinc-900">
              <Link
                href={`/blog/${post.slug}`}
                className="transition-colors duration-150 hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
              >
                {post.title}
              </Link>
            </h2>
            {post.excerpt ? <p className="mt-2 text-sm leading-relaxed text-zinc-700">{post.excerpt}</p> : null}
            <Link
              href={`/blog/${post.slug}`}
              className={`${textLink} mt-4 self-start text-sm`}
              aria-label={`Read: ${post.title}`}
            >
              Read the article
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
