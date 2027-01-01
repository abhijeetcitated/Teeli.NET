import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import Planner from './Planner';
import styles from './planner.module.css';

const title = 'Blender Shot List Template & Camera Planner';
const description = 'Plan camera moves and voice cues in a free Blender shot list. Check frame gaps, overlaps and changes in screen direction, then export an editable CSV.';
const url = 'https://teeli.net/tools/blender-shot-list';
const image = 'https://teeli.net/blog/100-points/fair-social.webp';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  keywords: ['Blender shot list template', 'camera planner', 'animation timing sheet'],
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
      itemListElement: [['Home', 'https://teeli.net/'], ['Tools', 'https://teeli.net/tools'], ['Shot list', url]]
        .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
    },
  ],
};

export default function ShotListPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={styles.path} aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/tools">Tools</Link> / <span aria-current="page">Shot list</span>
          </nav>
          <h1>Blender shot list planner</h1>
          <p className={styles.intro}>
            Give each camera a start frame, a reason to move and a place to stop. Try the first
            three shots of <i>100 Points</i> or start with a blank sheet.
          </p>
          <noscript>Turn on JavaScript to edit the sample, check your timing and export a CSV.</noscript>
          <Planner />
          <div className={styles.notes}>
            <section>
              <h2>Count the last frame, too</h2>
              <p>
                The opening camera travels through the window. The next one follows a mosquito.
                Frame 131 still belongs to the window shot. The mosquito gets 132. If you set
                both cameras to 131, you’ve asked for two views at the same instant.
              </p>
              <p>
                In Blender, set the scene frame rate first. Place a timeline marker at each start
                frame and bind that shot’s camera to it. Set the scene end to the last frame on
                your sheet. At 24 fps, frames 1 through 210 give you exactly 8.75 seconds.
              </p>
            </section>
            <section>
              <h2>Try the fair scene</h2>
              <p>
                Load the fair sample and select S27. The 42 mm camera moves just 53 cm.
                Two students look to the right. Cut straight from the wide shot to the stall
                and you lose the moment their glance tells you where to look.
              </p>
              <p>
                The frame ranges, lenses and moves come from our Blender cameras. The beat
                descriptions and sound cues are practice notes you can replace.
              </p>
              <Link href="/blog/claude-blender-animation#fair-playback">Compare both cuts →</Link>
            </section>
          </div>
          <nav aria-label="Next steps" className={styles.links}>
            <Link href="/blog/claude-blender-animation#ring-breakdown">Watch the throw in Blender →</Link>
            <Link href="/blog/blender-camera-skill-preset">Choose a camera move →</Link>
            <Link href="/kits/blender-camera">Open the camera kit →</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
