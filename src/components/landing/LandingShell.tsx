'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { mountLanding } from './interactions';

export default function LandingShell({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return mountLanding(root.current);
  }, []);
  return (
    <div id="top" className="teeliV4" ref={root}>
      {children}
    </div>
  );
}
