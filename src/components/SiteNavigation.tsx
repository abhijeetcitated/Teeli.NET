'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

// The landing page has its own header and search. Other routes retain their existing navigation.
export default function SiteNavigation({ children }: { children: ReactNode }) {
  return usePathname() === '/' ? null : children;
}
