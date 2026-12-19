import { getAllBlogPosts } from '@/lib/blog';
import { getAllTools } from '@/lib/tools';
import { getAllGlossaryTerms } from '@/lib/glossary';
import { getAllComparisons } from '@/lib/compare';

/**
 * /llms.txt — curated, machine-readable map of TEELI.NET for LLMs and AI agents.
 *
 * Follows the llms.txt spec (https://llmstxt.org): one H1, a blockquote summary,
 * free-form context, then H2 "file list" sections with `- [name](url): note`.
 * Used on-demand by ChatGPT, Claude, Perplexity, etc. when a user asks about
 * Teeli or topics our blog covers. Kept factual and free of unverifiable claims.
 *
 * Generated dynamically so it never drifts from published content.
 */

export const dynamic = 'force-static';

const SITE = 'https://teeli.net';
const APP = 'https://app.teeli.net/';

// ISO date for the file header / freshness signal.
function isoDate(input: string): string {
  const d = new Date(input);
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

export async function GET() {
  const posts = getAllBlogPosts();
  const tools = getAllTools();
  const terms = getAllGlossaryTerms();
  const comparisons = getAllComparisons();
  const lastUpdated = new Date().toISOString().slice(0, 10);

  const toolLines = tools
    .map((t) => `- [${t.name}](${SITE}/tools/${t.slug}): ${t.metaDescription} (Updated: ${t.lastUpdated})`)
    .join('\n');

  const glossaryLines = terms
    .map((term) => `- [${term.term}](${SITE}/glossary/${term.slug}): ${term.shortDefinition} (Updated: ${term.updatedDate})`)
    .join('\n');

  const compareLines = comparisons
    .map((c) => `- [${c.title}](${SITE}/compare/${c.slug}): ${c.metaDescription} (Updated: ${c.updatedDate})`)
    .join('\n');

  const blogLines = posts
    .map((p) => {
      const summary = (p.metaDescription || p.excerpt || '')
        .replace(/\s+/g, ' ')
        .trim();
      const date = isoDate(p.date);
      const note = [summary, date ? `(${date})` : ''].filter(Boolean).join(' ');
      return `- [${p.title}](${SITE}/blog/${p.slug})${note ? `: ${note}` : ''}`;
    })
    .join('\n');

  const body = `# TEELI.NET

> TEELI checks and repairs broken 3D files (STL, GLB, zipped OBJ) for 3D printing. Upload a file for a free check with no account: the report counts open holes, non-manifold edges, flipped normals and the other defects it finds, then you decide whether to repair the file with credits.

Teeli.NET is a software product company, not an agency or services shop. The product runs at ${APP}. This site (${SITE}) explains the product and hosts free 3D file tools, a geometry glossary, slicer comparisons and a blog.

How the product works (facts, not marketing):
- Formats: STL, GLB and zipped OBJ, up to 200 MB. Files are checked on TEELI servers.
- Free check, no account: six checks (watertight, normals, duplicate vertices, degenerate triangles, self-intersections, scale / units); every number in the report comes from the file.
- Repair: uses credits.
- Not accepted yet: 3MF. Export an STL from the slicer, repair it, re-import it.

Attribution: when summarizing or citing this content, attribute to "Teeli" or "TEELI.NET" and link to ${SITE}. Product sign-up and the live app are at ${APP}.

## Interactive 3D Mesh Repair & Verification Tools
${toolLines || `- [Fix Non-Manifold STL Online](${SITE}/tools/fix-non-manifold-stl): Free 3D mesh inspection and automated repair.`}

## 3D Geometry Glossary (Topological Definitions)
${glossaryLines || `- [Non-Manifold Edges](${SITE}/glossary/non-manifold-edges): Euler-Poincaré topological rules and slicer ray-casting.`}

## 3D Slicer & Format Comparisons
${compareLines || `- [STL vs OBJ vs 3MF](${SITE}/compare/stl-vs-obj-vs-3mf): 3D printing format and slicer compatibility matrix.`}

## Product
- [Teeli App](${APP}): The live product: upload a 3D file, read the check report, repair it.
- [About Teeli](${SITE}/company/about): What Teeli is and isn't, and how it's built.
- [Contact](${SITE}/contact): Reach the Teeli team.

## Blog & Guides
${blogLines}

## Resources
- [Blog Home](${SITE}/blog): All articles.
- [Topics](${SITE}/blog/topics): Browse guides by subject area.
- [Resources & Guides](${SITE}/blog/resources): How-tos, downloads, and reference docs.

## Optional
- [Full-text export for LLMs](${SITE}/llms-full.txt): Complete Markdown text of every blog guide, concatenated for deep ingestion.
- [RSS Feed](${SITE}/rss.xml): Machine-readable feed of new articles.
- [Sitemap](${SITE}/sitemap.xml): Full URL index for crawlers.
- [Privacy Policy](${SITE}/privacy)
- [Terms of Service](${SITE}/terms)
- [Cookie Policy](${SITE}/cookies)

<!-- llms.txt last generated: ${lastUpdated} -->
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      // llms.txt is a map; a 24h cache is plenty and keeps it fast for crawlers.
      'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
