import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

// Visible breadcrumb (server component). The BreadcrumbList structured data is emitted once as JSON-LD by the
// post page, so this carries no microdata.
export default function Breadcrumb({ items, prefetch }: { items: BreadcrumbItem[]; prefetch?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-600">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex min-w-0 items-center gap-x-2">
              {!last && item.href ? (
                <Link
                  prefetch={prefetch}
                  href={item.href}
                  className="underline-offset-4 transition-colors duration-150 hover:text-zinc-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className="line-clamp-1 text-zinc-700">
                  {item.label}
                </span>
              )}
              {!last && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
