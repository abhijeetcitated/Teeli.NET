import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import Checker from './Checker';
import s from '../blender-shot-list/planner.module.css';

const title = 'Dubbing Sync Checker for Audio & SRT Subtitles';
const description = 'Compare original and dubbed audio lengths, match SRT cues, flag overlaps and measure timing shifts in frames. Export a CSV from your browser for free.';
const url = 'https://teeli.net/tools/dubbing-sync-checker';
const image = 'https://teeli.net/blog/100-points/fair-social.webp';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', images: [image] },
  twitter: { title, description, card: 'summary_large_image', images: [image] },
};

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication', name: title, url, description,
      applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', 'https://teeli.net/'], ['Tools', 'https://teeli.net/tools'], ['Dubbing sync checker', url]]
        .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
    },
  ],
};

export default function DubbingSyncPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      <main className={s.page}>
        <div className={s.wrap}>
          <nav className={s.path} aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/tools">Tools</Link> / <span aria-current="page">Dubbing sync checker</span>
          </nav>
          <h1>Dubbing sync checker</h1>
          <p className={s.intro}>
            Do the words still land on the cut? Compare two SRT files, listen to both audio tracks
            or mark the same beat in each take. Your files stay in this browser.
          </p>
          <noscript>Enable JavaScript to load files, mark beats and export your review.</noscript>
          <Checker />
          <div className={s.notes}>
            <section>
              <h2>Five seconds each. Six frames late.</h2>
              <p>
                Both example subtitles end at 5.000 seconds. But “On three” starts at 2.000 and
                “Teen par” at 2.250. At 24 fps that puts the second cue six frames late. It also
                stays on screen for 100 ms after “Chalo!” appears.
              </p>
              <p>
                Cue 3 already starts on time. Shifting the whole track would move “Go!” off its
                mark. Listen to line 2 first. If the voice is on time, adjust just that caption.
                If the voice is late too, listen for a pause you can shorten before the line.
              </p>
            </section>
            <section>
              <h2>Check the word that matters</h2>
              <p>
                Take a shot where a hand opens on “Go!” Pause the original at the first sound
                of the word and save the player position. Repeat for the dub. Check the offset
                against the hand in your edit. The checker measures the points you pick.
                It can’t see lip movement or hear where a sentence starts.
              </p>
              <p>
                If the translation splits one line into two, check the text before trusting
                matching IDs. Use a manual beat for the shared word. Export before closing the
                tab. The CSV includes the subtitle text, timing and your notes.
              </p>
            </section>
          </div>
          <nav className={s.links} aria-label="Next steps">
            <Link href="/blog/blender-animation-sound-sync">Sync sound to animation in Blender →</Link>
            <Link href="/tools/blender-shot-list">Plan the next camera cut →</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
