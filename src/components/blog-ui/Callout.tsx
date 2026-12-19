import type { ReactNode } from 'react';

// Light callout card for `:::callout` blocks in post markdown. Server component.
export default function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="my-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-[17px] leading-[1.7] text-zinc-800 sm:p-6">
      {children}
    </div>
  );
}
