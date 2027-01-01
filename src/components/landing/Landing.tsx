/* eslint-disable @next/next/no-img-element -- Pre-sized local WebP variants and vector artwork use native source selection. */
import Link from 'next/link';
import { LINKEDIN_COMPANY_URL, REDDIT_PROFILE_URL } from '@/lib/social-links';
import LandingShell from './LandingShell';
import MeshCheck from './MeshCheck';
import './landing.css';

export default function Landing() {
  return (
    <LandingShell>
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
          <a href="#top" className="brand" aria-label="Teeli.net home">
            <picture>
              <source media="(max-width:980px)" srcSet="/favicon.svg" width="38" height="38" />
              <img alt="" width="160" height="32" src="/teeli-header.svg" />
            </picture>
          </a>
          <nav id="nav" aria-label="Main navigation">
            <a href="#solutions">
              <span className="ts-symbol" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-blocks" />
                </svg>
              </span>
              Solutions
            </a>
            <a href="#compare">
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
                <button data-lab="image-to-3d">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-sparkle" />
                  </svg>
                  Image to 3D brief
                </button>
                <button data-lab="rig-check">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-wire" />
                  </svg>
                  Rig check
                </button>
                <a href="#tools">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-blocks" />
                  </svg>
                  Free 3D tools
                </a>
                <button data-tool="check">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-scan" />
                  </svg>
                  3D model checker
                </button>
                <button data-tool="repair">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-wrench" />
                  </svg>
                  Mesh repair
                </button>
                <button data-tool="convert">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-box" />
                  </svg>
                  File converter
                </button>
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
                <a href="#assets" data-shop="0">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-blocks" />
                  </svg>
                  AI &amp; rig kits
                </a>
                <a href="#assets" data-shop="5">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-film" />
                  </svg>
                  Film kits
                </a>
                <a href="#assets" data-shop="1">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-box" />
                  </svg>
                  3D characters
                </a>
                <a href="#assets" data-shop="2">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-package" />
                  </svg>
                  2D characters
                </a>
                <a href="#assets" data-shop="3">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-flag" />
                  </svg>
                  Environments
                </a>
                <a href="#assets" data-shop="4">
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
                <a href="#workflow">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-camera" />
                  </svg>
                  Direct a scene
                </a>
                <a href="#planner">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-tree" />
                  </svg>
                  Video planner
                </a>
                <a href="#film">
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
                <a href="#learn" data-study="1">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-book" />
                  </svg>
                  Blender skills
                </a>
                <a href="#learn" data-study="2">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-copy" />
                  </svg>
                  Prompt library
                </a>
                <a href="#learn" data-study="3">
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
            <Link prefetch={false} href="/blog">
              <span className="ts-symbol" aria-hidden="true">
                <svg className="ico">
                  <use href="#i-article" />
                </svg>
              </span>
              Blog
            </Link>
            <a className="sheet-app" href="https://app.teeli.net/">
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
            <a href="https://app.teeli.net/" className="btn primary openapp">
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
      <main id="main">
        <section className="hero" aria-labelledby="main-title">
          <div className="wrap hero-inner">
            <div className="intro">
              <div className="hero-note">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-film" />
                </svg>{' '}
                AI tools for 3D &amp; video
              </div>
              <h1 id="main-title">
                One image.
                <br />
                <span>Every shot.</span>
              </h1>
              <p>
                Start with a character reference. Build a 3D brief, check how the rig moves and keep the same face
                from the first shot to the last.
              </p>
              <div className="actions">
                <button className="btn primary" data-lab="image-to-3d">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-sparkle" />
                  </svg>
                  Free 3D brief
                </button>
                <a className="btn secondary" href="#planner">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-film" />
                  </svg>
                  Plan my video
                </a>
              </div>
              <div className="spec">
                Have a 3D file?{' '}
                <a className="textlink" href="#free-check">
                  Check it for free
                </a>
              </div>
            </div>
            <div className="visual">
              <div className="coast">
                <img
                  src="/landing/v4/world-1536.webp"
                  srcSet="/landing/v4/world-900.webp 900w, /landing/v4/world-1536.webp 1536w"
                  sizes="(max-width:760px) 100vw, (max-width:1480px) 56vw, 835px"
                  fetchPriority="high"
                  alt="Finn the fox races a steam train on a tiny lighthouse island, carrying a sealed letter"
                  width="1536"
                  height="1024"
                  id="color-photo"
                />
                <img
                  alt="The coastal railway environment without the main character"
                  width="1536"
                  height="1024"
                  id="set-photo"
                  hidden
                />
                <img
                  alt="Wireframe study of the coastal railway set"
                  width="1536"
                  height="1024"
                  id="wire-photo"
                  hidden
                />
              </div>
              <div className="modes" role="group" aria-label="Explore the scene layers">
                <button aria-pressed="true" data-mode="color">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-shade" />
                  </svg>
                  Full scene
                </button>
                <button aria-pressed="false" data-mode="set">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-box" />
                  </svg>
                  Set only
                </button>
                <button aria-pressed="false" data-mode="mesh">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-wire" />
                  </svg>
                  Wireframe
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap block paths" id="solutions">
          <div className="headrow">
            <h2>What are you working on?</h2>
          </div>
          <div className="pathgrid">
            <button aria-haspopup="dialog" data-lab="image-to-3d" className="route">
              <span className="thumb">
                <img loading="lazy" src="/landing/v4/reference.webp" alt="" width="720" height="478" />
              </span>
              <strong>Image to 3D</strong>
              <span>Keep the details that make your character recognisable.</span>
              <b>Build a free brief</b>
            </button>
            <button aria-haspopup="dialog" data-lab="rig-check" className="route">
              <span className="thumb">
                <img loading="lazy" src="/landing/v4/stride.webp" alt="" width="720" height="478" />
              </span>
              <strong>Test a character rig</strong>
              <span>Catch sliding feet, stiff fingers and broken elbows before a full scene.</span>
              <b>Check my rig</b>
            </button>
            <a href="#compare" className="route">
              <span className="thumb">
                <img loading="lazy" src="/landing/v4/compare.webp" alt="" width="720" height="478" />
              </span>
              <strong>Compare AI models</strong>
              <span>See how Opus and Astra handled a speaking face and a moving cast.</span>
              <b>See the tests</b>
            </a>
            <a href="#planner" className="route">
              <span className="thumb">
                <img loading="lazy" src="/landing/v4/filmcam.webp" alt="" width="720" height="478" />
              </span>
              <strong>Plan video costs</strong>
              <span>See how many credits you risk when one shot takes several tries.</span>
              <b>Estimate retries</b>
            </a>
          </div>
        </section>

        <section className="evidence" id="compare">
          <div className="wrap">
            <div className="headrow">
              <h2>What changed in the shot?</h2>
              <div className="options" role="group" aria-label="Studio comparisons">
                <button data-studycase="0" aria-pressed="true">
                  Character rigs
                </button>
                <button data-studycase="1" aria-pressed="false">
                  Product video
                </button>
                <button data-studycase="2" aria-pressed="false">
                  AI setup
                </button>
              </div>
            </div>
            <div id="casecontent" aria-live="polite"></div>
          </div>
        </section>

        <section className="wrap block shop" id="assets" aria-labelledby="shop-title">
          <div className="headrow">
            <h2 id="shop-title">Creator kits &amp; assets</h2>
            <a className="more" href="#licensing">
              Pricing &amp; licensing
            </a>
          </div>
          <p className="lead">
            Try a free sample. Kits, characters and locations are previews. Ask about availability and pricing.
          </p>
          <div className="options" role="group" aria-label="Filter assets">
            <button data-collection="0" aria-pressed="true">
              AI &amp; rig kits
            </button>
            <button data-collection="5" aria-pressed="false">
              Film kits
            </button>
            <button data-collection="1" aria-pressed="false">
              3D characters
            </button>
            <button data-collection="2" aria-pressed="false">
              2D characters
            </button>
            <button data-collection="3" aria-pressed="false">
              Environments
            </button>
            <button data-collection="4" aria-pressed="false">
              <svg className="ico" aria-hidden="true">
                <use href="#i-save" />
              </svg>
              Saved
            </button>
          </div>
          <div className="products" id="products" aria-live="polite"></div>
        </section>

        <section id="workflow" className="wrap block storyboard">
          <div className="headrow">
            <h2>One scene, four camera choices</h2>
            <button className="more" id="view-direction">
              <svg className="ico" aria-hidden="true">
                <use href="#i-copy" />
              </svg>{' '}
              Get the scene prompt
            </button>
          </div>
          <p className="lead">
            A fresh prompt can change a face, a costume or the whole street. Reuse one rig and one set, then choose
            what each shot reveals.
          </p>
          <div className="movie-demo">
            <div className="movie">
              <div className="screen">
                <img
                  id="filmframe"
                  src="/landing/v4/cut-0.webp"
                  loading="lazy"
                  width="832"
                  height="466"
                  alt="Finn runs toward a red train on a seaside bridge."
                />
                <div className="movie-title">
                  <span>
                    <svg className="ico" aria-hidden="true">
                      <use href="#i-film" />
                    </svg>
                    The Last Letter
                  </span>
                  <span>Concept storyboard</span>
                </div>
                <div className="movie-controls">
                  <button className="round play" aria-label="Play storyboard">
                    <svg className="ico" aria-hidden="true">
                      <use href="#i-play" />
                    </svg>
                  </button>
                  <time id="counter">00:00</time>
                  <input
                    aria-label="Storyboard position"
                    id="seek"
                    type="range"
                    min="0"
                    max="12"
                    defaultValue="0"
                    step="0.05"
                  />
                  <time>00:12</time>
                </div>
              </div>
            </div>
            <div className="beats">
              <div className="beats-title">
                <b>Director’s notes</b>
                <small>12s · 24 fps</small>
              </div>
              <button className="beat" data-cut="0" aria-pressed="true">
                <img loading="lazy" src="/landing/v4/small-0.webp" alt="" width="98" height="55" />
                <span>
                  <strong>Establish the stakes</strong>
                  <small data-name="Wide">Wide · 24 mm</small>
                </span>
                <time>00:00</time>
              </button>
              <button className="beat" data-cut="1" aria-pressed="false">
                <img loading="lazy" src="/landing/v4/small-1.webp" alt="" width="98" height="55" />
                <span>
                  <strong>Stay with the chase</strong>
                  <small data-name="Side track">Side track · 35 mm</small>
                </span>
                <time>00:03</time>
              </button>
              <button className="beat" data-cut="2" aria-pressed="false">
                <img loading="lazy" src="/landing/v4/small-2.webp" alt="" width="98" height="55" />
                <span>
                  <strong>Show the decision</strong>
                  <small data-name="Insert">Insert · 85 mm</small>
                </span>
                <time>00:06</time>
              </button>
              <button className="beat" data-cut="3" aria-pressed="false">
                <img loading="lazy" src="/landing/v4/small-3.webp" alt="" width="98" height="55" />
                <span>
                  <strong>Give the ending room</strong>
                  <small data-name="Close-up">Close-up · 65 mm</small>
                </span>
                <time>00:08</time>
              </button>
            </div>
            <div className="director">
              <div className="timecode">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-camera" />
                </svg>
                <span id="cue">00:00 – 00:03</span>
              </div>
              <p id="direction">
                Finn has one letter left. The last train is already at the bridge. Keep both in frame so the
                deadline is clear without dialogue.
              </p>
              <button className="more" id="fix-shot">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-wrench" />
                </svg>
                Fix this shot
              </button>
            </div>
          </div>
        </section>

        <section className="flow" id="pipeline">
          <div className="wrap pipeline">
            <div className="how">
              <div className="hero-note">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-tree" />
                </svg>
                AI + Blender workflow
              </div>
              <h2>
                Give the direction once. <br />
                Reuse it on every shot.
              </h2>
              <p>
                Give an AI assistant your script, voice track and approved files. A reusable skill guides the shot
                list. With Blender connected, the assistant can script camera moves and keyframes in batches.
                Explore each step.
              </p>
              <div className="branch-info" aria-live="polite">
                <h3></h3>
                <p></p>
                <button className="more" id="try-step"></button>
              </div>
            </div>
            <div className="tree" role="group" aria-label="Explore the production workflow">
              <button className="node root" data-branch="0" aria-pressed="true">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-book" />
                </svg>
                Script &amp; voice track
              </button>
              <div className="rail" aria-hidden="true">
                <i></i>
              </div>
              <div className="branches">
                <button className="node fork" data-branch="1" aria-pressed="false">
                  <img loading="lazy" src="/landing/v4/fox.webp" alt="" width="156" height="102" />
                  <span>Character rig</span>
                </button>
                <button className="node fork" data-branch="2" aria-pressed="false">
                  <img loading="lazy" src="/landing/v4/coast-sm.webp" alt="" width="156" height="102" />
                  <span>Location</span>
                </button>
                <button className="node fork" data-branch="3" aria-pressed="false">
                  <img loading="lazy" src="/landing/v4/camera.webp" alt="" width="156" height="102" />
                  <span>Camera skill</span>
                </button>
              </div>
              <div className="rail down" aria-hidden="true">
                <i></i>
              </div>
              <button className="node review" data-branch="4" aria-pressed="false">
                <span className="frames">
                  <img loading="lazy" src="/landing/v4/small-0.webp" width="76" height="43" alt="" />
                  <img loading="lazy" src="/landing/v4/small-1.webp" width="76" height="43" alt="" />
                  <img loading="lazy" src="/landing/v4/small-2.webp" width="76" height="43" alt="" />
                  <img loading="lazy" src="/landing/v4/small-3.webp" width="76" height="43" alt="" />
                </span>
                <span>Review the sequence</span>
              </button>
            </div>
          </div>
        </section>

        <section className="wrap block" id="planner">
          <div className="headrow">
            <h2>Plan your video before you spend credits</h2>
          </div>
          <p className="lead">
            Choose your format, estimate the cost of retries and save a free brief for your AI assistant. Add your
            script once and carry the same direction through the whole project.
          </p>
          <div className="options formats" role="group" aria-label="Type of video">
            <button data-format="0" aria-pressed="true">
              <svg className="ico" aria-hidden="true">
                <use href="#i-film" />
              </svg>
              Animated film
            </button>
            <button data-format="1" aria-pressed="false">
              <svg className="ico" aria-hidden="true">
                <use href="#i-reels" />
              </svg>
              Short or reel
            </button>
            <button data-format="2" aria-pressed="false">
              <svg className="ico" aria-hidden="true">
                <use href="#i-mic" />
              </svg>
              Faceless channel
            </button>
            <button data-format="3" aria-pressed="false">
              <svg className="ico" aria-hidden="true">
                <use href="#i-box" />
              </svg>
              Product film
            </button>
          </div>
          <div className="plan-grid">
            <div className="parameters">
              <h3 id="audience"></h3>
              <p id="approach"></p>
              <div className="fields">
                <label>
                  Video length
                  <span className="selection">
                    <select defaultValue="1200" id="duration">
                      <option value="15">15 seconds</option>
                      <option value="30">30 seconds</option>
                      <option value="60">1 minute</option>
                      <option value="120">2 minutes</option>
                      <option value="300">5 minutes</option>
                      <option value="600">10 minutes</option>
                      <option value="900">15 minutes</option>
                      <option value="1200">20 minutes</option>
                      <option value="1800">30 minutes</option>
                    </select>
                    <svg className="ico" aria-hidden="true">
                      <use href="#i-chevron" />
                    </svg>
                  </span>
                </label>
                <label>
                  Avg. shot length
                  <span className="selection">
                    <select defaultValue="6" id="length">
                      <option value="1">1 second</option>
                      <option value="2">2 seconds</option>
                      <option value="3">3 seconds</option>
                      <option value="4">4 seconds</option>
                      <option value="5">5 seconds</option>
                      <option value="6">6 seconds</option>
                      <option value="8">8 seconds</option>
                      <option value="10">10 seconds</option>
                      <option value="12">12 seconds</option>
                      <option value="15">15 seconds</option>
                      <option value="20">20 seconds</option>
                      <option value="30">30 seconds</option>
                    </select>
                    <svg className="ico" aria-hidden="true">
                      <use href="#i-chevron" />
                    </svg>
                  </span>
                </label>
                <label>
                  Attempts per shot
                  <input
                    type="number"
                    id="attempts"
                    defaultValue="3"
                    min="1"
                    max="100"
                    step="1"
                    inputMode="numeric"
                  />
                </label>
                <label>
                  Credits per attempt
                  <input
                    type="number"
                    id="credits"
                    defaultValue="10"
                    min="0"
                    max="100000"
                    step="any"
                    inputMode="decimal"
                  />
                </label>
              </div>
              <p className="calc-note">
                Example inputs. Enter your provider’s rate for one clip. Attempts include the first take.
              </p>
            </div>
            <div className="estimate">
              <div className="est-head">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-film" />
                </svg>
                <span id="format-name">Animated film</span>
                <span id="ratio">16:9</span>
              </div>
              <div aria-live="polite" id="estimate-text">
                <div className="credit-total">
                  <strong id="total">6,000</strong> <span>credits</span>
                </div>
                <div id="calculation">200 shots × 3 attempts × 10 credits</div>
                <div className="bar" aria-hidden="true">
                  <div></div>
                </div>
                <div className="legend">
                  <span id="first-cost"></span>
                  <span id="retry-cost"></span>
                </div>
              </div>
              <p className="calc-note" id="calc-status">
                Estimate for generating each shot as a separate clip. Blender still needs setup, computing time and
                review.
              </p>
              <div className="actions">
                <button className="btn primary" id="make-brief">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-book" />
                  </svg>
                  Get my free brief
                </button>
                <button className="more" id="matched-kit" data-product="story-kit">
                  Coastal Story Kit
                </button>
              </div>
            </div>
          </div>
        </section>

        <div id="blender-animation">
          <section className="case" id="film">
            <div className="wrap filmwrap">
              <Link
                prefetch={false}
                href="/blog/claude-blender-animation#ring-breakdown"
                className="still"
                aria-label="Explore the breakdown of the ring toss shot"
              >
                <img
                  loading="lazy"
                  src="/landing/v4/points.webp"
                  alt="Close-up of a ring balanced on the character’s finger before the throw in 100 Points"
                  width="1088"
                  height="612"
                />
                <span>
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-film" />
                  </svg>
                  100 Points
                </span>
              </Link>
              <div className="casecopy">
                <div className="kicker">
                  <svg className="ico" aria-hidden="true">
                    <use href="#i-film" />
                  </svg>
                  100 Points · 18-minute film
                </div>
                <h2>
                  How we planned an
                  <br />
                  18-minute film.
                </h2>
                <p>
                  Our first plan ran to 24 minutes. The recorded audio ran to 18. We rebuilt the shot list around
                  that timing, then used AI to help direct the cameras in Blender.
                </p>
                <p>Watch the ring toss frame by frame. We cut on 3353. One frame later, the ring is in the air.</p>
                <div className="actions">
                  <Link
                    prefetch={false}
                    className="btn primary"
                    href="/blog/claude-blender-animation#ring-breakdown"
                  >
                    Read the breakdown
                  </Link>
                  <Link prefetch={false} className="textlink" href="/tools/blender-shot-list">
                    Plan a shot list
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
        <section className="wrap block tools" id="tools">
          <div className="headrow">
            <h2>Free 3D tools</h2>
            <Link prefetch={false} href="/tools" className="more">
              View all tools
            </Link>
          </div>
          <div className="toolgrid">
            <button className="tool" data-tool="check" aria-haspopup="dialog">
              <img loading="lazy" src="/landing/v4/check.webp" alt="" width="368" height="368" />
              <strong>3D model checker</strong>
              <span>Find holes, flipped faces and open edges.</span>
              <b>Check a model</b>
            </button>
            <button className="tool" data-tool="repair" aria-haspopup="dialog">
              <img loading="lazy" src="/landing/v4/repair.webp" alt="" width="368" height="368" />
              <strong>Mesh repair</strong>
              <span>Check for free. Repair a copy with credits.</span>
              <b>Start a repair</b>
            </button>
            <button className="tool" data-tool="convert" aria-haspopup="dialog">
              <img loading="lazy" src="/landing/v4/convert.webp" alt="" width="368" height="368" />
              <strong>File converter</strong>
              <span>Switch 3D formats for your next workflow.</span>
              <b>Convert a file</b>
            </button>
          </div>
        </section>

        <section className="wrap block guides" id="learn" aria-labelledby="guide-title">
          <div className="headrow">
            <h2 id="guide-title">AI &amp; 3D field guides</h2>
            <Link prefetch={false} href="/blog" className="more">
              Visit the blog
            </Link>
          </div>
          <div className="options" role="group" aria-label="Learning resources">
            <button data-topic="0" aria-pressed="true">
              Articles
            </button>
            <button data-topic="1" aria-pressed="false">
              Skills
            </button>
            <button data-topic="2" aria-pressed="false">
              Prompts
            </button>
            <button data-topic="3" aria-pressed="false">
              Settings
            </button>
          </div>
          <div className="lessons" aria-live="polite">
            <Link prefetch={false} href="/kits/blender-camera" className="card">
              <span className="thumb">
                <img width="772" height="430" loading="lazy" alt="" src="/landing/v4/kit.webp" />
              </span>
              <span className="type">Free practice scene</span>
              <b>Practise a shot with the Blender camera kit</b>
            </Link>
            <Link prefetch={false} href="/blog/blender-mcp-setup" className="card">
              <span className="thumb">
                <img width="772" height="430" loading="lazy" alt="" src="/landing/v4/camera.webp" />
              </span>
              <span className="type">Blender AI</span>
              <b>Connect Blender to an AI assistant</b>
            </Link>
            <Link prefetch={false} href="/blog/fix-non-manifold-edges-blender" className="card">
              <span className="thumb">
                <img width="772" height="430" loading="lazy" alt="" src="/landing/v4/turbine.webp" />
              </span>
              <span className="type">Mesh repair</span>
              <b>Fix non-manifold edges in Blender</b>
            </Link>
            <Link prefetch={false} href="/blog/blender-ai-lighting-render" className="card">
              <span className="thumb">
                <img width="772" height="430" loading="lazy" alt="" src="/landing/v4/light.webp" />
              </span>
              <span className="type">Lighting</span>
              <b>Light a product shot with AI</b>
            </Link>
          </div>
        </section>

        <section className="wrap faq block" id="licensing">
          <div>
            <h2>Common questions</h2>
            <p>
              Need a hand?{' '}
              <Link prefetch={false} className="textlink" href="/contact">
                Contact the studio
              </Link>
            </p>
          </div>
          <div className="answers">
            <MeshCheck />
            <details>
              <summary>
                Does the brief generate a 3D file?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                The free tool gives you a prompt and a skill file. Attach your reference to a compatible AI
                assistant connected to your 3D editor. You can use the brief with an artist, too. Review the model
                from several angles before rigging.
              </p>
            </details>
            <details>
              <summary>
                Is a character with bones ready to animate?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                A rig can still pinch an elbow or let a foot slide. Use the{' '}
                <button className="textlink" data-lab="rig-check">
                  pose tests
                </button>{' '}
                before committing to a shot. Mesh repair addresses separate geometry problems.
              </p>
            </details>
            <details>
              <summary>
                Can one prompt animate a 20-minute film?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                One production brief can carry the script, timing, cast and camera rules across many shots. Our
                planner prepares that brief and a shot list. An AI assistant connected to Blender can help with
                scene setup and keyframes. Plan to check the performance, contact poses and cuts in batches. The
                planner itself doesn’t produce a finished video.
              </p>
            </details>
            <details>
              <summary>
                What is the difference between a prompt, a skill and a file?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                A prompt gives an assistant a specific task. A skill is a set of reusable instructions the
                assistant can follow across scenes. A Blender file holds actual objects such as a character rig,
                lights or cameras. A checklist alone cannot move a rig without a compatible Blender connection or
                script.
              </p>
            </details>
            <details>
              <summary>
                Can I build a paid channel with these kits?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                You can plan repeatable episodes and client work. Test one pilot, review where people stop watching
                and compare production cost with actual revenue before scaling. Earnings depend on audience demand,
                originality, rights and platform rules. Confirm commercial usage for each pack.
              </p>
            </details>
            <details>
              <summary>
                Which Teeli tools are free?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                The brief builder, sample skill, pose tests and video planner are free here. In the app, start with
                a free model check and review any credit requirements before repair. The{' '}
                <Link prefetch={false} href="/tools">
                  tools directory
                </Link>{' '}
                also includes a shot planner, a dubbing sync checker and a 3D printing cost calculator.
              </p>
            </details>
            <details>
              <summary>
                What can I upload for a model check?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                Start with an STL, a GLB or a ZIP containing an OBJ. The file limit is 200 MB. You can{' '}
                <a href="https://app.teeli.net/check?source=home">check a file</a> without an account.
              </p>
            </details>
            <details>
              <summary>
                How do I buy an animation pack?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                Open a pack and select “Request price”. You can send the studio a draft enquiry with your project
                details. The collection shows concept previews. Confirm final files, price, compatibility and
                delivery before you order.
              </p>
            </details>
            <details>
              <summary>
                Do the packs include commercial rights?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                Usage rights depend on the pack and your project. Ask for a written licence that covers your
                intended use, including client work, monetised videos or games. Check the terms before sharing
                source files.
              </p>
            </details>
            <details>
              <summary>
                Where should I start with AI in Blender?
                <svg className="ico" aria-hidden="true">
                  <use href="#i-chevron" />
                </svg>
              </summary>
              <p>
                Follow the{' '}
                <Link prefetch={false} href="/blog/ai-for-blender">
                  AI for Blender guide
                </Link>
                , then try a movement in the{' '}
                <Link prefetch={false} href="/kits/blender-camera">
                  free camera practice scene
                </Link>
                . The prompts above give you a starting point for planning your own shot.
              </p>
            </details>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div className="footgrid">
            <div>
              <a className="brand" href="#top">
                <img loading="lazy" src="/teeli-header.svg" width="150" height="30" alt="TEELI.NET" />
              </a>
              <p>AI skills, production assets and practical tools for 3D and video creators.</p>
            </div>
            <div>
              <strong>Tools</strong>
              <a href="#planner">Video planner</a>
              <a href="#free-check">Check my file free</a>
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
              <a href="#assets" data-shop="0">
                Creator kits
              </a>
              <a href="#assets" data-shop="1">
                3D characters
              </a>
              <a href="#assets" data-shop="2">
                2D characters
              </a>
              <a href="#assets" data-shop="3">
                Environments
              </a>
              <a href="#licensing">Licensing</a>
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
              <a href="#film">Our film</a>
              <a href="#blender-animation">Blender animation</a>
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
      <dialog id="content-dialog" aria-labelledby="dialog-title">
        <button className="round close" aria-label="Close">
          <svg className="ico" aria-hidden="true">
            <use href="#i-cross" />
          </svg>
        </button>
        <div className="dialog-content"></div>
      </dialog>
      <div className="toast" role="status"></div>
    </LandingShell>
  );
}
