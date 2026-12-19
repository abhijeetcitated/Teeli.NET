'use client';

import { useState } from 'react';
import Link from 'next/link';
import { APP_URL, primaryButton } from './styles';

type NavLink = { label: string; href: string };

// The only interactive part of the navbar: the small-screen menu.
export default function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="rounded-lg p-2 text-zinc-900 transition-colors duration-150 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-orange-700"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-16 border-b border-zinc-200 bg-white px-4 pb-4 shadow-sm">
          <ul className="py-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-100"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <a href={APP_URL} className={`${primaryButton} w-full`}>
            Open app
          </a>
        </nav>
      )}
    </div>
  );
}
