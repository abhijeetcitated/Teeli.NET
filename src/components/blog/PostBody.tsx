import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import type { ReactNode } from 'react';
import preparedImages from '@/lib/ai-blender-images.json';
import type { ContentNode } from '@/lib/markdown-parser';
import { textLink } from '@/components/homepage/styles';
import Callout from '@/components/blog-ui/Callout';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import SmartTable from '@/components/blog-ui/SmartTable';
import VideoPlayer from '@/components/blog-ui/VideoPlayer';

// Server-rendered article body: turns the markdown AST from src/lib/markdown-parser.ts into light-theme HTML.
// Everything here ends up in the initial HTML; there is no client JS.

const imageSizes: Record<string, { width: number; height: number }> = preparedImages;
// Static media URLs have no React Server Component route to prefetch.
const localMedia = /^\/[^?#]+\.(?:webp|avif|jpe?g|png|svg|gif|mp4|webm)(?:[?#]|$)/i;
const localDownload = /^\/downloads\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*$/;

const paragraph = 'mb-5 text-[17px] leading-[1.7] text-zinc-800 sm:text-lg';
const listItem = 'pl-1 text-[17px] leading-[1.7] text-zinc-800 sm:text-lg';

// ---- Inline markdown: **bold**, *italic*, `code`, [text](url) ----
const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\s](?:[^*]*[^*\s])?)\*/g;

