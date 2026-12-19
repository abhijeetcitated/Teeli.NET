import Link from 'next/link';
import type { ReactNode } from 'react';
import { primaryButton, textLink } from '@/components/homepage/styles';

// Server-rendered renderer for the small markdown subset used in content/glossary/*.json:
// ## / ### headings, paragraphs, "* " and "1. " lists, | tables |, :::callout blocks,
// and inline **bold**, *italic*, `code` and [links](url).

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))/g;

function MdLink({ href, children, className }: { href: string; children: ReactNode; className: string }) {
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function inline(text: string, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const token = match[0];
    const key = `${keyPrefix}-${n++}`;
    if (match[1]) {
      out.push(
        <code key={key} className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-900">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (match[2]) {
      out.push(
        <strong key={key} className="font-semibold text-zinc-900">
          {inline(token.slice(2, -2), key)}
        </strong>,
      );
    } else if (match[3]) {
      out.push(<em key={key}>{inline(token.slice(1, -1), key)}</em>);
    } else {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) ?? [];
      out.push(
        <MdLink key={key} href={href} className={textLink}>
          {inline(label, key)}
        </MdLink>,
      );
    }
    last = start + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const LIST_ITEM = /^(\*|-|\d+\.)\s+/;
const LINK_ONLY = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

function renderTable(lines: string[], key: string) {
  const cells = (line: string) =>
    line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
  const [head, , ...body] = lines;
  return (
    <div key={key} className="my-6 overflow-x-auto">
      <table className="w-full border-collapse border border-zinc-200 bg-white text-left text-sm">
        <thead className="bg-zinc-50">
          <tr>
            {cells(head).map((c, i) => (
              <th key={i} scope="col" className="border border-zinc-200 px-3 py-2 font-semibold text-zinc-900">
                {inline(c, `${key}-h${i}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {cells(row).map((c, i) => (
                <td key={i} className="border border-zinc-200 px-3 py-2 text-zinc-700">
                  {inline(c, `${key}-${r}-${i}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderBlock(block: string, key: string): ReactNode[] {
  const lines = block.split('\n').map((l) => l.trimEnd());
  const first = lines[0].trim();
  const rest = lines.slice(1).join('\n').trim();

  // A heading line may be followed directly by its paragraph in the same block.
  const heading = first.match(/^(#{1,3})\s+(.*)$/);
  if (heading) {
    const level = heading[1].length;
    const node =
      level === 3 ? (
        <h3 key={key} className="mt-8 text-xl font-bold text-zinc-900">
          {inline(heading[2], key)}
        </h3>
      ) : (
        <h2 key={key} className="mt-12 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          {inline(heading[2], key)}
        </h2>
      );
    return rest ? [node, ...renderBlock(rest, `${key}r`)] : [node];
  }

  if (first.startsWith(':::callout')) {
    const body = block
      .replace(/^\s*:::callout/, '')
      .replace(/:::\s*$/, '')
      .trim()
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return [
      <div key={key} className="my-8 rounded-xl border border-zinc-200 bg-zinc-50 p-6">
        {body.map((line, i) => {
          const link = line.match(LINK_ONLY);
          if (link) {
            return (
              <div key={i} className="mt-4">
                <MdLink href={link[2]} className={primaryButton}>
                  {link[1]}
                </MdLink>
              </div>
            );
          }
          return (
            <p key={i} className="text-base leading-relaxed text-zinc-700">
              {inline(line, `${key}-${i}`)}
            </p>
          );
        })}
      </div>,
    ];
  }

  if (first.startsWith('|') && lines.length >= 2 && /^\|?\s*:?-{3,}/.test(lines[1].trim())) {
    return [renderTable(lines, key)];
  }

  if (LIST_ITEM.test(first)) {
    const ordered = /^\d+\./.test(first);
    const items = lines.map((l) => l.trim()).filter(Boolean);
    const ListTag = ordered ? 'ol' : 'ul';
    return [
      <ListTag
        key={key}
        className={`my-5 space-y-2 pl-6 text-base leading-relaxed text-zinc-700 ${ordered ? 'list-decimal' : 'list-disc'} marker:text-zinc-600`}
      >
        {items.map((item, i) => (
          <li key={i}>{inline(item.replace(LIST_ITEM, ''), `${key}-${i}`)}</li>
        ))}
      </ListTag>,
    ];
  }

  return [
    <p key={key} className="mt-5 text-base leading-relaxed text-zinc-700 sm:text-lg">
      {inline(block.trim().replace(/\n/g, ' '), key)}
    </p>,
  ];
}

export default function GlossaryMarkdown({ content }: { content: string }) {
  const raw = content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  // Re-join a :::callout that contains blank lines into one block.
  const blocks: string[] = [];
  for (const b of raw) {
    const open = blocks[blocks.length - 1];
    if (open?.startsWith(':::callout') && !open.endsWith(':::')) {
      blocks[blocks.length - 1] = `${open}\n\n${b}`;
    } else {
      blocks.push(b);
    }
  }
  return <>{blocks.flatMap((block, i) => renderBlock(block, `b${i}`))}</>;
}
