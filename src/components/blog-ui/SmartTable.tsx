import type { ReactNode } from 'react';

interface SmartTableProps {
  headers: ReactNode[];
  rows: ReactNode[][];
}

// Light data table for markdown tables in posts. Server component; cells arrive already rendered.
export default function SmartTable({ headers, rows }: SmartTableProps) {
  if (headers.length === 0) return null;

  return (
    <div className="my-8 overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full border-collapse bg-white text-left text-[15px] sm:text-base">
        <thead className="bg-zinc-50">
          <tr>
            {headers.map((header, i) => (
              <th key={i} scope="col" className="border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-zinc-200 last:border-b-0">
              {row.map((cell, c) => (
                <td key={c} className="px-4 py-3 align-top leading-relaxed text-zinc-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
