import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Footer from '@/components/FooterOptimized';
import Check from './Check';
import Download from './Download';
import styles from './kit.module.css';

const title = 'Free Blender Camera Rig • Three Editable Shots';
const description =
  'Download a Blender scene with a reveal, push-in and orbit. Move one aim target, check the luggage tag and keep the other shots in place.';
const base = '/downloads/camera-practice';
const path = '/kits/blender-camera';
const preview = base + '/platform-02.webp';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: 'website', title, description, url: path, images: [preview] },
  twitter: { card: 'summary_large_image', title, description, images: [preview] },
};

const shots = [
  {
    label: 'Reveal', lens: '33 mm', range: '1–240', image: 'reveal', frame: 105,
    alt: 'A green post slides to the left of the red suitcase on a station platform.',
    note: 'Find the narrow gap between the post and the case. The post stays put. The camera slides right.',
  },
  {
    label: 'Push-in', lens: '56 mm', range: '241–480', image: 'push', frame: 480,
    alt: 'Close view of the luggage tag marked 02 on a red suitcase.',
    note: 'Watch the wheels slip below the frame. The lens stays at 56 mm as the camera moves closer to the tag.',
  },
  {
    label: 'Orbit', lens: '48 mm', range: '481–720', image: 'orbit', frame: 610,
    alt: 'The side of the suitcase and books on a wooden bench seen partway through the orbit.',
    note: 'Follow the books on the bench. They slip behind the suitcase as the camera travels through a 78° arc.',
  },
];

export default function CameraKitPage() {
  return (
    <>
      <main className={styles.kit}>
        <div className={styles.wrap}>
          <nav aria-label="Breadcrumb" className={styles.path}>
            <Link href="/blog/ai-for-blender">AI for Blender</Link>
            <span aria-hidden> / </span>
            <span aria-current="page">Camera practice</span>
          </nav>
          <div className={styles.hero}>
            <div>
              <p className={styles.label}>Platform 02 &nbsp; / &nbsp; Free .blend</p>
              <h1>One suitcase.<br />Three camera moves.</h1>
              <p className={styles.lead}>
                Can you bring the luggage tag into view without disturbing the other two shots?
                Open this Blender camera rig and try a 10 cm adjustment.
              </p>
              <Download />
              <p className={styles.small}>ZIP · Editable scene, three stills and two guides</p>
            </div>
            <figure>
              <video
                width={1280}
                height={720}
                aria-label="Platform 02 camera study, a silent reveal, push-in and orbit"
                controls
                playsInline
                preload="none"
                poster={preview}
                src={base + '/platform-02.mp4'}
              >
                <track kind="captions" src={base + '/platform-02.vtt'} srcLang="en" label="Shot notes" />
                <a href={base + '/platform-02.mp4'}>Open the camera study</a>
              </video>
              <figcaption>30 seconds · Silent · 24 fps · Rendered in Blender 5.3.1</figcaption>
            </figure>
          </div>
          <section className={styles.section} aria-labelledby="three-moves">
            <h2 id="three-moves">What changes in each shot?</h2>
            <div className={styles.cards}>
              {shots.map((shot) => (
                <figure key={shot.image}>
                  <Image src={base + '/' + shot.image + '.webp'} alt={shot.alt} width={640} height={360} unoptimized />
                  <figcaption>Frame {shot.frame} &nbsp; / &nbsp; {shot.lens}</figcaption>
                  <h3>{shot.label}</h3>
                  <p>Frames {shot.range}. {shot.note}</p>
                </figure>
              ))}
            </div>
          </section>
          <section className={styles.exercise} aria-labelledby="reframe">
            <div>
              <p className={styles.label}>Try it in Blender</p>
              <h2 id="reframe">Reframe only the push-in</h2>
              <ol>
                <li>Extract the ZIP, open <strong>Platform-02.blend</strong> and save a copy. Set the timeline to frame 480. Press F12 to render a still.</li>
                <li>In the Outliner, expand <strong>02&nbsp; Targets</strong> and select <strong>Aim | Push</strong>. Move your pointer over the 3D Viewport.</li>
                <li>Press <kbd>G</kbd>, <kbd>Z</kbd>, type <kbd>0.1</kbd> and press <kbd>Enter</kbd>. Render frame 480 again. Compare the space above the handle.</li>
                <li>Check frames 105 and 610. The other cameras have their own targets, so their framing should stay the same.</li>
              </ol>
            </div>
            <aside>
              <p className={styles.label}>Our check at frame 480</p>
              <strong>64 pixels lower</strong>
              <p>That’s where the centre of the tag lettering landed after we raised the aim point. We measured its projected position in a 1280 × 720 frame.</p>
              <p>Keep <b>Focus | Case</b> where it is. All three cameras use it for depth of field. Moving it can change what looks sharp across the whole sequence.</p>
            </aside>
          </section>
          <Check />
          <section className={styles.section} aria-labelledby="next">
            <h2 id="next">Take the timing into your own scene</h2>
            <p className={styles.note}>
              We made this station as a practice set. It opens without an add-on. If you work with Codex or Claude Code, the included BRIEF.txt gives you a two-step request to inspect the cameras and reframe one shot. We tested the edit directly in Blender.
            </p>
            <nav className={styles.links} aria-label="Continue practising">
              <Link href="/tools/blender-shot-list">Plan your shots →</Link>
              <Link href="/blog/blender-camera-skill-preset">Browse 64 camera moves →</Link>
              <Link href="/blog/claude-blender-animation#ring-breakdown">Watch a throw in 100 Points →</Link>
            </nav>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
