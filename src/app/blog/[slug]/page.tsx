import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getBlogPostBySlug, getAllBlogPosts, getRelatedBlogPosts } from '@/lib/blog';
import { parseMarkdownToAST } from '@/lib/markdown-parser';
import { generateArticleSchema, generateBreadcrumbSchema, imageMimeType } from '@/lib/seo-schema';
import Breadcrumb from '@/components/blog/Breadcrumb';
import PostBody from '@/components/blog/PostBody';
import PostFAQ from '@/components/blog/PostFAQ';
import { isoDate } from '@/components/blog/dates';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import CTASection from '@/components/blog-ui/CTASection';
import RelatedPosts from './RelatedPosts';

// Fully server-rendered post page. The blog layout provides the page's single <main>; this renders inside it.

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

// Site OG images (next/og routes) are 1200 × 630; post heroes are 1200 × 900.
function heroHeight(src: string): number {
  return src.split(/[?#]/)[0].endsWith('/opengraph-image') ? 630 : 900;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return { title: 'Post not found', robots: { index: false } };
  }

  // <title> is the post's metaTitle (falls back to title), used as-is: no " | TEELI" suffix from the root template.
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt;
  const url = `https://teeli.net/blog/${slug}`;
  const socialImage = post.thumbnail || post.image;
  const socialImageUrl = socialImage ? `https://teeli.net${socialImage}` : 'https://teeli.net/opengraph-image';
  const socialImageAlt = post.thumbnailAlt || post.imageAlt || post.title;
  const published = isoDate(post.date);

  return {
    title, // root template adds " | TEELI"; metaTitle is kept <= 52 chars in content JSON
    description,
    authors: [{ name: post.author, url: 'https://teeli.net/company/about' }],
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      siteName: 'TEELI',
      publishedTime: published,
      modifiedTime: post.dateModified || published,
      authors: [post.author],
      section: post.category,
      images: [
        {
          url: socialImageUrl,
          width: 1200,
          height: 630,
          alt: socialImageAlt,
          type: imageMimeType(socialImageUrl),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: { url: socialImageUrl, alt: socialImageAlt },
    },
  };
}

// JSON-LD: Article + BreadcrumbList only (generateAllSchemas() also adds image/video objects and is not used).
// Any speakable / backstory property on the Article is dropped.
function postSchemas(post: NonNullable<ReturnType<typeof getBlogPostBySlug>>) {
  const canonicalUrl = `https://teeli.net/blog/${post.slug}`;
  const article: Record<string, unknown> = { ...generateArticleSchema(post, canonicalUrl) };
  delete article.speakable;
  delete article.backstory;
  return [article, generateBreadcrumbSchema(post)];
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post || !post.content) {
    notFound();
  }

  const nodes = parseMarkdownToAST(post.content);
  const relatedPosts = getRelatedBlogPosts(slug, 3);
  const published = isoDate(post.date);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <article className="max-w-3xl">
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: post.title },
          ]}
        />

        <header className="mt-6">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-4 text-sm text-zinc-600">
            By <span className="font-semibold text-zinc-700">{post.author}</span>
            {' · '}
            <time dateTime={published}>{post.date}</time>
            {post.readTime ? <> · {post.readTime}</> : null}
          </p>
        </header>

        {post.image ? (
          <div className="mt-8">
            <ResponsiveImage
              src={post.image}
              alt={post.imageAlt || post.title}
              width={1200}
              height={heroHeight(post.image)}
              priority
            />
          </div>
        ) : null}

        <PostBody nodes={nodes} />

        <PostFAQ faq={post.faq} />

        <CTASection />
      </article>

      <RelatedPosts posts={relatedPosts} />

      {postSchemas(post).map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      ))}
    </div>
  );
}
