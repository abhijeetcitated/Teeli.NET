import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Footer from '@/components/FooterOptimized';
import Calculator from './Calculator';
import { samples } from './estimate';
import s from './render.module.css';

const title = 'Blender Render Time & Render Farm Cost Calculator';
const url = 'https://teeli.net/tools/blender-render-time-calculator';
const description = 'Estimate Blender animation time and cost from your test frames. Compare local and farm workers, retries and deadlines with real EEVEE timings. No file upload.';
const image = 'https://teeli.net/blog/100-points/fair-social.webp';

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  keywords: ['Blender render time calculator', 'render farm cost', 'animation render time'],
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
      itemListElement: [['Home', 'https://teeli.net/'], ['Tools', 'https://teeli.net/tools'], ['Render time', url]]
        .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
    },
  ],
};

export default function RenderTimePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      <main className={s.page}>
        <div className={s.wrap}>
          <nav className={s.path} aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/tools">Tools</Link> / <span aria-current="page">Render time</span>
          </nav>
          <h1>Blender render time calculator</h1>
          <p className={s.intro}>
            Will your animation finish in time? Compare a local render with a farm using your own test
            times and hourly rates. Your .blend stays on your computer.
          </p>
          <noscript>Enable JavaScript to change the estimates. The measured examples and formulas below work as a paper worksheet.</noscript>
          <Calculator />
          <section className={s.evidence} id="measurements">
            <div>
              <h2>What we measured in 100 Points</h2>
              <p>
                Our first look at the ceiling averaged 1.54 seconds per frame. Back at the fair,
                the crowd reaction averaged 5.43. For ten seconds of animation at 24 fps, that
                changes the estimate from about six minutes to nearly 22.
              </p>
              <p>
                We rendered directly to H.264 MP4 in Blender 5.3.1 with EEVEE, 1280 × 720,
                six samples and a 2K texture limit. We timed each animation render call,
                including encoding, after opening the scene. The fair log reported a full shadow
                buffer. Check for missing shadows before accepting a fast test.
              </p>
              <p>
                These three entries come from the completed render logs. They describe one local run.
                The logs do not identify the GPU. Time the same frames on your target hardware
                before booking workers.
              </p>
            </div>
            <figure>
              <Image src="/blog/100-points/fair-cut.webp" width={1280} height={720} unoptimized
                alt="The two students at the fair in the 100 Points film" />
              <figcaption><Link href="/blog/claude-blender-animation#fair-playback">Watch the fair sequence →</Link></figcaption>
            </figure>
          </section>
          <div className={s.tableWrap}>
            <table>
              <caption>Render log excerpts · 24 fps</caption>
              <thead><tr><th>Shot</th><th>Frame range</th><th>Frames</th><th>Elapsed</th><th>Per frame</th></tr></thead>
              <tbody>
                {samples.map(v => (
                  <tr key={v.id}>
                    <th scope="row">{v.id} · {v.name}<small>{v.log}</small></th>
                    <td>{v.start}–{v.start + v.count - 1}</td>
                    <td>{v.count}</td>
                    <td>{v.elapsed} s</td>
                    <td>{(v.elapsed / v.count).toFixed(3)} s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={s.notes}>
            <section>
              <h2>Time the hard shot separately</h2>
              <p>
                Pick a simple shot and a busy one. Keep the same resolution, samples, engine
                and output format. Render a short batch of each. Enter elapsed seconds for the
                whole batch, then compare estimates using the same number of output frames.
              </p>
              <p>
                For a mixed sequence, estimate each group with its own frame count and add the
                times if the groups run one after another. FPS changes playback length. For a fixed
                frame count it leaves render time alone.
              </p>
              <Link href="/blog/blender-ai-lighting-render">Check the lighting and render settings →</Link>
            </section>
            <section>
              <h2>How farm time and cost work</h2>
              <p>
                Extra renders equal output frames times the retry percentage, rounded up.
                Divide all renders by workers, round up to a whole batch and multiply by seconds
                per frame. Add the extra minutes once. The deadline assumes identical workers and
                independent frames, with no delay beyond that allowance.
              </p>
              <p>
                Cost uses total rendering seconds across all workers divided by 3,600, times your
                hourly rate, plus fixed costs. It assumes workers stop billing as soon as their
                frames finish. Check minimum charges and idle time with the farm.
              </p>
              <Link href="/tools/blender-shot-list">Get your frame count from the shot planner →</Link>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
