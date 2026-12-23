import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Footer from '@/components/FooterOptimized';
import { textLink } from '@/components/homepage/styles';
import ToolUploadDropzone from '@/components/tools/ToolUploadDropzone';
import ExampleActions from '@/components/ExampleActions';
import VortexPractice from '@/components/tools/VortexPractice';
import { getAllTools, getToolBySlug, type ToolComparisonRow, type ToolPage, type ToolSection } from '@/lib/tools';

export async function generateStaticParams() {
  const tools = getAllTools();
  return tools.map((t) => ({
    slug: t.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: 'Tool Not Found',
      description: 'The requested 3D repair tool could not be found.',
    };
  }

  const url = `https://teeli.net/tools/${tool.slug}`;

  return {
    title: tool.metaTitle,
    description: tool.metaDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: tool.metaTitle,
      description: tool.metaDescription,
      url: url,
      siteName: 'TEELI.NET',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.metaTitle,
      description: tool.metaDescription,
    },
  };
}

// Shared light styles for this template.
const h2 = 'text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl';
const h3 = 'text-base font-bold text-zinc-900';
const lead = 'mt-4 text-base leading-relaxed text-zinc-700 sm:text-lg';
const card = 'rounded-xl border border-zinc-200 bg-zinc-50 p-5';
const sectionClass = 'border-t border-zinc-200 pt-10';
const th = 'border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900';
const td = 'px-4 py-3 align-top';

// A row, column or cell about money (prices, plans, per-month fees) is not rendered on tool pages.
const PRICE_PATTERN = /\$|€|£|\bprice\b|\bpricing\b|\bcost\b|per month|\/mo\b|\bplans?\b|subscription/i;
const isPriceText = (text: string | undefined) => !!text && PRICE_PATTERN.test(text);

