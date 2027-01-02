import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getBlogPostBySlug, getAllBlogPosts, getRelatedBlogPosts } from '@/lib/blog';
import { parseMarkdownToAST } from '@/lib/markdown-parser';
import { generateArticleSchema, generateBreadcrumbSchema, imageMimeType } from '@/lib/seo-schema';
import Breadcrumb from '@/components/blog/Breadcrumb';
import FilmGuide, { filmRoutes } from '@/components/blog/FilmGuide';
import { ArticleTools, ReaderRail } from '@/components/blog/ArticleTools';
import { presentation, topics } from '@/components/blog/journal';
import PostBody, { plainText } from '@/components/blog/PostBody';
import { kabirFilm, kabirSlug } from '@/lib/kabir';
import KabirStudy from '@/components/blog/KabirStudy';
import K1Panel from '@/components/blog/K1Panel';
import PortraitFilm from '@/components/blog/PortraitFilm';
import FloorPlanStudy from '@/components/blog/FloorPlanStudy';
import PostFAQ from '@/components/blog/PostFAQ';
import { isoDate } from '@/components/blog/dates';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import CTASection from '@/components/blog-ui/CTASection';
import { primaryButton, secondaryButton, textLink } from '@/components/homepage/styles';
import RelatedPosts from './RelatedPosts';

const ConnectionCheck = dynamic(() => import('@/components/blog/ConnectionCheck'));
const CameraLab = dynamic(() => import('@/components/blog/CameraLab'));
const CharacterLab = dynamic(() => import('@/components/blog/CameraLab').then((mod) => mod.CharacterLab));
const cameraPost = 'blender-camera-skill-preset';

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
      locale: post.language === 'de-DE' ? 'de_DE' : 'en_US',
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

