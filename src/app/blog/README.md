# Blog

Light-theme, fully server-rendered blog. Posts are JSON files under `content/blog/**` (loaded by `src/lib/blog.ts`).

## Files

- `layout.tsx` — the page's single `<main>` (`pt-16`, under the site navbar from the root layout) plus the site footer.
  Pages under `/blog` must not render another `<main>`.
- `page.tsx` — `/blog`: list of every post (title, date, excerpt, link). No client JS.
- `[slug]/page.tsx` — a post: breadcrumb, H1, meta line, hero image, body, FAQ, CTA, related posts, JSON-LD
  (Article + BreadcrumbList). `<title>` is the post's `metaTitle` (fallback `title`) with no suffix.
- `[slug]/RelatedPosts.tsx` — related post cards.

Components:

- `src/components/blog/PostBody.tsx` — renders the markdown AST from `src/lib/markdown-parser.ts`
  (headings, paragraphs, lists, tables, images, callouts, `:::ai-answer`, table of contents).
- `src/components/blog/PostFAQ.tsx`, `Breadcrumb.tsx`, `dates.ts`
- `src/components/blog-ui/` — `Callout`, `CTASection`, `SmartTable`, `ResponsiveImage`, `VideoPlayer`

All of them are server components. Styling follows the homepage light system (`src/components/homepage/styles.ts`):
white background, zinc text and borders, one orange-700 accent, no gradients, shadows or animations.
