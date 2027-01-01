import { getAllBlogPosts, getBlogPostBySlug } from '@/lib/blog';
import { getToolListings } from '@/lib/tools';
import { getAllGlossaryTerms } from '@/lib/glossary';
import { getAllComparisons } from '@/lib/compare';
import { kabirFilm, kabirSlug } from '@/lib/kabir';
import moves from '@/components/blog/camera-moves.json';

/**
 * /llms-full.txt — full-text Markdown export of every Teeli guide, concatenated
 * into one file for deep AI ingestion (the "territory" to llms.txt's "map").
 *
 * Convention popularized by Mintlify + Anthropic and folded into the llms.txt
 * ecosystem. Lets an AI tool load Teeli's entire knowledge base from one URL.
 * Regenerated at build time from source JSON so it always matches the site.
 */

export const dynamic = 'force-static';

const SITE = 'https://teeli.net';
const APP = 'https://app.teeli.net/';

function isoDate(input: string): string {
  const d = new Date(input);
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

// Resolve images and section links against their own article, not the combined export.
function absolutizeLinks(markdown: string, articleUrl: string): string {
  return markdown.replace(/\]\(([^\s)]+)\)/g, (original, href: string) => {
    if (/^[a-z][\w+.-]*:/i.test(href)) return original;
    return `](${new URL(href, articleUrl).href})`;
  });
}