function Table({ columns, rows }: { columns: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-zinc-50">
          <tr>
            {columns.map((column, idx) => (
              <th key={idx} scope="col" className={th}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 text-zinc-700">
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {row.map((cell, cellIdx) =>
                cellIdx === 0 ? (
                  <th key={cellIdx} scope="row" className={`${td} font-semibold text-zinc-900`}>
                    {cell}
                  </th>
                ) : (
                  <td key={cellIdx} className={td}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  // Schema: SoftwareApplication (no Offer) + Article + BreadcrumbList. The FAQ stays visible text only.
  const pageUrl = `https://teeli.net/tools/${tool.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#app`,
        name: tool.name,
        applicationCategory: 'DesignApplication',
        applicationSubCategory: '3D mesh repair',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires a current web browser',
        url: pageUrl,
        description: tool.metaDescription,
        dateModified: tool.lastUpdated,
        publisher: { '@id': 'https://teeli.net/#organization' },
      },
      {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: tool.headline,
        description: tool.metaDescription,
        image: 'https://teeli.net/opengraph-image',
        dateModified: tool.lastUpdated,
        author: tool.author
          ? { '@type': 'Person', name: tool.author.name, ...(tool.author.url && { url: tool.author.url }) }
          : { '@id': 'https://teeli.net/#organization' },
        publisher: { '@id': 'https://teeli.net/#organization' },
        mainEntityOfPage: pageUrl,
        inLanguage: 'en-US',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://teeli.net/' },
          { '@type': 'ListItem', position: 2, name: 'Tools', item: 'https://teeli.net/tools' },
          { '@type': 'ListItem', position: 3, name: tool.name, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="min-h-screen bg-white pt-16 text-zinc-700">
        <article className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-zinc-600">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" prefetch={tool.slug === 'fix-non-manifold-stl' ? false : undefined} className="transition-colors duration-150 hover:text-orange-800">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/tools" prefetch={tool.slug === 'fix-non-manifold-stl' ? false : undefined} className="transition-colors duration-150 hover:text-orange-800">
                  Tools
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-zinc-900">
                {tool.name}
              </li>
            </ol>
          </nav>

          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
            {tool.headline}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-700 sm:text-lg">{tool.answerParagraph}</p>

          <ToolUploadDropzone slug={tool.slug} sizeCapMB={tool.trustStrip.sizeCapMB} />
          {tool.slug === 'fix-non-manifold-stl' && (
            <ExampleActions example="vortex">
              <VortexPractice />
            </ExampleActions>
          )}

          <div
            className="mt-12 max-w-4xl space-y-14"
            style={tool.slug === 'fix-non-manifold-stl'
              ? { contentVisibility: 'auto', containIntrinsicSize: 'auto 2600px' }
              : undefined}
          >
            {tool.layout ? (
              tool.layout.map((section) => <LayoutSection key={section.id} tool={tool} section={section} />)
            ) : (
              <DefaultSections tool={tool} />
            )}

            <section aria-labelledby="faq-title" className={sectionClass}>
              <h2 id="faq-title" className={h2}>
                Questions
              </h2>
              <div className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
                {tool.faq.map((item, idx) => (
                  <details key={idx} className="py-4">
                    <summary className="cursor-pointer text-base font-semibold text-zinc-900 transition-colors duration-150 hover:text-orange-700">
                      {item.question}
                    </summary>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-700">{item.answer}</p>
                    {item.bulletPoints && item.bulletPoints.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-700">
                        {item.bulletPoints.map((bp, bpIdx) => (
                          <li key={bpIdx}>{bp}</li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))}
              </div>
            </section>

            <section aria-labelledby="related-title" className={sectionClass}>
              <h2 id="related-title" className="text-lg font-bold text-zinc-900">
                Related tools and guides
              </h2>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                {tool.relatedPages.map((pg) => (
                  <li key={pg.href}>
                    <Link href={pg.href} className={textLink}>
                      {pg.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <p className="border-t border-zinc-200 pt-6 text-sm text-zinc-600">
              {tool.author && (
                <>
                  By{' '}
                  {tool.author.url ? (
                    <a href={tool.author.url} className={textLink}>
                      {tool.author.name}
                    </a>
                  ) : (
                    tool.author.name
                  )}
                  {tool.author.role && `, ${tool.author.role}`} ·{' '}
                </>
              )}
              Last updated <time dateTime={tool.lastUpdated}>{tool.lastUpdated}</time>
            </p>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

// The default section set (the non-manifold page, which has no `layout`).
function DefaultSections({ tool }: { tool: ToolPage }) {
  return (
    <>
      <section className={sectionClass}>
        <h2 className={h2}>What is non-manifold geometry in 3D printing?</h2>
        <p className={lead}>{tool.issueExplanation}</p>

        {tool.issueKeyPoints && tool.issueKeyPoints.length > 0 && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tool.issueKeyPoints.map((pt, idx) => (
              <div key={idx} className={card}>
                <h3 className={h3}>{pt.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{pt.text}</p>
              </div>
            ))}
          </div>
        )}

        {tool.issueCards && tool.issueCards.length > 0 && (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {tool.issueCards.map((c, idx) => (
              <div key={idx} className={card}>
                <h3 className={h3}>{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{c.desc}</p>
              </div>
            ))}
          </div>
        )}

        {tool.defectsTable && tool.defectsTable.length > 0 && (
          <div className="mt-8">
            <h3 className={h3}>Types of non-manifold defects</h3>
            <Table
              columns={['Defect', 'Condition', 'What the slicer sees', 'Print failure', 'TEELI repair']}
              rows={tool.defectsTable.map((row) => [row.defect, row.condition, row.raycast, row.physicalImpact, row.fix])}
            />
          </div>
        )}

        {tool.mathExplanation && (
          <div className={`${card} mt-8`}>
            <h3 className={h3}>The Euler characteristic of a closed mesh</h3>
            <p className="mt-2 font-mono text-sm text-zinc-900">V − E + F = 2(1 − g) and 3F = 2E</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-700">{tool.mathExplanation}</p>
          </div>
        )}

        <p className="mt-6 text-sm">
          <Link href="/glossary/non-manifold-edges" className={textLink}>
            Non-manifold edges explained
          </Link>
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={h2}>Why does non-manifold geometry break 3D printing?</h2>
        <p className={lead}>{tool.printingImpact}</p>

        {tool.printingFailures && tool.printingFailures.length > 0 && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tool.printingFailures.map((fail, idx) => (
              <div key={idx} className={card}>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">{fail.badge}</p>
                <h3 className={`${h3} mt-1`}>{fail.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{fail.desc}</p>
              </div>
            ))}
          </div>
        )}

        {tool.slicerTable && tool.slicerTable.length > 0 && (
          <div className="mt-8">
            <h3 className={h3}>How slicers report and repair it</h3>
            <Table
              columns={['Slicer', 'Warning shown', 'Default behaviour', 'Built-in repair', 'Limitations']}
              rows={tool.slicerTable.map((row) => [row.slicer, row.dialog, row.behavior, row.nativeTool, row.limitations])}
            />
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className={h2}>How TEELI repairs the mesh</h2>
        <p className={lead}>{tool.howTeeliFixes}</p>

        {tool.repairSteps && tool.repairSteps.length > 0 && (
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {tool.repairSteps.map((s, idx) => (
              <li key={idx} className={card}>
                <p className="text-sm font-bold text-orange-700">{s.step}</p>
                <h3 className={`${h3} mt-1`}>{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{s.desc}</p>
                {s.bulletPoints && s.bulletPoints.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-700">
                    {s.bulletPoints.map((bp, bIdx) => (
                      <li key={bIdx}>{bp}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}

        {tool.verificationTable && tool.verificationTable.length > 0 && (
          <div className="mt-8">
            <h3 className={h3}>Before and after repair</h3>
            <VerificationTable tool={tool} />
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className={h2}>Free alternatives compared</h2>
        <p className={lead}>{tool.freeAlternatives}</p>

        <ComparisonMatrix tool={tool} />

        {tool.freeAlternativeGuides && tool.freeAlternativeGuides.length > 0 && (
          <div className="mt-8">
            <h3 className={h3}>Step-by-step repair in free desktop tools</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {tool.freeAlternativeGuides.map((guide, idx) => (
                <div key={idx} className={card}>
                  <h4 className="text-sm font-bold text-zinc-900">{guide.tool}</h4>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-zinc-600">{guide.badge}</p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-700">
                    {guide.steps.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className={h2}>When automatic repair is not enough</h2>
        <p className={lead}>{tool.limitsOfAutoRepair}</p>

        {tool.limitsKeyPoints && tool.limitsKeyPoints.length > 0 && (
          <ul className="mt-6 space-y-3">
            {tool.limitsKeyPoints.map((pt, idx) => (
              <li key={idx} className={`${card} text-sm leading-relaxed`}>
                <strong className="font-semibold text-zinc-900">{pt.label}:</strong> {pt.text}
              </li>
            ))}
          </ul>
        )}

        {tool.limitsTable && tool.limitsTable.length > 0 && (
          <div className="mt-8">
            <h3 className={h3}>Cases that need a manual fix</h3>
            <Table
              columns={['Mesh problem', 'Why automatic repair fails', 'Manual fix', 'Software']}
              rows={tool.limitsTable.map((row) => [row.scenario, row.whyFails, row.manualFix, row.tool])}
            />
          </div>
        )}
      </section>
    </>
  );
}

const DEFAULT_VERIFICATION_COLUMNS = ['Check', 'Uploaded file', 'After TEELI repair', 'Effect in the slicer'];

function VerificationTable({ tool }: { tool: ToolPage }) {
  if (!tool.verificationTable || tool.verificationTable.length === 0) return null;
  const columns = tool.verificationColumns ?? DEFAULT_VERIFICATION_COLUMNS;
  return (
    <>
      <Table columns={columns} rows={tool.verificationTable.map((v) => [v.metric, v.before, v.after, v.impact])} />
      {tool.verificationCaption && <p className="mt-2 text-sm text-zinc-600">{tool.verificationCaption}</p>}
    </>
  );
}

// The price column is never shown (no price tables on the site); one sentence says repair uses credits.
const DEFAULT_COMPARISON_COLUMNS: { key: keyof ToolComparisonRow; label: string }[] = [
  { key: 'tool', label: 'Tool' },
  { key: 'type', label: 'Type' },
  { key: 'macLinuxSupport', label: 'Mac and Linux support' },
  { key: 'preservesPainting', label: 'Keeps colour and UVs' },
  { key: 'status2026', label: 'Status in 2026' },
];

function ComparisonMatrix({ tool }: { tool: ToolPage }) {
  if (!tool.comparisonMatrix || tool.comparisonMatrix.length === 0) return null;
  const columns = (tool.comparisonColumns ?? DEFAULT_COMPARISON_COLUMNS).filter(
    (column) => column.key !== 'price' && !isPriceText(column.label),
  );
  return (
    <>
      <Table
        columns={columns.map((column) => column.label)}
        rows={tool.comparisonMatrix.map((row) => columns.map((column) => row[column.key] ?? ''))}
      />
      <p className="mt-2 text-sm text-zinc-600">With TEELI the check is free and repair uses credits.</p>
    </>
  );
}

// A question-led section from `tool.layout`: answer paragraphs first, then the optional table,
// note, embedded structured block and external sources.
function LayoutSection({ tool, section }: { tool: ToolPage; section: ToolSection }) {
  const paragraphs = [...(section.text ?? []).map((key) => tool[key]), ...(section.paragraphs ?? [])];
  const table = section.table;
  const keptColumns = table ? table.columns.map((column, idx) => ({ column, idx })).filter(({ column }) => !isPriceText(column)) : [];
  const keptRows = table ? table.rows.filter((row) => !row.some((cell) => /\$|€|£|per month|\/mo\b/i.test(cell)) && !isPriceText(row[0])) : [];

  return (
    <section id={section.id} className={sectionClass}>
      {section.eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-wider text-zinc-600">{section.eyebrow}</p>}
      <h2 className={h2}>{section.heading}</h2>
      {paragraphs.map((text, idx) => (
        <p key={idx} className={idx === 0 ? lead : 'mt-4 text-base leading-relaxed text-zinc-700'}>
          {text}
        </p>
      ))}

      {tool.slug === 'fix-non-manifold-stl' && section.id === 'blender' && (
        <p className="mt-4">
          <Link href="/blog/fix-non-manifold-edges-blender" className={textLink}>
            Follow the wheel repair from edge selection to the final slice
          </Link>
        </p>
      )}

      {table && keptRows.length > 0 && (
        <Table
          columns={keptColumns.map(({ column }) => column)}
          rows={keptRows.map((row) => keptColumns.map(({ idx }) => row[idx] ?? ''))}
        />
      )}
      {section.note && <p className="mt-2 text-sm text-zinc-600">{section.note}</p>}

      {section.embed === 'verificationTable' && <VerificationTable tool={tool} />}
      {section.embed === 'comparisonMatrix' && <ComparisonMatrix tool={tool} />}

      {section.sources && section.sources.length > 0 && (
        <p className="mt-4 text-sm text-zinc-600">
          Sources:{' '}
          {section.sources.map((source, idx) => (
            <span key={source.href}>
              {idx > 0 && ' · '}
              <a href={source.href} target="_blank" rel="noopener noreferrer" className={textLink}>
                {source.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
