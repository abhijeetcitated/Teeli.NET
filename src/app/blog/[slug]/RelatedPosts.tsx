import Link from 'next/link';
import type { BlogPost } from '@/lib/blog';
import { isoDate } from '@/components/blog/dates';

import Image from 'next/image';
import { presentation, topics } from '@/components/blog/journal';

export default function RelatedPosts({
  posts,
  lesson,
  heading = 'Continue reading',
}: {
  posts: BlogPost[];
  lesson?: { slug: string; hash: string; anchor: string };
  heading?: string;
}) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="readerRelated">
      <h2 id="related-title">{heading}</h2>
      <ul>
        {posts.map((post) => {
          const { picture, topic, format } = presentation(post);
          const next = post.slug === lesson?.slug ? lesson : undefined;
          return (
            <li key={post.slug} lang={post.language}>
              <Link prefetch={false} href={'/blog/' + post.slug + (next?.hash || '')}>
                <Image src={picture} width={392} height={220} alt="" unoptimized />
                <div>
                  <span className="readLabel">
                    {topics[topic]} · {format}
                  </span>
                  <h3>{post.title}</h3>
                  <time dateTime={isoDate(post.date)}>{post.date}</time>
                  {post.excerpt && <p>{post.excerpt}</p>}
                  {next && <strong className="readLabel">{next.anchor} →</strong>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
