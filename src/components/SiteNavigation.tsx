'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

// These pages provide their own navigation.
export default function SiteNavigation({ children }: { children: ReactNode }) {
  const path=usePathname();
  return path === '/' || path === '/portfolio' || path === '/blog' || path.startsWith('/blog/') ? null : children;
}
