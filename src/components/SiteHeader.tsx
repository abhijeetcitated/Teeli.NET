'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

// The navbar itself is a server component passed in as children; this only hides it on /blog,
// which renders its own header.
export default function SiteHeader({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname?.startsWith('/blog')) {
    return null;
  }

  return <>{children}</>;
}