// Only describe a video if the project actually includes a player on this page.
// Any speakable / backstory property on the Article is dropped.
function postSchemas(post: NonNullable<ReturnType<typeof getBlogPostBySlug>>) {
  const canonicalUrl = `https://teeli.net/blog/${post.slug}`;
  const article: Record<string, unknown> = { ...generateArticleSchema(post, canonicalUrl) };
  delete article.speakable;
  delete article.backstory;
  if (post.slug === 'gpt-ada-blender') {
    article.citation = Array.from(
      (post.content ?? '').matchAll(/\]\((https:\/\/(?:[\w-]+\.)*openai\.com\/[^)]+)\)/g),
      (match) => match[1]
    );
  }
  const film = post.projectFiles?.portraitFilm;
  if (film) {
    article.video = {
      '@type': 'VideoObject',
      '@id': canonicalUrl + '#product-film',
      name: film.title,
      description: film.description,
      contentUrl: new URL(film.src, canonicalUrl).href,
      encodingFormat: 'video/mp4',
      width: 720,
      height: 1280,
      thumbnailUrl: new URL(film.poster, canonicalUrl).href,
      uploadDate: film.uploadDate,
      duration: film.duration,
    };
  }
  if (post.slug === kabirSlug) {
    article.video = {
      '@type': 'VideoObject',
      '@id': canonicalUrl + '#motion',
      name: kabirFilm.title,
      description: kabirFilm.description,
      contentUrl: new URL(kabirFilm.src, canonicalUrl).href,
      encodingFormat: 'video/mp4',
      width: 772,
      height: 808,
      thumbnailUrl: new URL(kabirFilm.poster, canonicalUrl).href,
      uploadDate: kabirFilm.uploadDate,
      duration: 'PT' + kabirFilm.seconds + 'S',
    };
  }
  if (post.slug === cameraPost) {
    const moves: { id: string; title: string }[] = JSON.parse(
      readFileSync(join(process.cwd(), 'src/components/blog/camera-moves.json'), 'utf8')
    );
    const guides = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': canonicalUrl + '#camera-lab',
      name: 'Blender camera movement video guides',
      numberOfItems: moves.length,
      itemListElement: moves.map(({ id, title }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: title,
        url: canonicalUrl + '/watch/' + id,
      })),
    };
    return [article, guides, generateBreadcrumbSchema(post)];
  }
  return [article, generateBreadcrumbSchema(post)];
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post || !post.content) {
    notFound();
  }

  const nodes = parseMarkdownToAST(post.content);
  if (filmRoutes.includes('/blog/' + slug)) {
    return (
      <>
        <FilmGuide post={post} nodes={nodes} />
        {postSchemas(post).map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
          />
        ))}
      </>
    );
  }
  const lab = slug === cameraPost;
  const kabir = slug === kabirSlug;
  const introEnd = lab ? nodes.findIndex((node) => node.type === 'toc-marker') : -1;
  const characterEnd = lab
    ? nodes.findIndex((node) => node.type === 'h2' && node.id === 'how-we-made-the-camera-examples')
    : -1;
  if (lab && (introEnd <= 0 || characterEnd <= introEnd)) {
    throw new Error('Check the camera gallery and character section positions in the article.');
  }
  const panelIndex = slug === 'gpt-ada-blender' ? nodes.findIndex((node) => node.type === 'toc-marker') : -1;
  const readBrief = (round: 1 | 2) =>
    readFileSync(join(process.cwd(), 'public', 'downloads', 'k1', `Round-${round}-prompt.txt`), 'utf8').trim();
  const project = post.projectFiles;
  const film = project?.portraitFilm;
  const study = project?.comparison;
  const lesson = post.nextLesson;
  const [nextPost, ...furtherReading] = (lesson?.slugs ?? [])
    .map(getBlogPostBySlug)
    .filter((item): item is NonNullable<typeof item> => Boolean(item && item.slug !== slug));
  const linkedLesson = !project && lesson && nextPost?.slug === lesson.slugs[0] ? nextPost : undefined;
  // Some posts already have three recommendations in addition to their next lesson.
  // Keep that fourth destination in the lesson callout. Each existing link appears once.
  const lessonCard = linkedLesson && furtherReading.length < 3 ? linkedLesson : undefined;
  const relatedPosts = lessonCard
    ? [lessonCard, ...furtherReading]
    : nextPost
    ? furtherReading
    : getRelatedBlogPosts(slug, 3);
  const lessonHash =
    slug === 'blender-camera-movement-product' && linkedLesson?.slug === kabirSlug
      ? '#earlier-camera-test-with-claude-opus-55-and-gpt-63-astra'
      : '';
  const published = isoDate(post.date);
  const view = presentation(post);
  const headings = nodes.flatMap((n) => (n.type === 'h2' ? [{ id: n.id, text: plainText(n.text) }] : []));
  if (lab) headings.unshift({ id: 'camera-lab', text: 'Camera moves' });
  if (kabir) headings.unshift({ id: 'motion', text: 'Watch the test' });

  return (
    <div className="journalReader">
      <article lang={post.language} className={lab || kabir ? 'journalWide' : undefined}>
        {film ? <link rel="preload" as="image" href={film.poster} fetchPriority="high" /> : null}
        <ArticleTools slug={slug} title={post.title} showGuides={view.guides}>
          <Breadcrumb
            prefetch={lab || kabir || film || study || panelIndex >= 0 ? false : undefined}
            items={[
              { label: 'Home', href: '/' },
              { label: 'Blog', href: '/blog' },
              { label: lab ? 'Camera animation' : kabir ? 'Claude vs Astra in Blender' : post.title },
            ]}
          />
        </ArticleTools>

        <header className="readerTitle">
          <div>
            <div className="readLabel">
              {topics[view.topic]} · {view.format}
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
              {post.title}
            </h1>
            {post.excerpt && <div className="readerExcerpt">{post.excerpt}</div>}
            <p className="mt-4 text-sm text-zinc-600">
              {post.language === 'de-DE' ? 'Von' : 'By'}{' '}
              <span className="font-semibold text-zinc-700">{post.author}</span>
              {' · '}
              <time dateTime={published}>
                {post.language === 'de-DE' && published
                  ? new Date(published).toLocaleDateString('de-DE', {
                      timeZone: 'UTC',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : post.date}
              </time>
              {(project || lab || kabir) && post.dateModified ? (
                <>
                  {' '}
                  · Updated{' '}
                  <time dateTime={post.dateModified}>
                    {new Date(post.dateModified).toLocaleDateString('en-US', {
                      timeZone: 'UTC',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </time>
                </>
              ) : null}
              {post.readTime ? (
                <span className={lab || kabir ? 'hidden sm:inline' : undefined}> · {post.readTime}</span>
              ) : null}
            </p>
          </div>
          {post.image && !study && (
            <ResponsiveImage
              src={post.image}
              alt={post.imageAlt || post.title}
              width={1200}
              height={heroHeight(post.image)}
              priority={!film}
            />
          )}
        </header>

        <div className="journalLayout">
          <ReaderRail
            slug={slug}
            headings={headings}
            title={post.language === 'de-DE' ? 'In diesem Artikel' : undefined}
          />
          <div className="readerBody">
            {post.printExample && (
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-4">
                <Link href="/tools/3d-printing-cost-calculator" className={primaryButton}>
                  Open the cost calculator
                </Link>
                <p className="text-sm text-zinc-800">
                  Choose <strong>Load example</strong> →{' '}
                  {post.printExample === 'batch' ? '8-piece order' : 'Vortex wheel'}.
                </p>
              </div>
            )}
            {project && study && post.image ? (
              <FloorPlanStudy
                project={{ ...project, comparison: study }}
                render={post.image}
                renderAlt={post.imageAlt || post.title}
              />
            ) : project && film ? (
              <section
                id="project-files"
                aria-labelledby="project-name"
                className="mt-6 grid scroll-mt-24 grid-cols-[1fr_38%] items-center gap-4 rounded-2xl bg-orange-50 p-4 sm:grid-cols-[1fr_214px] sm:gap-x-7 sm:p-6"
              >
                <div>
                  <p
                    id="project-name"
                    className="text-lg font-bold leading-tight tracking-tight text-zinc-900 sm:text-xl"
                  >
                    {project.name}
                  </p>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-800 sm:text-base">
                    {project.description}
                  </p>
                </div>
                <PortraitFilm film={film} />
                <div className="col-span-2 sm:col-span-1">
                  <div className="flex flex-wrap gap-3 text-center">
                    {project.files.map((file) => (
                      <a key={file.href} href={file.href} download className={primaryButton}>
                        {file.label}
                      </a>
                    ))}
                  </div>
                  {project.practiceNote && (
                    <p className="mt-4 text-sm leading-relaxed text-zinc-700">{project.practiceNote}</p>
                  )}
                </div>
              </section>
            ) : project ? (
              <section
                id="project-files"
                aria-labelledby="project-name"
                className="mt-6 scroll-mt-24 rounded-xl border border-orange-200 bg-orange-50 p-4 sm:p-5"
              >
                <p id="project-name" className="font-semibold text-zinc-900">
                  {project.name}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-700">{project.description}</p>
                <div className="mt-4 flex flex-col gap-3 text-center sm:flex-row">
                  {project.files.map((file, index) => (
                    <a
                      key={file.href}
                      href={file.href}
                      download
                      className={index === 0 ? primaryButton : secondaryButton}
                    >
                      {file.label}
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            {slug === 'blender-mcp-connection-errors' && <ConnectionCheck />}

            {panelIndex >= 0 ? (
              <>
                <PostBody nodes={nodes.slice(0, panelIndex)} />
                <K1Panel prompts={[readBrief(1), readBrief(2)]} />
              </>
            ) : null}
            {kabir ? (
              <KabirStudy nodes={nodes} />
            ) : lab ? (
              <>
                <PostBody nodes={nodes.slice(0, introEnd)} />
                <CameraLab />
                <nav aria-label="Camera tutorial sections" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                  <a className={textLink} href="#how-to-animate-a-camera-in-blender">
                    Camera basics
                  </a>
                  <a className={textLink} href="#ai-camera-movement-prompts-for-codex-and-claude-code">
                    Use the skills
                  </a>
                  <a className={textLink} href="#character-lab">
                    Character skill
                  </a>
                  <a className={textLink} href="#product-framing">
                    Product framing
                  </a>
                </nav>
                <div className="max-w-3xl">
                  <PostBody nodes={nodes.slice(introEnd + 1, characterEnd)} deferSections />
                </div>
                <CharacterLab />
                <div className="max-w-3xl">
                  <PostBody nodes={nodes.slice(characterEnd)} deferSections />
                  <a className={textLink} href="#camera-lab">
                    Back to the camera moves ↑
                  </a>
                </div>
              </>
            ) : (
              <PostBody
                tocTitle={post.language === 'de-DE' ? 'In diesem Artikel' : undefined}
                nodes={(panelIndex >= 0 ? nodes.slice(panelIndex) : nodes).filter((n) => n.type !== 'toc-marker')}
                deferSections={!!film || !!study || panelIndex >= 0}
              />
            )}

            <PostFAQ faq={post.faq} />

            {project ? (
              <a href="#project-files" className={textLink}>
                {study ? 'Compare the plans and download the files ↑' : 'Back to the project downloads ↑'}
              </a>
            ) : lesson && linkedLesson ? (
              <section
                className="mt-12 rounded-xl border border-zinc-200 bg-zinc-50 p-6"
                aria-labelledby="next-lesson"
              >
                <h2 id="next-lesson" className="text-2xl font-bold tracking-tight text-zinc-900">
                  {lesson.question}
                </h2>
                <p className="my-4 leading-relaxed text-zinc-700">{lesson.tip}</p>
                {!lessonCard && (
                  <Link prefetch={false} href={'/blog/' + linkedLesson.slug + lessonHash} className={textLink}>
                    {lesson.anchor} →
                  </Link>
                )}
              </section>
            ) : (
              <CTASection />
            )}
          </div>
        </div>
      </article>

      <RelatedPosts
        heading={post.language === 'de-DE' ? 'Weitere Artikel auf Englisch' : undefined}
        posts={relatedPosts}
        lesson={
          lessonCard && lesson ? { slug: lessonCard.slug, anchor: lesson.anchor, hash: lessonHash } : undefined
        }
      />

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