export function renderInline(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  let key = 0;
  const re = new RegExp(INLINE.source, 'g');
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const [, bold, code, linkText, href, em] = m;

    if (bold !== undefined) {
      parts.push(
        <strong key={key++} className="font-semibold text-zinc-900">
          {renderInline(bold)}
        </strong>,
      );
    } else if (code !== undefined) {
      parts.push(
        <code key={key++} className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-900">
          {code}
        </code>,
      );
    } else if (linkText !== undefined && href !== undefined) {
      if (href.startsWith('/downloads/')) {
        // Never send file downloads through the client-side router.
        parts.push(localDownload.test(href) ? (
          <a key={key++} href={href} download className={textLink}>
            {renderInline(linkText)}
          </a>
        ) : linkText);
      } else {
        parts.push(
          href.startsWith('/') && !localMedia.test(href) ? (
            <Link key={key++} href={href} className={textLink}>
              {renderInline(linkText)}
            </Link>
          ) : (
            <a
              key={key++}
              href={href}
              className={textLink}
              {...(/^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {renderInline(linkText)}
            </a>
          ),
        );
      }
    } else if (em !== undefined) {
      parts.push(<em key={key++}>{renderInline(em)}</em>);
    }
    last = m.index + m[0].length;
  }

  if (last < text.length) parts.push(text.slice(last));
  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

// Plain-text version of a heading (for the table of contents).
export function plainText(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\*([^*]+)\*/g, '$1');
}

// ---- Tables ----
function splitRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

// The |---|:--:| row under the header.
const SEPARATOR = /^[\s|:-]+$/;

function renderTable(key: number, headers: string[], dataRows: string[][]): ReactNode {
  return (
    <SmartTable
      key={key}
      headers={headers.map((h) => renderInline(h))}
      rows={dataRows.map((row) => row.map((cell) => renderInline(cell)))}
    />
  );
}

// ---- Images: skip local files that do not exist (no broken-image icons in the article) ----
function localFileExists(src: string): boolean {
  if (!src.startsWith('/')) return true;
  const clean = decodeURIComponent(src.split(/[?#]/)[0]);
  if (!/\.[a-z0-9]+$/i.test(clean)) return true; // a route such as /opengraph-image
  try {
    return fs.existsSync(path.join(process.cwd(), 'public', clean));
  } catch {
    return true;
  }
}

function TableOfContents({ headings, title }: { title: string; headings: { id: string; text: string }[] }) {
  return (
    <nav aria-label={title} className="my-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
      <p className="text-sm font-semibold text-zinc-900">{title}</p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] text-zinc-700">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="underline-offset-4 transition-colors duration-150 hover:text-orange-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

type ListNode = Extract<ContentNode, { type: 'icon-list-item' | 'icon-bullet' | 'icon-numbered' }>;

function isListNode(node: ContentNode): node is ListNode {
  return node.type === 'icon-list-item' || node.type === 'icon-bullet' || node.type === 'icon-numbered';
}

function renderNode(node: ContentNode, key: number, headings: { id: string; text: string }[], tocTitle: string): ReactNode {
  switch (node.type) {
    case 'h1':
      // The page header renders the post title as the only <h1>.
      return null;

    case 'toc-marker':
      return headings.length >= 3 ? <TableOfContents title={tocTitle} key={key} headings={headings} /> : null;

    case 'h2':
      return (
        <h2
          key={key}
          id={node.id}
          className="mb-4 mt-12 scroll-mt-20 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
        >
          {renderInline(node.text)}
        </h2>
      );

    case 'h3':
      return (
        <h3 key={key} id={node.id} className="mb-3 mt-8 scroll-mt-20 text-xl font-bold text-zinc-900">
          {renderInline(node.text)}
        </h3>
      );

    case 'code-block':
      return (
        <pre key={key} className="mb-6 max-w-full overflow-x-auto rounded-xl bg-zinc-900 p-4 text-sm leading-6 text-zinc-100">
          <code>{node.text}</code>
        </pre>
      );

    case 'paragraph':
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(node.text)) return <hr key={key} className="my-10 border-zinc-200" />;
      return (
        <p key={key} className={paragraph}>
          {renderInline(node.text)}
        </p>
      );

    case 'bold-paragraph':
      return (
        <p key={key} className={paragraph}>
          {renderInline(node.text)}
        </p>
      );

    case 'link-reference':
      return (
        <p key={key} className="mb-3 break-words text-[15px] leading-relaxed text-zinc-700">
          {renderInline(node.text)}
        </p>
      );

    case 'ai-answer':
      return (
        <div key={key} className="ai-answer-block my-6 rounded-xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
          <p className="text-sm font-semibold text-zinc-900">Short answer</p>
          {node.lines.map((line, i) => (
            <p key={i} className="mt-2 text-[17px] leading-[1.7] text-zinc-800 sm:text-lg">
              {renderInline(line)}
            </p>
          ))}
        </div>
      );

    case 'callout':
      return (
        <Callout key={key}>
          {node.content.split('\n').map((line, i) => (
            <p key={i} className={i > 0 ? 'mt-3' : undefined}>
              {renderInline(line)}
            </p>
          ))}
        </Callout>
      );

    case 'blockquote':
      return (
        <blockquote key={key} className="my-6 border-l-4 border-zinc-300 pl-5 text-[17px] leading-[1.7] text-zinc-700">
          {renderInline(node.content)}
        </blockquote>
      );

    case 'image':
      if (!localFileExists(node.src)) return null;
      return (
        <figure key={key} className="my-8">
          <ResponsiveImage
            src={node.src}
            alt={node.alt}
            width={imageSizes[node.src]?.width}
            height={imageSizes[node.src]?.height ?? (node.src === '/blog/orvene/bottle-cutaway.webp' ? 967 : undefined)}
          />
        </figure>
      );

    case 'svg-illustration':
      return (
        <figure key={key} className="my-8">
          <ResponsiveImage
            src="/blog/illustrations/rendering-tools-overview.svg"
            alt="Comparison of popular 3D rendering tools including KeyShot, Blender Cycles, Adobe Substance 3D, NVIDIA Omniverse, and V-Ray Corona"
            width={750}
            height={562}
            className="mx-auto h-auto w-full max-w-[750px] rounded-xl border border-zinc-200 bg-white"
          />
        </figure>
      );

    case 'video': {
      if (!localFileExists(node.src)) return null;
      const base = node.src.replace(/\.(?:mp4|mov|webm)$/i, '');
      const local = base.startsWith('/blog/');
      const poster = node.poster ?? (local && localFileExists(base + '.webp') ? base + '.webp' : undefined);
      const captions = local && localFileExists(base + '.vtt') ? base + '.vtt' : undefined;
      return <VideoPlayer key={key} src={node.src} poster={poster} title={node.alt} captions={captions} />;
    }

    case 'youtube':
      return <VideoPlayer key={key} src={node.src} />;

    case 'table-smart': {
      const [head, ...rest] = node.rows;
      if (!head) return null;
      const body = rest.filter((row) => !SEPARATOR.test(row));
      return renderTable(key, splitRow(head), body.map(splitRow));
    }

    case 'table-fallback':
      return renderTable(key, node.headers, node.dataRows);

    case 'script':
      // Inline scripts from content are not rendered; structured data comes from the page only.
      return null;

    default:
      return null;
  }
}

function renderList(nodes: ListNode[], key: number): ReactNode {
  const numbered = nodes[0].type === 'icon-numbered';
  const items = nodes.map((node, i) => (
    <li
      key={i}
      className={listItem}
      value={node.type === 'icon-numbered' ? node.number : undefined}
    >
      {renderInline(node.content)}
    </li>
  ));

  return numbered ? (
    <ol key={key} className="mb-6 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-zinc-600">
      {items}
    </ol>
  ) : (
    <ul key={key} className="mb-6 list-disc space-y-2 pl-6 marker:text-zinc-500">
      {items}
    </ul>
  );
}

export default function PostBody({ nodes, deferSections = false, tocTitle = 'On this page' }: { tocTitle?: string; nodes: ContentNode[]; deferSections?: boolean }) {
  const headings = nodes
    .filter((n): n is Extract<ContentNode, { type: 'h2' }> => n.type === 'h2')
    .map((n) => ({ id: n.id, text: plainText(n.text) }));

  const sections: ReactNode[][] = [[]];
  let out = sections[0];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (deferSections && node.type === 'h2') {
      out = [];
      sections.push(out);
    }
    if (isListNode(node)) {
      // Group consecutive list items of the same kind (bulleted / numbered) into one list.
      const kind = node.type === 'icon-numbered';
      const group: ListNode[] = [node];
      while (i + 1 < nodes.length) {
        const next = nodes[i + 1];
        if (!isListNode(next) || (next.type === 'icon-numbered') !== kind) break;
        group.push(next);
        i++;
      }
      out.push(renderList(group, i));
    } else {
      out.push(renderNode(node, i, headings, tocTitle));
    }
  }

  // Leave the introduction and contents immediately visible. Keep every section in the HTML.
  return (
    <div className="mt-8 articleCopy">
      {sections[0]}
      {sections.slice(1).map((section, i) => (
        <section key={i} style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 1000px' }}>
          {section}
        </section>
      ))}
    </div>
  );
}
