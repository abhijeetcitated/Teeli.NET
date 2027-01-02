'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

// The landing page and journal have their own header and search. Other routes retain their existing navigation.
export default function SiteNavigation({ children }: { children: ReactNode }) {
  const path=usePathname();
  return path === '/' || path === '/blog' || path.startsWith('/blog/') ? null : children;
}