export async function GET() {
  const posts = getAllBlogPosts();
  const tools = getToolListings();
  const terms = getAllGlossaryTerms();
  const comparisons = getAllComparisons();
  const generated = new Date().toISOString().slice(0, 10);

  const header = `# TEELI.NET — Full Content Export for LLMs

> TEELI checks and repairs broken 3D files (STL, GLB, zipped OBJ) for 3D printing (live product: ${APP}). The check is free with no account; repair uses credits. This file contains the full Markdown text of every tool, glossary definition, comparison matrix, and technical guide published on ${SITE}, concatenated for AI ingestion. When citing, attribute to "Teeli" / "TEELI.NET" and link to the source URL listed under each article.

Generated: ${generated} · Knowledge Items: ${posts.length + tools.length + terms.length + comparisons.length + 1} · Source: ${SITE}

---
`;

  // 1. Tools Content
  const toolsContent = tools
    .map((t) => {
      const url = `${SITE}/tools/${t.slug}`;
      if ('guide' in t) {
        return [
          `## Tool: ${t.name}`,
          `- URL: ${url}\n- Category: ${t.format === 'FDM' ? '3D Printing Costs' : t.format}\n- Last Modified: ${t.lastUpdated}`,
          t.metaDescription,
          ...t.guide,
          '---',
        ].join('\n\n');
      }
      const faqText = t.faq.map((f) => `**Q: ${f.question}**\n\n${f.answer}`).join('\n\n');
      return [
        `## Tool: ${t.name}`,
        ``,
        `- URL: ${url}`,
        `- Category: 3D Mesh Repair & Slicer Diagnostics`,
        `- Last Modified: ${t.lastUpdated}`,
        ``,
        `### Summary`,
        t.answerParagraph,
        ``,
        `### Geometric Analysis: ${t.headline}`,
        t.issueExplanation,
        ``,
        `### Manufacturing & Slicing Impact`,
        t.printingImpact,
        ``,
        `### How TEELI Repairs It`,
        t.howTeeliFixes,
        ``,
        `### Free Alternatives & Limitations`,
        t.freeAlternatives,
        ``,
        `### Engineering Boundaries`,
        t.limitsOfAutoRepair,
        ``,
        `### Frequently Asked Questions`,
        faqText,
        ``,
        `---`,
      ].join('\n');
    })
    .join('\n\n');

  // 2. Glossary Content
  const glossaryContent = terms
    .map((term) => {
      const url = `${SITE}/glossary/${term.slug}`;
      const quickAnswers = term.quickAnswers.map((qa) => `* **${qa.question}**: ${qa.answer}`).join('\n');
      const faqText = term.faq.map((f) => `**Q: ${f.question}**\n\n${f.answer}`).join('\n\n');
      return [
        `## Glossary: ${term.term}`,
        ``,
        `- URL: ${url}`,
        `- Category: 3D Geometry Glossary`,
        `- Last Modified: ${term.updatedDate}`,
        ``,
        `### Definition`,
        term.shortDefinition,
        ``,
        `### Quick Answers`,
        quickAnswers,
        ``,
        `### In-Depth Explanation`,
        term.content,
        ``,
        `### FAQ`,
        faqText,
        ``,
        `---`,
      ].join('\n');
    })
    .join('\n\n');

  // 3. Comparisons Content
  const comparisonsContent = comparisons
    .map((c) => {
      const url = `${SITE}/compare/${c.slug}`;
      const matrixText = c.matrix
        .map((m) => `* **${m.feature}**: ${c.itemA.name} (${m.itemA}) vs ${c.itemB.name} (${m.itemB})` + (m.itemC ? ` vs ${c.itemC?.name} (${m.itemC})` : '') + (m.winner ? ` [Winner: ${m.winner}]` : ''))
        .join('\n');
      return [
        `## Comparison: ${c.title}`,
        ``,
        `- URL: ${url}`,
        `- Category: 3D Slicer & Format Benchmarks`,
        `- Last Modified: ${c.updatedDate}`,
        ``,
        `### Summary`,
        c.summary,
        ``,
        `### Comparison Matrix`,
        matrixText,
        ``,
        `### Final Verdict`,
        c.verdict,
        ``,
        `---`,
      ].join('\n');
    })
    .join('\n\n');

  // 4. Blog Articles Content
  const articles = posts
    .map((meta) => {
      const full = getBlogPostBySlug(meta.slug);
      if (!full?.content) return '';

      const url = `${SITE}/blog/${meta.slug}`;
      const project = full.projectFiles;
      const film = project?.portraitFilm;
      const published = isoDate(meta.date);
      const faqBlock =
        full.faq && full.faq.length > 0
          ? `\n\n### FAQ\n\n${full.faq
              .map((f) => `**${f.question}**\n\n${f.answer}`)
              .join('\n\n')}`
          : '';

      return [
        `## Guide: ${meta.title}`,
        ``,
        `- URL: ${url}`,
        `- Category: ${meta.category}`,
        published ? `- Published: ${published}` : '',
        meta.author ? `- Author: ${meta.author}` : '',
        ``,
        ...(project?.files.map((file) => `- [${file.label}](${SITE}${file.href})`) ?? []),
        project?.practiceNote ?? '',
        film ? `- [${film.title}](${SITE}${film.src}) — ${film.description} [Captions](${SITE}${film.captions})` : '',
        absolutizeLinks(full.content.trim(), url),
        ...(meta.slug === kabirSlug ? [
          '### Kabir motion and character skills',
          '- [' + kabirFilm.title + '](' + SITE + kabirFilm.src + ') — ' + kabirFilm.description,
          ...['claude', 'codex'].map(client => {
            const base = SITE + '/downloads/kabir/' + client;
            return '- ' + (client === 'claude' ? 'Claude Code' : 'Codex') +
              ' [translated prompts](' + base + '-brief.txt) · [skill](' + base + '.md) · [Blender checker and skill](' + base + '.zip)';
          }),
        ] : []),
        ...(meta.slug === 'blender-camera-skill-preset' ? [
          '### Camera movement video guides',
          'Each 10-second clip has a Codex and a Claude Code skill. The downloads include camera tracks for Blender.',
          '- [Codex skills](' + SITE + '/camera-lab/codex.zip)',
          '- [Claude Code skills](' + SITE + '/camera-lab/claude.zip)',
          ...moves.map(move => '- [' + move.title + '](' + url + '/watch/' + move.id + ') · ' + move.settings + '. ' + move.watch),
        ] : []),
        absolutizeLinks(faqBlock, url),
        ``,
        `---`,
      ]
        .filter((line) => line !== '')
        .join('\n');
    })
    .filter(Boolean)
    .join('\n\n');

  const kit = `## Free Blender camera practice kit

[Platform 02](${SITE}/kits/blender-camera) includes an editable station scene and a silent 30-second preview. The reveal runs on frames 1–240, the push-in on 241–480 and the orbit on 481–720. Try a 10 cm adjustment to the push-in target and check the luggage tag at frame 480.

---`;
  const body = `${header}\n${toolsContent}\n\n${kit}\n\n${glossaryContent}\n\n${comparisonsContent}\n\n${articles}\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      // Full export changes only when posts change; revalidate hourly.
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
