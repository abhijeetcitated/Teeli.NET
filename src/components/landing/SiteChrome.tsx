/* eslint-disable @next/next/no-img-element -- Pre-sized local vector artwork. */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LINKEDIN_COMPANY_URL, REDDIT_PROFILE_URL } from '@/lib/social-links';

function ToolItem({
  blog,
  kind,
  name,
  children,
}: {
  blog: boolean;
  kind: 'lab' | 'tool';
  name: string;
  children: ReactNode;
}) {
  if (blog) return <a href={kind === 'lab' ? '/#' + name : '/?tool=' + name + '#tools'}>{children}</a>;
  return <button {...{ ['data-' + kind]: name }}>{children}</button>;
}

export function MainHeader({ blog = false }) {
  return (
    <>
      {' '}
      <svg xmlns="http://www.w3.org/2000/svg" className="defs" aria-hidden="true">
        <symbol id="i-chevron" viewBox="0 0 24 24">
          <path d="m6 9 6 6 6-6" />
        </symbol>
        <symbol id="i-search" viewBox="0 0 24 24">
          <circle cx="10.7" cy="10.7" r="7.6" />
          <path d="m16.5 16.5 4.6 4.6" />
        </symbol>
        <symbol id="i-blocks" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </symbol>
        <symbol id="i-box" viewBox="0 0 24 24">
          <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10" />
        </symbol>
        <symbol id="i-package" viewBox="0 0 24 24">
          <path d="m12 2 10 5.4L12 13 2 7.4zM2 12l10 5.5 10-5.5M2 16.5 12 22l10-5.5" />
        </symbol>
        <symbol id="i-scan" viewBox="0 0 24 24">
          <path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M7 12l3.35 3.35L17 8.7" />
        </symbol>
        <symbol id="i-wire" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.6" />
          <ellipse cx="12" cy="12" rx="4.3" ry="9.6" />
          <path d="M2.5 12h19M4.6 6a17 17 0 0 0 14.8 0M4.6 18a17 17 0 0 1 14.8 0" />
        </symbol>
        <symbol id="i-shade" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.4" />
          <path fill="currentColor" stroke="none" d="M18.8 5.4A9.45 9.45 0 0 1 5 18.4c8.2.6 12-5 13.8-13Z" />
        </symbol>
        <symbol id="i-cross" viewBox="0 0 24 24">
          <path d="M5 5l14 14M19 5 5 19" />
        </symbol>
        <symbol id="i-link" viewBox="0 0 24 24">
          <path d="M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7l2-2" />
        </symbol>
        <symbol id="i-save" viewBox="0 0 24 24">
          <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.4Z" />
        </symbol>
        <symbol id="i-menu" viewBox="0 0 24 24">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </symbol>
        <symbol id="i-wrench" viewBox="0 0 24 24">
          <path d="m21 3-5 5-2-2 4-4a6.5 6.5 0 0 0-8 8L3 17a2.8 2.8 0 0 0 4 4l7-7a6.5 6.5 0 0 0 7-11Z" />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24">
          <path d="m5 12 4.5 4.5L19 7" />
        </symbol>
        <symbol id="i-book" viewBox="0 0 24 24">
          <path d="M12 6c-2-2-6-2-10-1v14c4-1 8-1 10 1 2-2 6-2 10-1V5c-4-1-8-1-10 1v14" />
        </symbol>
        <symbol id="i-film" viewBox="0 0 24 24">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5" />
        </symbol>
        <symbol id="i-mail" viewBox="0 0 24 24">
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m3 6 9 7 9-7" />
        </symbol>
        <symbol id="i-copy" viewBox="0 0 24 24">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M16 4V3a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h1" />
        </symbol>
        <symbol id="i-sparkle" viewBox="0 0 24 24">
          <path d="m10 3 2.3 7L19 12l-6.7 2L10 21l-2.2-7L1 12l6.8-2zM19 2v6m-3-3h6" />
        </symbol>
        <symbol id="i-settings" viewBox="0 0 24 24">
          <path d="M3 7h5m4 0h9M3 17h9m5 0h4" />
          <circle cx="10" cy="7" r="2.4" />
          <circle cx="14.5" cy="17" r="2.4" />
        </symbol>
        <symbol id="i-flag" viewBox="0 0 24 24">
          <path d="M5 22V4q4-2 8 0t8 0v10q-4 2-8 0t-8 0" />
        </symbol>
        <symbol id="i-play" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            stroke="none"
            d="M5.5 4.3c0-1.4 1.1-2.1 2.3-1.4L21 10.6c1.1.6 1.1 2.1 0 2.8L7.8 21c-1.2.7-2.3.1-2.3-1.3z"
          />
        </symbol>
        <symbol id="i-pause" viewBox="0 0 24 24">
          <path strokeWidth="5" d="M7.5 5.5v13m9-13v13" />
        </symbol>
        <symbol id="i-tree" viewBox="0 0 24 24">
          <rect x="8" y="2" width="8" height="6" rx="1.5" />
          <rect x="2" y="16" width="7" height="6" rx="1.5" />
          <rect x="15" y="16" width="7" height="6" rx="1.5" />
          <path d="M12 8v4m-6.5 4v-4h13v4" />
        </symbol>
        <symbol id="i-camera" viewBox="0 0 24 24">
          <rect x="2" y="6" width="14" height="12" rx="2" />
          <path d="m16 10 6-3v10l-6-3z" />
        </symbol>
        <symbol id="i-reels" viewBox="0 0 24 24">
          <rect x="5" y="2" width="14" height="20" rx="3" />
          <path d="m10 9 5 3-5 3z" />
        </symbol>
        <symbol id="i-mic" viewBox="0 0 24 24">
          <rect x="8" y="2" width="8" height="13" rx="4" />
          <path d="M4 11a8 8 0 0 0 16 0m-8 8v3m-4 0h8" />
        </symbol>
        <symbol id="i-compare" viewBox="0 0 24 24">
          <path d="M12 2v20M8 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M16 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4" />
        </symbol>
        <symbol id="i-article" viewBox="0 0 24 24">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8m-8 4h8m-8 4h4" />
        </symbol>
      </svg>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header id="header">
        <div className="wrap topbar">
          <a href={blog ? '/' : '#top'} className="brand" aria-label="Teeli.net home">
            <picture>
              <source media="(min-width:981px)" srcSet="/teeli-header.svg" width="160" height="32" />
              <img alt="TEELI.NET" width="38" height="38" src="/favicon.svg" />
            </picture>
          </a>
          <nav id="nav" aria-label="Main navigation">
            <a href={blog ? '/#solutions' : '#solutions'}>
              <span className="ts-symbol" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-blocks" />
                </svg>
              </span>
              Solutions
            </a>
            <a href={blog ? '/#compare' : '#compare'}>
              <span className="ts-symbol" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-compare" />
                </svg>
              </span>
              Compare AI
            </a>
            <div className="group">
              <button className="navtoggle" aria-expanded="false">
                <span className="ts-symbol" aria-hidden="true">
                  <svg className="ico">
                    <use href="#i-wrench" />
                  </svg>
                </span>
                Free tools{' '}
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </button>
              <div className="drop" hidden>
                <ToolItem kind="lab" name="image-to-3d" blog={blog}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-sparkle" />
                  </svg>
                  Image to 3D brief
                </ToolItem>
                <ToolItem kind="lab" name="rig-check" blog={blog}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-wire" />
                  </svg>
                  Rig check
                </ToolItem>
                <a href={blog ? '/#tools' : '#tools'}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-blocks" />
                  </svg>
                  Free 3D tools
                </a>
                <ToolItem kind="tool" name="check" blog={blog}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-scan" />
                  </svg>
                  3D model checker
                </ToolItem>
                <ToolItem kind="tool" name="repair" blog={blog}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-wrench" />
                  </svg>
                  Mesh repair
                </ToolItem>
                <ToolItem kind="tool" name="convert" blog={blog}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-box" />
                  </svg>
                  File converter
                </ToolItem>
                <Link prefetch={false} href="/tools">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-blocks" />
                  </svg>
                  All free tools
                </Link>
              </div>
            </div>
            <div className="group">
              <button className="navtoggle" aria-expanded="false">
                <span className="ts-symbol" aria-hidden="true">
                  <svg className="ico">
                    <use href="#i-package" />
                  </svg>
                </span>
                Store{' '}
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </button>
              <div className="drop" hidden>
                <a href={blog ? '/?shop=0#assets' : '#assets'} data-shop="0">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-blocks" />
                  </svg>
                  AI &amp; rig kits
                </a>
                <a href={blog ? '/?shop=5#assets' : '#assets'} data-shop="5">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-film" />
                  </svg>
                  Film kits
                </a>
                <a href={blog ? '/?shop=1#assets' : '#assets'} data-shop="1">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-box" />
                  </svg>
                  3D characters
                </a>
                <a href={blog ? '/?shop=2#assets' : '#assets'} data-shop="2">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-package" />
                  </svg>
                  2D characters
                </a>
                <a href={blog ? '/?shop=3#assets' : '#assets'} data-shop="3">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-flag" />
                  </svg>
                  Environments
                </a>
                <a href={blog ? '/?shop=4#assets' : '#assets'} data-shop="4">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-save" />
                  </svg>
                  Saved assets
                </a>
              </div>
            </div>
            <div className="group">
              <button className="navtoggle" aria-expanded="false">
                <span className="ts-symbol" aria-hidden="true">
                  <svg className="ico">
                    <use href="#i-book" />
                  </svg>
                </span>
                Learn{' '}
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </button>
              <div className="drop" hidden>
                <a href={blog ? '/#workflow' : '#workflow'}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-camera" />
                  </svg>
                  Direct a scene
                </a>
                <a href={blog ? '/#planner' : '#planner'}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-tree" />
                  </svg>
                  Video planner
                </a>
                <a href={blog ? '/#film' : '#film'}>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-film" />
                  </svg>
                  Our 18-minute film
                </a>
                <Link prefetch={false} href="/blog/ai-for-blender">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-sparkle" />
                  </svg>
                  AI for Blender
                </Link>
                <a href={blog ? '/?study=1#learn' : '#learn'} data-study="1">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-book" />
                  </svg>
                  Blender skills
                </a>
                <a href={blog ? '/?study=2#learn' : '#learn'} data-study="2">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-copy" />
                  </svg>
                  Prompt library
                </a>
                <a href={blog ? '/?study=3#learn' : '#learn'} data-study="3">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-settings" />
                  </svg>
                  Blender settings
                </a>
                <Link prefetch={false} href="/glossary">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-package" />
                  </svg>
                  Glossary
                </Link>
              </div>
            </div>
            <Link prefetch={false} href="/blog" aria-current={blog ? 'page' : undefined}>
              <span className="ts-symbol" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-article" />
                </svg>
              </span>
              Blog
            </Link>
            <a className="sheet-app" href={blog ? 'https://app.teeli.net' : 'https://app.teeli.net/'}>
              <span className="ts-symbol" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-blocks" />
                </svg>
              </span>
              Open app
            </a>
          </nav>
          <div className="navact">
            <button
              className="round search"
              aria-label="Search Teeli"
              title="Search Teeli (Ctrl or ⌘ K)"
              aria-haspopup="dialog"
            >
              <svg className="ico" aria-hidden="true">
                <use href="#i-search" />
              </svg>
            </button>
            <a href={blog ? 'https://app.teeli.net' : 'https://app.teeli.net/'} className="btn primary openapp">
              Open app{' '}
              <svg className="ico" aria-hidden="true">
                <use href="#i-blocks" />
              </svg>
            </a>
            <button
              className="round mobile"
              type="button"
              aria-expanded="false"
              aria-haspopup="dialog"
              aria-controls="mobile-menu"
              aria-label="Menu"
            >
              <svg className="ico" aria-hidden="true">
                <use href="#i-menu" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <dialog className="teeli-sheet" id="mobile-menu" aria-labelledby="teeli-menu-title">
        <div className="ts-head">
          <span id="teeli-menu-title">Menu</span>
          <button className="ts-close" type="button" aria-label="Close menu">
            <svg className="ico" aria-hidden="true">
              <use href="#i-cross" />
            </svg>
          </button>
        </div>
        <div className="ts-list"></div>
      </dialog>
    </>
  );
}
export function MainFooter({ blog = false }) {
  return (
    <footer>
      <div className="wrap">
        <div className="footgrid">
          <div>
            <a className="brand" href={blog ? '/' : '#top'}>
              <img loading="lazy" src="/teeli-header.svg" width="150" height="30" alt="TEELI.NET" />
            </a>
            <p>
              {blog
                ? 'Check and repair broken 3D files: STL, GLB and zipped OBJ.'
                : 'AI skills, production assets and practical tools for 3D and video creators.'}
            </p>
          </div>
          <div>
            <strong>Tools</strong>
            <a href={blog ? '/#planner' : '#planner'}>Video planner</a>
            <a href={blog ? '/#free-check' : '#free-check'}>Check my file free</a>
            <a href="https://app.teeli.net/check?source=home">3D model checker</a>
            <Link prefetch={false} href="/tools/blender-shot-list">
              Shot list planner
            </Link>
            <Link prefetch={false} href="/tools/dubbing-sync-checker">
              Dubbing sync checker
            </Link>
            <Link prefetch={false} href="/tools/3d-printing-cost-calculator">
              3D printing cost
            </Link>
          </div>
          <div>
            <strong>Store</strong>
            <a href={blog ? '/?shop=0#assets' : '#assets'} data-shop="0">
              Creator kits
            </a>
            <a href={blog ? '/?shop=1#assets' : '#assets'} data-shop="1">
              3D characters
            </a>
            <a href={blog ? '/?shop=2#assets' : '#assets'} data-shop="2">
              2D characters
            </a>
            <a href={blog ? '/?shop=3#assets' : '#assets'} data-shop="3">
              Environments
            </a>
            <a href={blog ? '/#licensing' : '#licensing'}>Licensing</a>
          </div>
          <div>
            <strong>Learn</strong>
            <Link prefetch={false} href="/blog/ai-for-blender">
              AI for Blender
            </Link>
            <Link prefetch={false} href="/blog/blender-camera-skill-preset">
              Camera skills
            </Link>
            <Link prefetch={false} href="/blog/fix-non-manifold-edges-blender">
              Non-manifold edges
            </Link>
            <Link prefetch={false} href="/glossary">
              Glossary
            </Link>
          </div>
          <div>
            <strong>Teeli</strong>
            <Link prefetch={false} href="/company/about">
              About
            </Link>
            <a href={blog ? '/#film' : '#film'}>Our film</a>
            <a href={blog ? '/#blender-animation' : '#blender-animation'}>Blender animation</a>
            <Link prefetch={false} href="/blog">
              Blog
            </Link>
            <Link prefetch={false} href="/contact">
              Contact
            </Link>
            <a href={LINKEDIN_COMPANY_URL}>LinkedIn</a>
            <a href={REDDIT_PROFILE_URL}>Reddit</a>
          </div>
        </div>
        <div className="fine">
          <span>© 2027 Teeli.net</span>
          <Link prefetch={false} href="/privacy">
            Privacy
          </Link>
          <Link prefetch={false} href="/terms">
            Terms
          </Link>
          <Link prefetch={false} href="/cookies">
            Cookies
          </Link>
        </div>
      </div>
    </footer>
  );
}
