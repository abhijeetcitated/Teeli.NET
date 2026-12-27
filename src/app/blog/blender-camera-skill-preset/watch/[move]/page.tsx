import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SkillBox } from '@/components/blog/CameraLab';
import styles from '@/components/blog/CameraLab.module.css';
import moves from '@/components/blog/camera-moves.json';
import steps from '@/components/blog/camera-steps.json';

const gallery = '/blog/blender-camera-skill-preset';
const watch = gallery + '/watch/';
const origin = 'https://teeli.net';
const instructions: Record<string, string> = steps;
type Props = { params: Promise<{ move: string }> };

export function generateStaticParams() {
  return moves.map(({ id }) => ({ move: id }));
}

function findShot(id: string) {
  const shot = moves.find(item => item.id === id);
  if (!shot) notFound();
  return {
    shot,
    title: shot.title + ' in Blender',
    description: shot.summary + ' Watch the 10-second demo and copy the Codex or Claude Code skill.',
    url: origin + watch + shot.id,
    video: '/camera-lab/' + shot.id + '.mp4',
    poster: '/camera-lab/' + shot.id + '.webp',
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shot, title, description, url, video, poster } = findShot((await params).move);
  const image = { url: origin + poster, width: 960, height: 540, alt: shot.title + ' camera demo' };
  return {
    title,
    description,
    keywords: [shot.title, 'Blender camera animation', 'Codex', 'Claude Code'],
    alternates: { canonical: url },
    openGraph: {
      type: 'video.other',
      siteName: 'TEELI',
      url,
      title,
      description,
      images: [image],
      videos: [{ url: origin + video, type: 'video/mp4', width: 960, height: 540 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function WatchMove({ params }: Props) {
  const { shot, title, url, video, poster } = findShot((await params).move);
  const index = moves.indexOf(shot);
  const next = moves[(index + 1) % moves.length];
  const files = JSON.parse(readFileSync(join(process.cwd(), 'public', 'camera-lab', 'skills', shot.id + '.json'), 'utf8'));
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': url + '#video',
    url,
    name: title,
    description: shot.summary + ' ' + shot.watch,
    thumbnailUrl: origin + poster,
    contentUrl: origin + video,
    uploadDate: '2026-12-27T23:30:00+05:30',
    duration: 'PT10S',
    encodingFormat: 'video/mp4',
    width: 960,
    height: 540,
  };

  return (
    <article className="mx-auto max-w-5xl px-4 pt-5 pb-16 sm:px-8 sm:pt-8">
      <link rel="preload" as="image" href={poster} fetchPriority="high" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <nav aria-label="Camera moves" className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href={gallery + '#shot-' + shot.id} prefetch={false} className="font-semibold text-orange-800 hover:underline">
          ← All camera moves
        </Link>
        <span className="text-zinc-600 tabular-nums">{shot.category} · {index + 1} / {moves.length}</span>
      </nav>
      <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-base text-zinc-700 sm:text-lg">{shot.summary}</p>
      <figure className="mt-5">
        <video src={video} poster={poster} controls playsInline muted preload="none" width={960} height={540}
          className="aspect-video w-full rounded-xl bg-zinc-950" aria-label={title} aria-describedby="watch-cue">
          <a href={video}>Watch {shot.title}</a>
        </video>
        <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-zinc-600">
          <span>{shot.settings} · 10 s · 24 fps · Silent</span>
          <a href={video} download className="font-semibold text-orange-800 underline underline-offset-4">Download MP4</a>
        </figcaption>
      </figure>
      <p id="watch-cue" className="mt-5 rounded-r-lg border-l-4 border-orange-600 bg-orange-50 px-4 py-3 text-zinc-800">
        {shot.watch}
      </p>
      <h2 className="mt-7 text-2xl font-bold tracking-tight">How to set up this shot in Blender</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6 leading-7 text-zinc-800 marker:font-bold marker:text-orange-800">
        {instructions[shot.id].split(/(?<=\.)\s+/).map(step => <li key={step} className="pl-1">{step}</li>)}
      </ol>
      <h2 className="mt-7 text-2xl font-bold tracking-tight">Copy the camera skill</h2>
      <div className={styles.lab + ' overflow-hidden'}>
        <SkillBox files={files} label={shot.title} id="camera-skill" />
        <div className={styles.downloads}>
          <strong>Download the editable camera tracks</strong>
          <a href="/downloads/camera-lab/camera-tracks.blend" download>Camera .blend</a>
          <a href="/camera-lab/codex.zip" download>Codex ZIP</a>
          <a href="/camera-lab/claude.zip" download>Claude Code ZIP</a>
        </div>
      </div>
      <nav aria-label="Continue watching" className="flex flex-wrap justify-between gap-4 border-t border-zinc-200 pt-5 text-sm font-semibold text-orange-800">
        <Link href={gallery + '#shot-' + shot.id} prefetch={false} className="hover:underline">← Back to the gallery</Link>
        <Link href={watch + next.id} prefetch={false} className="hover:underline">Next · {next.title} →</Link>
      </nav>
    </article>
  );
}
