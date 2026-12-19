import Link from 'next/link';
import type { BlogPost } from '@/lib/blog';
import { isoDate } from '@/components/blog/dates';

// Related posts (server component): light cards with title, excerpt and date.
export default function RelatedPosts({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="mt-16 border-t border-zinc-200 pt-10">
      <h2 id="related-title" className="text-2xl font-bold tracking-tight text-zinc-900">
        Related articles
      </h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {posts.map((post) => (
          <li key={post.slug} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-sm text-zinc-600">
              <time dateTime={isoDate(post.date)}>{post.date}</time>
            </p>
            <h3 className="mt-2 text-base font-bold leading-snug text-zinc-900">
              <Link
                href={`/blog/${post.slug}`}
                className="transition-colors duration-150 hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
              >
                {post.title}
              </Link>
            </h3>
            {post.excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-700">{post.excerpt}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
